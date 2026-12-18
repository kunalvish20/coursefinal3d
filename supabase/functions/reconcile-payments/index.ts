import {reply,service,gateway,finalize,same} from '../_shared/common.ts';
Deno.serve(async req=>{
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const secret=Deno.env.get('AUTOMATION_WORKER_SECRET');
 if(!secret||!same(req.headers.get('x-worker-secret')||'',secret))return reply({error:'Unauthorized'},401);
 try{
  const db=service();
  const {data:orders,error}=await db.from('orders').select('gateway_order_id').eq('status','created').order('created_at',{ascending:false}).limit(50);
  if(error)throw error;
  let recovered=0;
  for(const o of orders||[]){
   try{
    const payments=await gateway('orders/'+encodeURIComponent(o.gateway_order_id)+'/payments');
    const captured=payments.items?.find((p:any)=>p.status==='captured'&&p.order_id===o.gateway_order_id);
    if(captured){await finalize(o.gateway_order_id,captured.id);recovered++;}
   }catch(e){console.error('Reconciliation failed for order',o.gateway_order_id,e)}
  }
  return reply({checked:orders?.length||0,recovered});
 }catch(e){return reply({error:'Reconciliation failed'},500)}
});
