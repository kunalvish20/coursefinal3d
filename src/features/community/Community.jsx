import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {db} from '../../lib';
import {Users,MessageCircle,Heart,ImagePlus,Send,Trash2,LockKeyhole,ArrowRight,ShieldCheck,RefreshCw,X} from 'lucide-react';
import './community.css';

const categories=['All','Discussion','Questions','Wins','Announcements'];
const MAX_BYTES=5*1024*1024;
const accepted=['image/jpeg','image/png','image/webp'];
const nameOf=(person)=>person?.name?.trim()||'Community member';
const initials=(name)=>name.split(/\s+/).map(v=>v[0]).join('').slice(0,2).toUpperCase();

export default function Community({user,admin=false,profile,notify=()=>{},embedded=false}){
 const [allowed,setAllowed]=useState(false),[checking,setChecking]=useState(true);
 const [posts,setPosts]=useState([]),[preview,setPreview]=useState([]);
 const [users,setUsers]=useState({}),[likes,setLikes]=useState([]),[comments,setComments]=useState([]);
 const [images,setImages]=useState({}),[category,setCategory]=useState('All'),[composeCategory,setComposeCategory]=useState('Discussion'),[expanded,setExpanded]=useState(null);
 const [body,setBody]=useState(''),[attachment,setAttachment]=useState(null),[submitting,setSubmitting]=useState(false);
 const [replies,setReplies]=useState({}),[busyReply,setBusyReply]=useState(null),[busyLike,setBusyLike]=useState(null);
 const [error,setError]=useState(''),[loading,setLoading]=useState(false);
 const fileRef=useRef(null),revision=useRef(0);
 const attachedURL=useMemo(()=>attachment?URL.createObjectURL(attachment):null,[attachment]);
 useEffect(()=>()=>{if(attachedURL)URL.revokeObjectURL(attachedURL)},[attachment]);
 const reload=useCallback(async()=>{
  if(!db){setChecking(false);setError('Connect Supabase and apply the community migration to enable community.');return;}
  const token=++revision.current;setLoading(true);setChecking(true);setError('');
  try{
   const {data:pre,error:preError}=await db.rpc('community_preview');
   if(preError)throw preError;
   const rows=(pre||[]).slice(0,2);
   const {data:entitled,error:accessError}=user?await db.rpc('has_community_access'):{data:false,error:null};
   if(accessError)throw accessError;
   const access=!!entitled;
   if(token!==revision.current)return;
   setAllowed(access);setPreview(rows);
   if(access){
    const [p,pr,l,c]=await Promise.all([
     db.from('posts').select('id,user_id,title,body,category,created_at,image_path').order('created_at',{ascending:false}).limit(80),
     db.from('profiles').select('id,name').limit(1000),
     db.from('likes').select('user_id,post_id').limit(4000),
     db.from('comments').select('id,user_id,post_id,body,created_at').not('post_id','is',null).order('created_at',{ascending:true}).limit(1500)
    ]);
    for(const q of [p,pr,l,c])if(q.error)throw q.error;
    const imageEntries=await Promise.all((p.data||[]).filter(v=>v.image_path).map(async post=>{
      const {data,error}=await db.storage.from('community-images').createSignedUrl(post.image_path,900);
      return [post.id,error?null:data.signedUrl];
    }));
    if(token!==revision.current)return;
    setPosts(p.data||[]);setUsers(Object.fromEntries((pr.data||[]).map(v=>[v.id,v])));
    setLikes(l.data||[]);setComments(c.data||[]);setImages(Object.fromEntries(imageEntries));
   }else{setPosts([]);setLikes([]);setComments([]);setImages({});}
  }catch(e){if(token===revision.current)setError(e.message||'Community could not load.');}
  finally{if(token===revision.current){setChecking(false);setLoading(false);}}
 },[user?.id]);
 useEffect(()=>{reload();return()=>{revision.current++}},[reload]);
 const inform=(message)=>notify(message);
 function pickFile(file){
  if(!file)return;
  if(!accepted.includes(file.type)||file.size>MAX_BYTES){inform('Use JPG, PNG or WebP images up to 5 MB.');return;}
  setAttachment(file);
 }
 async function publish(e){
  e.preventDefault();if(!allowed||submitting||(!body.trim()&&!attachment))return;
  setSubmitting(true);let path=null;
  try{
   if(attachment){
    const extension=attachment.type==='image/png'?'png':attachment.type==='image/webp'?'webp':'jpg';
    path=`${user.id}/${crypto.randomUUID()}.${extension}`;
    const {error}=await db.storage.from('community-images').upload(path,attachment,{contentType:attachment.type,cacheControl:'3600',upsert:false});
    if(error)throw error;
   }
   const clean=body.trim().slice(0,5000);
   const {error}=await db.from('posts').insert({
    user_id:user.id,title:(clean.split('\n')[0]||'Shared an image').slice(0,200),
    body:clean,image_path:path,category:composeCategory
   });
   if(error)throw error;
   setBody('');setAttachment(null);inform('Post shared with the community.');await reload();
  }catch(e){if(path)await db.storage.from('community-images').remove([path]).catch(()=>{});
   inform(e.message||'Post could not be published.');
  }finally{setSubmitting(false)}
 }
 async function like(post){
  if(!allowed||busyLike)return;setBusyLike(post.id);
  const existing=likes.some(v=>v.post_id===post.id&&v.user_id===user.id);
  try{
   const result=existing
     ?await db.from('likes').delete().eq('post_id',post.id).eq('user_id',user.id)
     :await db.from('likes').insert({post_id:post.id,user_id:user.id});
   if(result.error)throw result.error;
   setLikes(old=>existing?old.filter(x=>!(x.post_id===post.id&&x.user_id===user.id)):[...old,{post_id:post.id,user_id:user.id}]);
  }catch(e){inform(e.message)}finally{setBusyLike(null)}
 }
 async function reply(e,postId){
  e.preventDefault();const val=(replies[postId]||'').trim();
  if(!val||busyReply||!allowed)return;setBusyReply(postId);
  try{
   const {error}=await db.from('comments').insert({post_id:postId,user_id:user.id,body:val.slice(0,3000)});
   if(error)throw error;setReplies(x=>({...x,[postId]:''}));await reload();
  }catch(e){inform(e.message)}finally{setBusyReply(null)}
 }
 async function deleteItem(table,id){
  if(!window.confirm('Remove this community content?'))return;
  const {error}=await db.from(table).delete().eq('id',id);
  if(error)inform(error.message);else await reload();
 }
 const isPreview=!allowed,visible=isPreview?preview:posts.filter(p=>category==='All'||p.category===category);
 return <div className={embedded?"cf-community-page cf-community-embedded":"cf-community-page"}>
  {!embedded&&<header className="cf-community-top"><div className="cf-community-nav"><Link to="/" className="cf-community-wordmark"><span className="cf-mark">C</span> CourseFlow</Link><nav><Link to="/courses">Courses</Link><Link to={user?'/app':'/login?next=%2Fcommunity'}>{user?'My dashboard':'Sign in'}</Link></nav></div></header>}
  <main className="cf-community-container">
   <div className="cf-community-hero"><div><span className="cf-overline"><Users size={16}/> LEARNING COMMUNITY</span><h1>Build better, together.</h1><p>Ask questions, share progress and learn from makers and creators. Real people, practical conversations.</p></div><span className="cf-community-illustration"><MessageCircle size={42}/></span></div>
   <div className="cf-community-columns"><section className="cf-community-feed">
   {error&&<div className="cf-community-alert" role="alert">{error} <button onClick={reload}><RefreshCw size={15}/> Retry</button></div>}
   {checking&&<div className="cf-community-card cf-community-loading">Loading community…</div>}
   {!checking&&isPreview&&<div className="cf-community-gate"><div className="cf-community-gatehead"><LockKeyhole size={20}/><div><strong>Community preview</strong><p>Explore 2 public conversations. Purchase a paid course to unlock the full community and post, comment or like.</p></div></div><div className="cf-community-gateactions"><Link to="/courses" className="cf-community-primary">Explore courses <ArrowRight size={17}/></Link>{!user&&<Link to="/login?next=%2Fcommunity" className="cf-community-secondary">Sign in</Link>}</div></div>}
   {!checking&&allowed&&<form className="cf-community-card cf-community-composer" onSubmit={publish}><div className="cf-composer-user"><span className="cf-community-avatar">{initials(nameOf(profile))}</span><strong>Share something with the community</strong></div><textarea aria-label="Write a post" placeholder="Ask a question, share what you made, or post an update…" maxLength={5000} value={body} onChange={e=>setBody(e.target.value)}/>{attachment&&<div className="cf-attachment"><img src={attachedURL} alt="Selected upload preview"/><span>{attachment.name}</span><button type="button" aria-label="Remove image" onClick={()=>setAttachment(null)}><X size={17}/></button></div>}<div className="cf-composer-bottom"><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>{pickFile(e.target.files?.[0]);e.target.value=''}}/><button type="button" className="cf-image-add" onClick={()=>fileRef.current?.click()}><ImagePlus size={19}/> Add image</button><select aria-label="Post category" value={composeCategory} onChange={e=>setComposeCategory(e.target.value)}>{categories.filter(x=>x!=='All'&&(admin||x!=='Announcements')).map(x=><option key={x}>{x}</option>)}</select><button type="submit" className="cf-community-primary" disabled={submitting||(!body.trim()&&!attachment)}>{submitting?'Publishing…':<>Publish <Send size={15}/></>}</button></div></form>}
   {!checking&&allowed&&<div className="cf-feedfilters" aria-label="Filter discussions">{categories.map(c=><button key={c} type="button" className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
   {!checking&&<div className="cf-community-posts">{visible.length===0?<div className="cf-community-card cf-community-empty">{isPreview?'No public preview posts yet.':'No discussions here yet. Start the conversation!'}</div>:visible.map(post=>{
    const previewMode=isPreview,author=previewMode?post.author_name:nameOf(users[post.user_id]);
    const own=!previewMode&&(admin||post.user_id===user?.id);
    const liked=!previewMode&&likes.some(l=>l.post_id===post.id&&l.user_id===user?.id);
    const count=comments.filter(c=>c.post_id===post.id).length;
    return <article className="cf-community-card cf-community-post" key={post.id}>
     <div className="cf-post-author"><span className="cf-community-avatar">{initials(author)}</span><div><strong>{author}</strong><small>{new Date(post.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} · {post.category}</small></div>{own&&<button className="cf-post-delete" aria-label="Delete post" title="Delete post" onClick={()=>deleteItem('posts',post.id)}><Trash2 size={17}/></button>}</div>
     <h2>{post.title}</h2>{post.body&&<p className="cf-post-text">{post.body}</p>}
     {!previewMode&&images[post.id]&&<img className="cf-post-image" src={images[post.id]} alt="Community member upload" loading="lazy"/>}
     {previewMode?<div className="cf-preview-foot"><LockKeyhole size={15}/> Enroll in a paid course to join the discussion</div>:
     <><div className="cf-post-actions"><button onClick={()=>like(post)} disabled={busyLike===post.id} className={liked?'liked':''}><Heart size={17} fill={liked?'currentColor':'none'}/> {likes.filter(l=>l.post_id===post.id).length} Likes</button><button onClick={()=>setExpanded(expanded===post.id?null:post.id)}><MessageCircle size={17}/> {count} Replies</button></div>{expanded===post.id&&<div className="cf-replies">{comments.filter(c=>c.post_id===post.id).map(c=><div className="cf-reply" key={c.id}><span className="cf-community-avatar sm">{initials(nameOf(users[c.user_id]))}</span><div><strong>{nameOf(users[c.user_id])}</strong><p>{c.body}</p></div>{(admin||c.user_id===user.id)&&<button title="Remove reply" aria-label="Remove reply" onClick={()=>deleteItem('comments',c.id)}><Trash2 size={14}/></button>}</div>)}<form onSubmit={e=>reply(e,post.id)} className="cf-reply-form"><input maxLength={3000} aria-label="Write a reply" placeholder="Write a reply…" value={replies[post.id]||''} onChange={e=>setReplies(v=>({...v,[post.id]:e.target.value}))}/><button disabled={busyReply===post.id||!(replies[post.id]||'').trim()}><Send size={17}/></button></form></div>}</>}
    </article>
   })}</div>}
   </section><aside className="cf-community-side"><div className="cf-community-card"><span className="cf-side-icon"><ShieldCheck/></span><h3>A community built for creators.</h3><p>Get feedback, share your learning and build alongside other students.</p><hr/><h4>Community guidelines</h4><ul><li>Be respectful and helpful.</li><li>Share text and images only.</li><li>No spam, promotions or private information.</li><li>Only paid-course members can participate.</li></ul></div><div className="cf-community-card cf-community-invite"><span className="cf-overline">READY TO JOIN?</span><h3>Learn it. Build it. Share it.</h3><Link to="/courses" className="cf-community-primary">Explore courses <ArrowRight size={16}/></Link></div></aside></div>
  </main>
 </div>
}
