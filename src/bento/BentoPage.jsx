import React,{useEffect,useState,Suspense,lazy} from 'react';
import {createPortal} from 'react-dom';
import bentoStyle from './bento.css?inline';
const TrayWorkspace=lazy(()=>import('./features/tray/components/TrayWorkspace').then(m=>({default:m.TrayWorkspace})));
export default function BentoPage(){
 const [root,setRoot]=useState(null);
 const [host,setHost]=useState(null);
 useEffect(()=>{if(!host)return;const shadow=host.shadowRoot||host.attachShadow({mode:'open'});const style=document.createElement('style');style.textContent=bentoStyle;shadow.append(style);const mount=document.createElement('div');mount.style.cssText='width:100%;height:100%';shadow.append(mount);setRoot(mount);return()=>{setRoot(null);mount.remove();style.remove()};},[host]);
 return <div className="bento-embedded" ref={setHost} style={{width:'100%',height:'min(860px, calc(100dvh - 168px))',minHeight:600,overflow:'hidden',borderRadius:16,border:'1px solid #dbe3ee',boxShadow:'0 16px 40px #14213d12'}}>{root&&createPortal(<Suspense fallback={<div style={{padding:32}}>Loading 3D CAD engine…</div>}><TrayWorkspace/></Suspense>,root)}</div>;
}
