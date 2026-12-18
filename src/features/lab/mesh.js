
export function parseMesh(buffer,filename='model.stl'){
 const ext=filename.toLowerCase().split('.').pop(), bytes=new Uint8Array(buffer);
 if(bytes.length>30*1024*1024)throw Error('Maximum supported file size is 30 MB for in-browser inspection.');
 const points=[],triangles=[];let count=0,format='';
 if(ext==='stl'){
  const dv=new DataView(buffer),n=bytes.length>=84?dv.getUint32(80,true):0;
  if(n>0 && 84+n*50===bytes.length){format='Binary STL';count=n;if(n>120000)throw Error('Mesh contains more than 120,000 triangles. Simplify it before preview.');
   for(let i=0;i<n;i++){const o=84+i*50;const v=[];for(let j=0;j<3;j++)v.push([dv.getFloat32(o+12+j*12,true),dv.getFloat32(o+16+j*12,true),dv.getFloat32(o+20+j*12,true)]);triangles.push(v)}
  }else{
   format='ASCII STL';const t=new TextDecoder().decode(bytes),regex=/vertex\s+([-\deE+.]+)\s+([-\deE+.]+)\s+([-\deE+.]+)/gi;let m,v=[];
   while((m=regex.exec(t))!==null){v.push([Number(m[1]),Number(m[2]),Number(m[3])]);if(v.length===3){triangles.push(v);v=[]}if(triangles.length>120000)throw Error('Mesh too large for preview.')}
   count=triangles.length;
  }
 }else if(ext==='obj'){
  format='OBJ';const text=new TextDecoder().decode(bytes),vertices=[];
  for(const row of text.split(/\r?\n/)){const line=row.trim();if(line.startsWith('v ')){const v=line.split(/\s+/).slice(1,4).map(Number);vertices.push(v)}
   if(line.startsWith('f ')){const idx=line.split(/\s+/).slice(1).map(x=>Number(x.split('/')[0]));for(let j=1;j<idx.length-1;j++){const v=[idx[0],idx[j],idx[j+1]].map(i=>vertices[i<0?vertices.length+i:i-1]);if(v.every(Boolean))triangles.push(v)}}
   if(triangles.length>120000)throw Error('Mesh too large for preview.');
  }count=triangles.length;
 }else throw Error('Only STL and OBJ are supported in this browser preview. 3MF requires a dedicated conversion step.');
 if(!count)throw Error('No triangles found. Check file type or mesh integrity.');
 for(const t of triangles)for(const v of t){if(v.some(n=>!Number.isFinite(n)))throw Error('Mesh contains invalid geometry.');points.push(v)}
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const v of points)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v[i]);max[i]=Math.max(max[i],v[i])}
 const degenerate=triangles.filter(t=>{const [a,b,c]=t;const u=a.map((x,i)=>b[i]-x),v=a.map((x,i)=>c[i]-x),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];return Math.hypot(...cross)<1e-8}).length;
 return {format,count,triangles,dimensions:max.map((v,i)=>v-min[i]),center:max.map((v,i)=>(v+min[i])/2),degenerate};
}
