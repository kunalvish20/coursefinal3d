import {cors,reply,userFor,service,key,gateway} from '../_shared/common.ts';
const emailOK=(s:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const origin=req.headers.get('origin')||'';
  if(!(Deno.env.get('APP_ORIGIN')||'').split(',').map(x=>x.trim()).includes(origin))return reply({error:'Origin not allowed'},403);
  const b=await req.json(),db=service();
  if(typeof b.course_id!=='string'||!/^[0-9a-f-]{36}$/i.test(b.course_id))return reply({error:'Invalid course'},400);
  let user:any=null;
  const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');
  if(token){try{user=await userFor(req)}catch{ /* Supabase anon key is not a user session */ }}
  const email=String(user?.email||b.buyer?.email||'').trim().toLowerCase();
  const name=String(b.buyer?.name||'').trim().slice(0,100);
  const phone=String(b.buyer?.phone||'').replace(/[\s()-]/g,'').slice(0,16);
  if(!emailOK(email))return reply({error:'A valid buyer email is required'},400);
  if(!user&&name.length<2)return reply({error:'Buyer name required'},400);
  if(phone&&!/^\+?[0-9]{10,15}$/.test(phone))return reply({error:'Invalid mobile number'},400);
  const {data:c,error:ce}=await db.from('courses').select('id,price,published,title').eq('id',b.course_id).single();
  if(ce||!c?.published||c.price<=0)return reply({error:'Paid course unavailable'},404);
  if(user){const {data:existing}=await db.from('enrollments').select('course_id').eq('user_id',user.id).eq('course_id',c.id).maybeSingle();if(existing)return reply({error:'Already enrolled'},409);}
  const order=await gateway('orders',{amount:c.price,currency:'INR',receipt:crypto.randomUUID(),notes:{course_id:c.id}});
  const {error:e}=await db.from('orders').insert({user_id:user?.id||null,buyer_email:email,buyer_name:name||null,buyer_phone:phone||null,course_id:c.id,gateway_order_id:order.id,amount:c.price});
  if(e)throw e;
  return reply({order_id:order.id,amount:c.price,key:key()});
 }catch(e){console.error('Order create failed',e);return reply({error:e instanceof Error?e.message:'Unable to create order'},400)}
});
