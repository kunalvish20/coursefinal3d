import {db,demo} from './lib';
import {frameFileId} from './integrations/frameio/links.js';
export {frameFileId};
export async function frameCall(body){
 if(!db)throw Error('Connect Supabase for protected Frame.io video playback.');
 const {data,error}=await db.functions.invoke('frameio-link',{body});
 if(error||data?.error){let detail=data?.error;try{detail||=(await error?.context?.json())?.error}catch{}throw Error(detail||error?.message||'Frame.io request failed')}
 return data;
}
export async function playbackFor(lesson){if(!lesson)return null;return lesson.frameio_ready?{frameio:true,available:true,demo}:null;}
export async function inlineFrameLesson(lessonId){if(demo)throw Error('Connect Supabase and Frame.io V4 credentials to stream lessons.');return await frameCall({action:'play',lesson_id:lessonId});}
