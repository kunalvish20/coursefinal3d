/** Frame.io V4 file URLs (not review/share links) for authorized embedded playback. */
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function frameFileId(input){
  if(typeof input!== 'string'||input.trim().length>2048)throw Error('Paste your Frame.io asset URL or V4 File ID.');
  const value=input.trim();if(uuid.test(value))return value.toLowerCase();
  let u;try{u=new URL(value)}catch{throw Error('Paste a Frame.io V4 file URL, or its File ID (UUID).')}
  if(u.protocol!=='https:'||u.username||u.password||u.port||!['frame.io','app.frame.io','next.frame.io'].includes(u.hostname.toLowerCase()))throw Error('Only Frame.io V4 file URLs are supported.');
  // Share/review links are intentionally rejected: they are not embeddable file references.
  if(/\/(share|shares|review|reviews)\//i.test(u.pathname)||u.hostname.toLowerCase()==='f.io')throw Error('Review/Share URLs cannot play inside CourseFlow. Copy the file URL or File ID from your Frame.io account.');
  const ids=u.pathname.split('/').filter(Boolean).filter(v=>uuid.test(v));
  if(!ids.length)throw Error('No V4 File ID in URL. Paste the file UUID from Frame.io instead; short share links are not supported.');
  return ids.at(-1).toLowerCase();
}
export function normalizeFrameShare(input){return frameFileId(input)}
