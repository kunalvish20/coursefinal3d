import {cors,reply,service,userFor} from '../_shared/common.ts';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function parseFileId(input:unknown):string{
 if(typeof input!=='string'||input.trim().length>2048)throw Error('Frame.io File ID required');
 const val=input.trim();if(uuid.test(val))return val.toLowerCase();
 let u:URL;try{u=new URL(val)}catch{throw Error('Invalid Frame.io File ID or URL')}
 if(u.protocol!=='https:'||u.username||u.password||u.port||!['frame.io','app.frame.io','next.frame.io'].includes(u.hostname.toLowerCase())||/\/(share|shares|review|reviews)\//i.test(u.pathname))throw Error('Share links cannot be embedded; use the Frame.io V4 file URL/ID');
 const ids=u.pathname.split('/').filter(x=>uuid.test(x));if(!ids.length)throw Error('File URL must contain a V4 File ID (UUID)');return ids[ids.length-1].toLowerCase();
}
async function playbackURL(fileId:string){
 const account=Deno.env.get('FRAMEIO_ACCOUNT_ID'),token=Deno.env.get('FRAMEIO_ACCESS_TOKEN');
 if(!account||!uuid.test(account)||!token)throw Error('Frame.io V4 API credentials are not configured');
 const res=await fetch(`https://api.frame.io/v4/accounts/${account}/files/${fileId}?include=media_links.original`,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});
 if(!res.ok){console.error('Frame.io API status',res.status);throw Error(res.status===404?'Frame.io video not found':res.status===401||res.status===403?'Frame.io API permissions invalid':'Frame.io media unavailable');}
 const json=await res.json();const file=json?.data;
 if(file?.status&&file.status!=='ready')throw Error('Video is still processing in Frame.io');
 const media=file?.media_links?.original?.inline_url;
 if(!media||typeof media!=='string')throw Error('Frame.io original inline media is unavailable; check processing and permissions');
 const url=new URL(media);if(url.protocol!=='https:')throw Error('Invalid media URL returned by Frame.io');
 // These temporary URLs are retrievable by a browser and cannot prevent copying; never store them in PostgreSQL.
 return {url:media,title:file?.name||'Lesson video'};
}
export async function handler(req:Request){
 if(req.method==='OPTIONS')return new Response('',{headers:cors});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const user=await userFor(req),s=service();const body=await req.json();
  if(!['get','save','remove','play'].includes(body?.action)||typeof body.lesson_id!=='string'||!/^[0-9a-f-]{36}$/i.test(body.lesson_id))return reply({error:'Invalid action or lesson'},400);
  const {data:admin,error:ae}=await s.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();if(ae)throw ae;const isAdmin=!!admin;
  if(body.action!=='play'&&!isAdmin)return reply({error:'Admin access required'},403);
  if(body.action==='play'&&!isAdmin){const {data,error}=await s.rpc('frameio_user_can_open',{who:user.id,lid:body.lesson_id});if(error)throw error;if(!data)return reply({error:'Course enrollment or prerequisite required'},403)}
  const {data:lesson,error:le}=await s.from('lessons').select('id,frameio_ready').eq('id',body.lesson_id).maybeSingle();if(le)throw le;if(!lesson)return reply({error:'Lesson not found'},404);
  if(body.action==='save'){
   const fileId=parseFileId(body.url);
   // Fail closed: verify account ownership and media availability before saving link.
   await playbackURL(fileId);
   const {error:up}=await s.from('frameio_lesson_links').upsert({lesson_id:lesson.id,share_url:fileId,updated_by:user.id,updated_at:new Date().toISOString()},{onConflict:'lesson_id'});if(up)throw up;
   const {error:lu}=await s.from('lessons').update({frameio_ready:true}).eq('id',lesson.id);if(lu)throw lu;
   return reply({ready:true});
  }
  if(body.action==='remove'){
   const {error:del}=await s.from('frameio_lesson_links').delete().eq('lesson_id',lesson.id);if(del)throw del;
   const {error:lu}=await s.from('lessons').update({frameio_ready:false}).eq('id',lesson.id);if(lu)throw lu;return reply({ready:false});
  }
  const {data:link,error:readErr}=await s.from('frameio_lesson_links').select('share_url').eq('lesson_id',lesson.id).maybeSingle();if(readErr)throw readErr;
  if(body.action==='get')return reply({url:link?.share_url||'',ready:!!link});
  if(!link?.share_url||!lesson.frameio_ready)return reply({error:'No Frame.io file configured'},404);
  const fileId=parseFileId(link.share_url);
  if(!isAdmin){const {error:pe}=await s.rpc('frameio_register_open',{who:user.id,lid:lesson.id});if(pe)throw pe;}
  return reply(await playbackURL(fileId));
 }catch(e){console.error('Frame.io inline error',String(e));return reply({error:e instanceof Error?e.message:'Request failed'},400)}
}
Deno.serve(handler);
