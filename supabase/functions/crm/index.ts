import {cors,reply,service,userFor} from '../_shared/common.ts';
const clean=(v:unknown,n=500)=>typeof v==='string'?v.trim().slice(0,n):'';
const emailOK=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const phoneOK=(v:string)=>/^\+?[0-9]{10,15}$/.test(v);
const visitorOK=(v:string)=>/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(v);
const validOrigin=(req:Request)=>(Deno.env.get('APP_ORIGIN')||'').split(',').map(s=>s.trim()).includes(req.headers.get('origin')||'');
async function enqueue(db:any,job:{lead_id?:string;channel:'email'|'whatsapp';destination:string;subject?:string|null;body:string;idempotency_key:string}){
 const {error}=await db.from('communication_outbox').upsert(job,{onConflict:'idempotency_key',ignoreDuplicates:true});if(error)throw error;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
 const b=await req.json(),db=service();
 if(b.action==='capture'){
  if(!validOrigin(req))return reply({error:'Unapproved form origin'},403);
  const visitor=clean(b.visitor_key,40);if(!visitorOK(visitor))return reply({error:'Invalid visitor key'},400);
  const name=clean(b.name,120),email=clean(b.email,200).toLowerCase(),phone=clean(b.phone,20).replace(/[\s()-]/g,'');
  // In-progress email/phone may be partial; do not reject a usable name or other contact.
  if(!name&&!email&&!phone)return reply({saved:false});
  if(b.submitted===true&&(!name||!emailOK(email)||(phone&&!phoneOK(phone))))return reply({error:'A valid name and email are required'},400);
  const {data:existing,error:re}=await db.from('crm_leads').select('*').eq('visitor_key',visitor).maybeSingle();if(re)throw re;
  const submitted=b.submitted===true&&emailOK(email)&&name.length>0;
  const stage=existing&&['contacted','converted','closed'].includes(existing.stage)?existing.stage:submitted||existing?.stage==='submitted'?'submitted':'partial';
  const record:any={visitor_key:visitor, name:name||existing?.name||null,
   email:emailOK(email)?email:existing?.email||null,phone:phoneOK(phone)?phone:existing?.phone||null,
   stage,source:clean(b.source,100)||existing?.source||'course-enquiry',
   last_seen_at:new Date().toISOString(),last_form_step:submitted?'submitted':'editing',
   ...(submitted?{submitted_at:new Date().toISOString()}:{})};
  if(!existing?.course_id&&/^[a-f0-9-]{36}$/i.test(clean(b.course_id)))record.course_id=b.course_id;
  for(const k of ['utm_source','utm_medium','utm_campaign']){const v=clean(b[k],100);if(v)record[k]=v;}
  if(typeof b.email_opt_in==='boolean')record.email_opt_in=b.email_opt_in;
  if(typeof b.whatsapp_opt_in==='boolean')record.whatsapp_opt_in=b.whatsapp_opt_in;
  const {data:lead,error}=await db.from('crm_leads').upsert(record,{onConflict:'visitor_key'}).select('id').single();if(error||!lead)throw error||Error('Unable to save lead');
  if(!existing||submitted&&existing.stage==='partial'){
   const destination=Deno.env.get('CRM_ALERT_TO');
   if(destination&&emailOK(destination))await enqueue(db,{lead_id:lead.id,channel:'email',destination,subject:'New CourseFlow '+stage+' lead',body:`Name: ${record.name||'—'}\nEmail: ${record.email||'—'}\nPhone: ${record.phone||'—'}\nStage: ${stage}`,idempotency_key:'lead-alert:'+visitor+':'+stage});
  }
  if(submitted&&existing?.stage!=='submitted'){
   if(emailOK(record.email||''))await enqueue(db,{lead_id:lead.id,channel:'email',destination:record.email,subject:'We received your course enquiry',body:`Hi ${record.name||'there'},\n\nWe received your enquiry and will contact you.\n\nCourseFlow`,idempotency_key:'lead-ack-email:'+visitor});
   // Provider-specific approved templates must be mapped before enabling this job.
   if(record.whatsapp_opt_in&&phoneOK(record.phone||''))await enqueue(db,{lead_id:lead.id,channel:'whatsapp',destination:record.phone,body:'We received your course enquiry. Our team will contact you shortly.',idempotency_key:'lead-ack-whatsapp:'+visitor});
  }
  return reply({saved:true,stage});
 }
 const user=await userFor(req);
 const {data:admin}=await db.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
 if(!admin)return reply({error:'Admin required'},403);
 if(b.action==='stage'){
  if(!['partial','submitted','contacted','converted','closed'].includes(b.stage)||!visitorOK(clean(b.lead_id,40)))return reply({error:'Invalid lead or stage'},400);
  const {error}=await db.from('crm_leads').update({stage:b.stage}).eq('id',b.lead_id);if(error)throw error;
  return reply({ok:true});
 }
 if(b.action==='consent'){
  if(!visitorOK(clean(b.lead_id,40)))return reply({error:'Invalid lead'},400);
  const update:any={};
  for(const k of ['whatsapp_opt_in','email_opt_in'])if(typeof b[k]==='boolean')update[k]=b[k];
  if(!Object.keys(update).length)return reply({error:'Consent change required'},400);
  const {error}=await db.from('crm_leads').update(update).eq('id',b.lead_id);if(error)throw error;
  return reply({ok:true});
 }
 if(b.action!=='send'||!['email','whatsapp'].includes(b.channel))return reply({error:'Invalid action'},400);
 if(!visitorOK(clean(b.lead_id,40)))return reply({error:'Invalid lead'},400);
 const {data:lead,error:le}=await db.from('crm_leads').select('*').eq('id',b.lead_id).maybeSingle();if(le||!lead)return reply({error:'Lead not found'},404);
 const channel=b.channel as 'email'|'whatsapp',destination=channel==='email'?lead.email:lead.phone;
 if(channel==='email'&&!emailOK(destination||'')||channel==='whatsapp'&&!phoneOK(destination||''))return reply({error:'Missing valid contact details'},400);
 if(channel==='whatsapp'&&!lead.whatsapp_opt_in)return reply({error:'WhatsApp opt-in required'},403);
 const subject=clean(b.subject,160),body=clean(b.body,4000);
 if(!body||(channel==='email'&&!subject))return reply({error:'Message and email subject required'},400);
 const idempotencyKey='manual:'+crypto.randomUUID();
 await enqueue(db,{lead_id:lead.id,channel,destination,subject:channel==='email'?subject:null,body,idempotency_key:idempotencyKey});
 return reply({queued:true});
 }catch(e){console.error('CRM operation',e instanceof Error?e.message:e);return reply({error:e instanceof Error?e.message:'CRM operation failed'},400)}
});
