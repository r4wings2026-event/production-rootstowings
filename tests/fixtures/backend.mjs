import http from 'node:http';
import { randomUUID } from 'node:crypto';

export const backendURL = 'http://127.0.0.1:54325';
export const adminID = '10000000-0000-4000-8000-000000000001';
const category = {id:'20000000-0000-4000-8000-000000000001',name:'Families',slug:'families',tagline:'Time together',description:'Fixture community',sort_order:0,show_on_homepage:true,image_path:'/images/experiences/family-picnic-800.webp',color:'#294B3B'};
const base = {category_id:category.id,category,title:'Fixture family gathering',slug:'fixture-gathering',short_description:'A fictional gathering used only for local testing.',description:'<p>Fictional local test event. No real registrations or messages are sent.</p>',event_date:'2099-04-20',start_time:'10:00:00',end_time:'12:00:00',timezone:'Asia/Kolkata',venue:'Fixture Hall',location:'Test City',map_url:'https://maps.google.com/?q=park',cover_image_path:'/images/experiences/family-picnic-800.webp',cover_image_alt:'Families at a picnic',activities:['Creative workshop','Shared games'],highlights:[],who_can_attend:'All generations',price_cents:null,currency:'INR',registration_info:'Local fixture only',organizer_name:'Fixture team',organizer_email:'organizer@example.invalid',organizer_phone:'',registration_enabled:true,registration_opens_at:null,registration_closes_at:null,max_attendees:10,seats_taken:0,allow_waitlist:true,is_child_event:false,registration_questions:[],status:'published',publish_at:null,whatsapp_group_url:null,is_featured:true,is_sample:false,created_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:00:00Z'};
export function startBackend() {
  const db = {events:[{...base,id:'30000000-0000-4000-8000-000000000001'},{...base,id:'30000000-0000-4000-8000-000000000002',slug:'fixture-whatsapp',title:'Fixture WhatsApp gathering',whatsapp_group_url:'https://chat.whatsapp.com/LOCALFixtureOnly'},{...base,id:'30000000-0000-4000-8000-000000000003',slug:'fixture-closed',title:'Fixture closed gathering',registration_enabled:false},{...base,id:'30000000-0000-4000-8000-000000000004',slug:'fixture-past',title:'Fixture past gathering',event_date:'2020-04-20',status:'completed'}],event_categories:[category],event_images:[{id:randomUUID(),event_id:null,storage_path:'/images/experiences/kids-workshop-800.webp',thumb_path:'/images/experiences/kids-workshop-800.webp',alt_text:'Children doing a craft workshop',caption:'Fixture gallery',is_published:true,show_in_gallery:true,sort_order:0,width:800,height:600,category_id:category.id,event:null,category}],site_settings:[],testimonials:[],impact_stats:[],instagram_posts:[],registrations:[],newsletter_subscribers:[],contact_messages:[]};
  const calls = []; const users = new Map(); let failure = false;
  const server = http.createServer(async (req,res)=>{
    res.setHeader('Access-Control-Allow-Origin','http://127.0.0.1:3100');res.setHeader('Access-Control-Allow-Headers','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,HEAD,OPTIONS');
    if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
    const url = new URL(req.url,backendURL);let body='';for await(const c of req) body+=c;
    let data; try{data=body?JSON.parse(body):{};}catch{data={};}
    const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
    if(url.pathname==='/__control') {if(req.method==='POST')failure=Boolean(data.failure);return send(200,{calls,db});}
    calls.push({method:req.method,path:url.pathname});
    if(failure)return send(503,{message:'Fixture backend unavailable'});
    if(url.pathname.endsWith('/token')){
      if(data.password!=='fixture-password-only')return send(400,{msg:'Invalid login credentials',error:'invalid_grant'});
      const role=data.email?.split('@')[0];const user={id:adminID,email:data.email,aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'};
      const token=[Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:adminID,email:data.email,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'fixture-signature'].join('.');users.set(token,{user,role});
      return send(200,{access_token:token,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'fixture-refresh',user});
    }
    const session=users.get(req.headers.authorization?.replace('Bearer ',''));
    if(url.pathname.endsWith('/user'))return session?send(200,session.user):send(401,{msg:'Invalid JWT',code:'bad_jwt'});
    if(url.pathname.endsWith('/logout'))return send(200,{});
    if(url.pathname.startsWith('/rest/v1/rpc/')){
      const name=url.pathname.split('/').pop();
      if(name==='register_for_event'){
        const ev=db.events.find(e=>e.id===data.p_event_id);if(!ev||ev.whatsapp_group_url)return send(400,{message:'REGISTRATION_DISABLED'});
        if(db.registrations.some(r=>r.event_id===ev.id&&r.email===data.p_email&&r.status!=='cancelled'))return send(400,{message:'DUPLICATE'});
        const row={id:randomUUID(),event_id:ev.id,email:data.p_email,full_name:data.p_full_name,phone:data.p_phone,attendees_count:data.p_attendees,reference_code:'FIXTURE1',status:'confirmed',participants:data.p_participants,answers:data.p_answers,created_at:new Date().toISOString()};db.registrations.push(row);
        return send(200,[{registration_id:row.id,reference_code:row.reference_code,status:row.status}]);
      }
      if(name==='subscribe_newsletter')db.newsletter_subscribers.push({email:data.p_email});
      if(name==='submit_contact_message')db.contact_messages.push(data);
      return send(200,null);
    }
    if(url.pathname.startsWith('/rest/v1/')){
      const table=url.pathname.split('/').pop();
      let rows=table==='admin_users'?(session&&['owner','editor','viewer'].includes(session.role)?[{id:adminID,email:session.user.email,full_name:'Fixture administrator',role:session.role}]:[]):db[table]||[];
      for(const [key,value]of url.searchParams){
        if(value.startsWith('eq.'))rows=rows.filter(r=>String(r[key])===value.slice(3));
        if(value.startsWith('neq.'))rows=rows.filter(r=>String(r[key])!==value.slice(4));
        if(value.startsWith('gte.'))rows=rows.filter(r=>String(r[key])>=value.slice(4));
        if(value.startsWith('lt.'))rows=rows.filter(r=>String(r[key])<value.slice(3));
        if(value.startsWith('in.'))rows=rows.filter(r=>value.slice(4,-1).split(',').includes(String(r[key])));
      }
      if(req.method==='POST'){const inserted=(Array.isArray(data)?data:[data]).map(r=>({...base,...r,id:randomUUID()}));db[table]?.push(...inserted);rows=inserted;}
      if(req.method==='PATCH')rows.forEach(r=>Object.assign(r,data));
      if(req.method==='DELETE'){db[table]=(db[table]||[]).filter(r=>!rows.includes(r));rows=[];}
      res.setHeader('Content-Range',`0-${Math.max(0,rows.length-1)}/${rows.length}`);
      if(req.headers.accept?.includes('vnd.pgrst.object+json'))return send(200,rows[0]||null);
      return send(200,rows.slice(0,Number(url.searchParams.get('limit'))||rows.length));
    }
    return send(404,{message:'Unknown fixture endpoint'});
  });
  server.listen(54325,'127.0.0.1');return server;
}
