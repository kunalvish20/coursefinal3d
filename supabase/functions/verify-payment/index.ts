import {cors,reply,userFor,service,secret,hmac,same,finalize} from '../_shared/common.ts';
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const {razorpay_order_id:o,razorpay_payment_id:p,razorpay_signature:s}=await req.json();
  if(typeof o!=='string'||typeof p!=='string'||typeof s!=='string'||!same(await hmac(o+'|'+p,secret()),s))return reply({error:'Invalid payment signature'},401);
  const {data,error}=await service().from('orders').select('user_id').eq('gateway_order_id',o).single();
  if(error||!data)return reply({error:'Order not found'},404);
  if(data.user_id){const user=await userFor(req);if(user.id!==data.user_id)return reply({error:'Order belongs to another account'},403);}
  // Captured status, amount and currency are independently checked with Razorpay in finalize().
  return reply({...await finalize(o,p),requires_login:!data.user_id});
 }catch(e){return reply({error:e instanceof Error?e.message:'Payment pending verification; contact support if charged'},400)}
});
