import {cors,reply,service,userFor,gateway} from '../_shared/common.ts';
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const user=await userFor(req),db=service(),b=await req.json();
  const {data:admin}=await db.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();if(!admin)return reply({error:'Admin only'},403);
  if(typeof b.order_id!=='string'||!b.confirm)return reply({error:'Confirm order refund'},400);
  const {data:order,error}=await db.from('orders').select('*').eq('id',b.order_id).maybeSingle();if(error||!order)return reply({error:'Order not found'},404);
  if(order.status!=='paid'||!order.gateway_payment_id)return reply({error:'Only settled payments can be refunded'},409);
  const payment=await gateway('payments/'+encodeURIComponent(order.gateway_payment_id));
  if(!['captured','refunded'].includes(payment.status))return reply({error:'Payment not captured'},409);
  const remaining=Math.max(0,order.amount-Number(payment.amount_refunded||0));if(!remaining)return reply({error:'Already refunded'},409);
  // Request full remaining amount; API success is NOT proof that the bank processed it.
  const r=await gateway('payments/'+encodeURIComponent(order.gateway_payment_id)+'/refund',{amount:remaining,notes:{source:'CourseFlow admin',order_id:order.id}});
  const {error:ue}=await db.from('orders').update({status:'refund_pending'}).eq('id',order.id);if(ue)throw ue;
  return reply({requested:true,refund_id:r.id,status:r.status||'pending'});
 }catch(e){return reply({error:e instanceof Error?e.message:'Refund request failed'},400)}
});
