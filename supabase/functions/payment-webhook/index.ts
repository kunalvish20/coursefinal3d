import {reply,hmac,same,finalize,service,gateway} from '../_shared/common.ts';
async function revokeAccess(order:any){
 if(!order.user_id)return; // Guest purchases cannot have a learner enrollment yet.
 const db=service();
 const {data:other,error}=await db.from('orders').select('id').eq('user_id',order.user_id).eq('course_id',order.course_id).eq('status','paid').neq('id',order.id).limit(1);
 if(error)throw error;
 if(!other?.length){const {error:e}=await db.from('enrollments').delete().eq('user_id',order.user_id).eq('course_id',order.course_id);if(e)throw e;}
}
Deno.serve(async req=>{
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const secret=Deno.env.get('RAZORPAY_WEBHOOK_SECRET'),raw=await req.text();
 if(!secret||!same(await hmac(raw,secret),req.headers.get('x-razorpay-signature')||''))return reply({error:'Invalid signature'},401);
 try{
  const event=JSON.parse(raw),eventId=req.headers.get('x-razorpay-event-id');
  const db=service();
  if(eventId){
   const {data:old,error}=await db.from('payment_webhook_events').select('processed_at').eq('event_id',eventId).maybeSingle();if(error)throw error;
   if(old?.processed_at)return reply({received:true,duplicate:true});
   if(!old){const {error:ie}=await db.from('payment_webhook_events').insert({event_id:eventId,event_type:event.event});if(ie&&ie.code!=='23505')throw ie;}
  }
  const p=event.payload?.payment?.entity;
  if(event.event==='payment.captured'&&p?.order_id&&p?.id)await finalize(p.order_id,p.id);
  else if(event.event==='refund.processed'){
   const refund=event.payload?.refund?.entity;
   if(refund?.payment_id){
    const {data:order,error}=await db.from('orders').select('*').eq('gateway_payment_id',refund.payment_id).maybeSingle();if(error)throw error;
    if(order){
     const payment=await gateway('payments/'+encodeURIComponent(refund.payment_id));
     const refunded=Number(payment.amount_refunded||0);
     const full=refunded>=order.amount;
     const {error:ue}=await db.from('orders').update({refunded_amount:refunded,...(full?{status:'refunded'}:{})}).eq('id',order.id);if(ue)throw ue;
     if(full)await revokeAccess(order);
    }
   }
  }else if(event.event==='payment.dispute.created'){
   const paymentId=p?.id||event.payload?.dispute?.entity?.payment_id;
   if(paymentId){const {data:order,error}=await db.from('orders').select('*').eq('gateway_payment_id',paymentId).maybeSingle();if(error)throw error;
    if(order){const {error:ue}=await db.from('orders').update({status:'disputed'}).eq('id',order.id);if(ue)throw ue;await revokeAccess(order);}}
  }
  if(eventId){const {error:e}=await db.from('payment_webhook_events').update({processed_at:new Date().toISOString()}).eq('event_id',eventId);if(e)throw e;}
  return reply({received:true});
 }catch(e){console.error('Payment webhook failed',e);return reply({error:'Webhook processing failed'},500)}
});
