
import {db,demo} from '../../lib';
const ALLOWED=new Set(['setup','checklist','plan','products','pricing','customers','calculations']);
function sanitize(kind){if(!ALLOWED.has(kind))throw Error('Unsupported workspace category');return kind}
export async function getEntries(kind,userId){
 kind=sanitize(kind);
 if(demo||!userId){try{return JSON.parse(localStorage.getItem('cf-lab-'+(userId||'guest')+'-'+kind)||'[]')}catch{return []}}
 if(!db)throw Error('Connect Supabase to save your work.');
 const {data,error}=await db.from('lab_entries').select('id,kind,title,content,updated_at').eq('user_id',userId).eq('kind',kind).order('updated_at',{ascending:false}).limit(100);
 if(error)throw Error(error.message);return data||[];
}
export async function putEntry(kind,userId,entry){
 kind=sanitize(kind);
 if(demo||!userId){const list=await getEntries(kind,userId),id=entry.id||crypto.randomUUID(),next=[{...entry,id,kind,updated_at:new Date().toISOString()},...list.filter(x=>x.id!==id)];localStorage.setItem('cf-lab-'+(userId||'guest')+'-'+kind,JSON.stringify(next));return next[0]}
 if(!db)throw Error('Connect Supabase to save your work.');
 const payload={kind,user_id:userId,title:String(entry.title||'Untitled').slice(0,140),content:entry.content||{}};
 if(entry.id)payload.id=entry.id;
 const {data,error}=await db.from('lab_entries').upsert(payload).select('id,kind,title,content,updated_at').single();
 if(error)throw Error(error.message);return data;
}
export async function deleteEntry(kind,userId,id){
 kind=sanitize(kind);
 if(demo||!userId){const list=await getEntries(kind,userId);localStorage.setItem('cf-lab-'+(userId||'guest')+'-'+kind,JSON.stringify(list.filter(x=>x.id!==id)));return}
 if(!db)throw Error('Connect Supabase to save your work.');
 const {error}=await db.from('lab_entries').delete().eq('id',id).eq('user_id',userId).eq('kind',kind);
 if(error)throw Error(error.message);
}
export function downloadCSV(name,columns,rows){
 const csv=[columns,...rows].map(row=>row.map(cell=>'"'+String(cell??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const file=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),href=URL.createObjectURL(file);
 const a=document.createElement('a');a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
}
