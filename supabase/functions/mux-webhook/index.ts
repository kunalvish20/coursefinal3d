// Legacy provider webhook intentionally retired. Configure no Mux webhooks after migration.
Deno.serve(()=>new Response(JSON.stringify({error:'Mux webhook retired'}),{status:410,headers:{'Content-Type':'application/json'}}));
