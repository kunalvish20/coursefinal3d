import {cors,reply,service,userFor} from '../_shared/common.ts';
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const user=await userFor(req);
  if(!user.email_confirmed_at)return reply({error:'Confirm your email to claim purchases'},403);
  const {data,error}=await service().rpc('claim_guest_purchases',{buyer:user.id});
  if(error)throw error;
  return reply({claimed:Number(data)||0});
 }catch(e){return reply({error:e instanceof Error?e.message:'Unable to claim purchases'},400)}
});
