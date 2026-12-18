// Deprecated: CourseFlow now uses Frame.io hosted share links.
// No new Mux uploads or playback tokens are issued.
Deno.serve(req=>new Response(JSON.stringify({error:'Mux is disabled; configure Frame.io shares in CourseFlow Admin.'}),{status:410,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Content-Type':'application/json'}}));
