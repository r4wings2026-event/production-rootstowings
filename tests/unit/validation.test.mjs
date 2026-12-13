import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventInputSchema, buildRegistrationSchema, newsletterSchema, contactMessageSchema, instagramPostInputSchema, adminUserCreateSchema, siteSettingKeySchema, validateSiteSettingUrls } from '../../src/lib/validation/schemas.ts';
import { sanitizeEditorialHtml } from '../../src/lib/utils/sanitize.ts';

const event = {title:'Fixture gathering',slug:'fixture-gathering',event_date:'2099-04-20'};
const registration = {full_name:'Fixture Person',email:'fixture@example.invalid',phone:'+91 98765 43210',attendees_count:1,consent:true};
test('event: valid minimum and blank WhatsApp normalize',()=>assert.equal(eventInputSchema.parse({...event,whatsapp_group_url:''}).whatsapp_group_url,null));
for (const date of ['2099-02-31','2099-13-01','2099-00-01']) test(`event: rejects impossible date ${date}`,()=>assert.equal(eventInputSchema.safeParse({...event,event_date:date}).success,false));
test('event: rejects negative capacity',()=>assert.equal(eventInputSchema.safeParse({...event,max_attendees:-1}).success,false));
test('event: rejects reversed registration period',()=>assert.equal(eventInputSchema.safeParse({...event,registration_opens_at:'2099-04-19T10:00:00Z',registration_closes_at:'2099-04-18T10:00:00Z'}).success,false));
test('event: rejects malformed timestamp',()=>assert.equal(eventInputSchema.safeParse({...event,publish_at:'tomorrow'}).success,false));
test('event: rejects unsafe map URL',()=>assert.equal(eventInputSchema.safeParse({...event,map_url:'javascript:alert(1)'}).success,false));
test('event: permits HTTPS map URL',()=>assert.equal(eventInputSchema.safeParse({...event,map_url:'https://maps.google.com/?q=fixture'}).success,true));
test('event: rejects reversed same-day times',()=>assert.equal(eventInputSchema.safeParse({...event,start_time:'18:00',end_time:'09:00'}).success,false));
test('registration: valid adult',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:false}).safeParse(registration).success,true));
test('registration: rejects alphabetic phone',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:false}).safeParse({...registration,phone:'abcdefghij'}).success,false));
test('registration: rejects missing consent',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:false}).safeParse({...registration,consent:false}).success,false));
test('registration: rejects invalid email',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:false}).safeParse({...registration,email:'broken'}).success,false));
test('registration: child details required',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:true}).safeParse(registration).success,false));
test('registration: rejects counts above remaining seats',()=>assert.equal(buildRegistrationSchema([],{isChildEvent:false,maxAllowedAttendees:2}).safeParse({...registration,attendees_count:3}).success,false));
test('registration: rejects invalid numeric answer',()=>assert.equal(buildRegistrationSchema([{id:'age',label:'Age',type:'number',required:true}],{isChildEvent:false}).safeParse({...registration,answers:{age:'potato'}}).success,false));
test('registration: rejects undeclared select option',()=>assert.equal(buildRegistrationSchema([{id:'choice',label:'Choice',type:'select',required:true,options:['A','B']}],{isChildEvent:false}).safeParse({...registration,answers:{choice:'C'}}).success,false));
test('registration: omitted required answers are still validated',()=>assert.equal(buildRegistrationSchema([{id:'choice',label:'Choice',type:'text',required:true}],{isChildEvent:false}).safeParse(registration).success,false));
test('contact: short message rejected',()=>assert.equal(contactMessageSchema.safeParse({name:'Fixture',email:'f@example.invalid',message:'Hi'}).success,false));
test('newsletter: invalid email rejected',()=>assert.equal(newsletterSchema.safeParse({email:'nope'}).success,false));
test('editorial HTML strips scripts, handlers and javascript links',()=>{const html=sanitizeEditorialHtml('<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">Go</a><p>Safe</p>');assert.ok(!/script|onerror|<img/.test(html));assert.ok(html.includes('<p>Safe</p>'));});
test('instagram post schema rejects javascript/data permalinks and accepts https',()=>{
  assert.equal(instagramPostInputSchema.safeParse({image_path:'events/gallery/1.webp',permalink:'javascript:alert(1)'}).success,false);
  assert.equal(instagramPostInputSchema.safeParse({image_path:'events/gallery/1.webp',permalink:'data:text/html,xss'}).success,false);
  assert.equal(instagramPostInputSchema.safeParse({image_path:'events/gallery/1.webp',permalink:'https://www.instagram.com/p/ABC123/'}).success,true);
});
test('site settings reject unknown keys and unsafe social/profile URLs',()=>{
  assert.equal(siteSettingKeySchema.safeParse('arbitrary_table').success,false);
  assert.equal(siteSettingKeySchema.safeParse('social').success,true);
  assert.ok(validateSiteSettingUrls('social',{instagram:'javascript:alert(1)'})!==null);
  assert.ok(validateSiteSettingUrls('instagram',{profileUrl:'data:text/html,1'})!==null);
  assert.equal(validateSiteSettingUrls('social',{instagram:'https://www.instagram.com/roots_to_wings_club/',facebook:''}),null);
});
test('admin user schema enforces valid email and enumerated roles at runtime',()=>{
  assert.equal(adminUserCreateSchema.safeParse({email:'admin@example.invalid',fullName:'Fixture',role:'superadmin'}).success,false);
  assert.equal(adminUserCreateSchema.safeParse({email:'not-an-email',fullName:'Fixture',role:'editor'}).success,false);
  assert.equal(adminUserCreateSchema.safeParse({email:'ADMIN@example.invalid',fullName:'Fixture',role:'editor'}).data?.email,'admin@example.invalid');
});
