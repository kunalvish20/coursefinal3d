const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('studio',{invoke:(name,arg)=>ipcRenderer.invoke('studio:'+name,arg)});
