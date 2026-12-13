import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '../.hallmark/audit-tools/node_modules/@electric-sql/pglite/dist/index.js';
const db=new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create table auth.users(id uuid primary key,email text);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);alter table storage.objects enable row level security;`);
for(const file of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort()){
  if(process.env.AUDIT_DB_BASELINE==='1'&&file.includes('audit_registration_guards'))continue;
  let sql=await readFile(`supabase/migrations/${file}`,'utf8');
  // PGlite provides gen_random_uuid natively; the hosted extension isn't needed here.
  sql=sql.replace('create extension if not exists pgcrypto;','');
  await db.exec(sql);
}
const owner='10000000-0000-4000-8000-000000000001',viewer='10000000-0000-4000-8000-000000000002',ordinary='10000000-0000-4000-8000-000000000003';
await db.exec(`insert into auth.users(id) values('${owner}'),('${viewer}'),('${ordinary}');insert into public.admin_users(id,email,role) values('${owner}','owner@example.invalid','owner'),('${viewer}','viewer@example.invalid','viewer');`);
async function event(values={}){return (await db.query(`insert into public.events(title,slug,event_date,status,max_attendees,allow_waitlist,whatsapp_group_url) values('Fixture', $1,'2099-04-20','published',$2,$3,$4) returning id`,[`fixture-${crypto.randomUUID()}`,values.capacity??1,values.waitlist??false,values.whatsapp??null])).rows[0].id;}
async function register(id,email='fixture@example.invalid',extra={}){return db.query(`select * from public.register_for_event($1,$2,$3,$4,$5,'self','[]','{}',true)`,[id,extra.name??'Fixture Person',email,extra.phone??'+91 98765 43210',extra.count??1]);}
async function asRole(role,id,run){await db.exec(`set role ${role};set request.jwt.claim.sub='${id||''}';`);try{return await run();}finally{await db.exec('reset role;reset request.jwt.claim.sub;');}}
test('DB: anonymous cannot select registrations or contact messages',async()=>{for(const table of ['registrations','contact_messages','newsletter_subscribers','admin_users'])await asRole('anon',null,()=>assert.rejects(db.query(`select * from public.${table}`),/permission denied/));});
test('DB: ordinary authenticated user sees no registrations or admins',async()=>asRole('authenticated',ordinary,async()=>{for(const table of ['registrations','admin_users'])assert.equal((await db.query(`select * from public.${table}`)).rows.length,0);}));
test('DB: ordinary user cannot create events or grant admin role',async()=>asRole('authenticated',ordinary,async()=>{await assert.rejects(db.exec(`insert into public.events(title,slug,event_date) values('Blocked','blocked','2099-01-01')`),/row-level security/);await assert.rejects(db.exec(`insert into public.admin_users(id,email,role) values('${ordinary}','blocked@example.invalid','owner')`),/row-level security/);}));
test('DB: viewer cannot mutate events',async()=>asRole('authenticated',viewer,()=>assert.rejects(db.exec(`insert into public.events(title,slug,event_date) values('Blocked','viewer-blocked','2099-01-01')`),/row-level security/)));
test('DB: owner can create event through RLS',async()=>asRole('authenticated',owner,async()=>{await db.exec(`insert into public.events(title,slug,event_date) values('Owner fixture','owner-fixture','2099-01-01')`);}));
test('DB: free registration persists, computes seats and rejects duplicate',async()=>{const id=await event();await asRole('anon',null,()=>register(id));assert.equal((await db.query('select seats_taken from public.events where id=$1',[id])).rows[0].seats_taken,1);await assert.rejects(register(id),/DUPLICATE/);});
test('DB: capacity rejects second registration atomically',async()=>{const id=await event();await register(id);await assert.rejects(register(id,'second@example.invalid'),/FULL/);assert.equal((await db.query('select count(*)::int as count from public.registrations where event_id=$1',[id])).rows[0].count,1);});
test('DB: full event adds waitlist without consuming a seat',async()=>{const id=await event({waitlist:true});await register(id);assert.equal((await register(id,'waitlisted@example.invalid')).rows[0].status,'waitlisted');assert.equal((await db.query('select seats_taken from public.events where id=$1',[id])).rows[0].seats_taken,1);});
test('DB: direct RPC cannot bypass WhatsApp-only registration',async()=>{const id=await event({whatsapp:'https://chat.whatsapp.com/FixtureOnly'});await assert.rejects(asRole('anon',null,()=>register(id)),/WHATSAPP_REGISTRATION/);});
test('DB: RPC validates contact fields independently of website',async()=>{const id=await event();await assert.rejects(register(id,'not-email',{phone:'letters'}),/INVALID_EMAIL|INVALID_PHONE/);});
test('DB: admin cannot promote waitlist beyond capacity',async()=>{const id=await event({waitlist:true});await register(id);const waiting=(await register(id,'waiting@example.invalid')).rows[0];await assert.rejects(asRole('authenticated',owner,()=>db.query("update public.registrations set status='confirmed' where id=$1",[waiting.registration_id])),/CAPACITY_EXCEEDED/);});
test('DB: event deletion preserves registration history',async()=>{const id=await event();await register(id);await assert.rejects(asRole('authenticated',owner,()=>db.query('delete from public.events where id=$1',[id])),/foreign key constraint/);});
test('DB: draft and closed events reject registrations',async()=>{for(const patch of ["status='draft'","registration_enabled=false","registration_closes_at='2020-01-01'"]){const id=await event();await db.exec(`update public.events set ${patch} where id='${id}'`);await assert.rejects(register(id),/EVENT_NOT_FOUND|REGISTRATION_DISABLED|REGISTRATION_CLOSED/);}});
test('DB: case-insensitive duplicate email rejected',async()=>{const id=await event({capacity:5});await register(id,'Case@example.invalid');await assert.rejects(register(id,'case@example.invalid'),/DUPLICATE/);});
test('DB: cancellation releases a seat and permits new registration',async()=>{const id=await event();await register(id);await db.query("update public.registrations set status='cancelled' where event_id=$1",[id]);assert.equal((await db.query('select seats_taken from public.events where id=$1',[id])).rows[0].seats_taken,0);assert.equal((await register(id)).rows[0].status,'confirmed');});
test('DB: invalid participant count rejected',async()=>{const id=await event();for(const count of [0,21])await assert.rejects(register(id,'count@example.invalid',{count}),/INVALID_ATTENDEES/);});
test('DB: child event requires participant names at RPC boundary',async()=>{const id=await event();await db.query('update public.events set is_child_event=true where id=$1',[id]);await assert.rejects(register(id),/INVALID_PARTICIPANTS/);});
test('DB: cannot shrink capacity below confirmed attendees',async()=>{const id=await event({capacity:2});await register(id,'group@example.invalid',{count:2});await assert.rejects(db.query('update public.events set max_attendees=1 where id=$1',[id]),/CAPACITY_EXCEEDED/);});
test('DB: required custom answers enforced at RPC boundary',async()=>{const id=await event();await db.query('update public.events set registration_questions=$2::jsonb where id=$1',[id,JSON.stringify([{id:'choice',type:'select',label:'Choice',required:true,options:['A','B']}])]);await assert.rejects(register(id),/INVALID_ANSWERS/);});
test('DB: owner event lifecycle preserves registration history',async()=>{const id=await event();await register(id);for(const status of ['draft','published','completed']){await asRole('authenticated',owner,()=>db.query('update public.events set status=$2,title=$3 where id=$1',[id,status,`Edited ${status}`]));assert.equal((await db.query('select count(*)::int as count from public.registrations where event_id=$1',[id])).rows[0].count,1);}assert.equal((await db.query('select status from public.events where id=$1',[id])).rows[0].status,'completed');});
test('DB: anonymous cannot execute internal RLS helper or trigger functions',async()=>{
  for(const call of ['select public.is_admin()','select public.is_editor()','select public.is_owner()','select public.generate_reference_code()']) {
    await asRole('anon',null,()=>assert.rejects(db.query(call),/permission denied/));
  }
  const check=await asRole('authenticated',owner,()=>db.query('select public.is_owner() as ok'));
  assert.equal(check.rows[0].ok,true);
});
test('DB: true multi-connection registration race', {skip:'PGlite serializes queries. Requires an isolated multi-connection PostgreSQL server.'},()=>{});
after(async()=>db.close());
