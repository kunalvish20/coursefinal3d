
import React,{useState,useEffect,useMemo,useRef} from 'react';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {Rocket,Box,Calculator,FileSearch,ShieldAlert,BookOpen,Users,Package,ClipboardCheck,IndianRupee,ArrowRight,Download,Trash2,Plus,Save,RotateCcw,RefreshCw,ExternalLink,CheckCircle2,Upload,SlidersHorizontal,TrendingUp,Lightbulb,Briefcase,Printer,Search} from 'lucide-react';
import {money,calculatePrintCost,businessMetrics,COST_FIELDS,COST_DEFAULTS} from './calculators';
import {parseMesh} from './mesh';
import {getEntries,putEntry,deleteEntry,downloadCSV} from './workspace';
import './lab.css';

const TOOLS=[
 {id:'studio',name:'3D Studio',icon:Box,description:'Inspect STL and OBJ meshes with an interactive preview.'},
 {id:'print-cost',name:'Print Cost',icon:IndianRupee,description:'Material, power, labour, fees, profit and break-even.'},
 {id:'stl-fixer',name:'STL Diagnostics',icon:FileSearch,description:'Inspect geometry for degenerate faces and dimensions.'},
 {id:'stl-finder',name:'STL Finder',icon:Search,description:'Explore model libraries and check licensing.'},
 {id:'print-doctor',name:'Print Doctor',icon:ShieldAlert,description:'Troubleshoot common 3D-printing defects.'},
 {id:'calculators',name:'Business Calculators',icon:Calculator,description:'Break-even, monthly profit, ROI and payback.'},
 {id:'utilities',name:'Utilities',icon:SlidersHorizontal,description:'Unit conversion, SVG QR reference and export tools.'}
];
const LAUNCH=[
 {id:'setup',name:'Business Setup',icon:Briefcase,description:'Save your studio name, niche and operating plan.'},
 {id:'checklist',name:'Launch Checklist',icon:ClipboardCheck,description:'Track ten foundational business milestones.'},
 {id:'plan',name:'Business Planning',icon:TrendingUp,description:'Forecast revenue, capacity and break-even.'},
 {id:'products',name:'Product Selection',icon:Package,description:'Manage ideas, shortlist items and estimated costs.'},
 {id:'pricing',name:'Pricing & Profitability',icon:IndianRupee,description:'Track costs and planned selling prices.'},
 {id:'customers',name:'First Customer',icon:Users,description:'Track prospects, first orders and follow-ups.'}
];
const MILESTONES=[
 'Define your business niche and target customer','Choose a first product category','Validate demand and competitors',
 'Select the printer, materials and suppliers','Document workplace safety and quality checks',
 'Calculate unit economics and pricing','Create your product samples and photographs',
 'Prepare fulfilment, packing and shipping','Publish a simple product catalogue','Contact your first prospective customer'
];
const SYMPTOMS=[
 {name:'Warping',cause:'Poor first-layer adhesion, drafts or bed temperature.',fix:'Clean build plate, calibrate first layer, use an appropriate brim and reduce drafts.'},
 {name:'Stringing',cause:'Excessive nozzle temperature, wet filament or poor retraction.',fix:'Dry filament, calibrate temperature and test retraction in small steps.'},
 {name:'Layer shifting',cause:'Belt tension, excessive acceleration or mechanical obstruction.',fix:'Check pulleys and belts, inspect axes and reduce acceleration.'},
 {name:'Under-extrusion',cause:'Nozzle blockage, feeder slipping or incorrect flow rate.',fix:'Inspect nozzle and extruder, verify material diameter and calibrate flow.'},
 {name:'Elephant foot',cause:'First-layer squish or overly hot bed.',fix:'Reduce excessive first-layer compression and use elephant-foot compensation.'},
 {name:'Weak layer adhesion',cause:'Low nozzle temperature, high cooling or unsuitable material settings.',fix:'Check manufacturer temperatures, adjust fan speed and print a small test piece.'},
 {name:'Poor bridging',cause:'Insufficient cooling or unsupported long spans.',fix:'Tune bridge speed and cooling; add supports where necessary.'},
 {name:'Z-banding',cause:'Z-axis binding or inconsistent extrusion.',fix:'Check lead screws, couplers, frame rigidity and extrusion consistency.'},
 {name:'Clogged nozzle',cause:'Heat creep, debris or improperly stored filament.',fix:'Follow manufacturer cold-pull guidance and inspect the hot end safely.'},
 {name:'Poor overhangs',cause:'Excessive printing temperature or inadequate cooling.',fix:'Use support structures, adjust orientation and fine-tune overhang settings.'}
];
const LIBRARIES=[
 ['Printables','https://www.printables.com/'],['Thingiverse','https://www.thingiverse.com/'],['MakerWorld','https://makerworld.com/'],['Thangs','https://thangs.com/'],['NASA 3D Resources','https://nasa3d.arc.nasa.gov/']
];

function Panel({children,className=''}){return <section className={'lab-panel '+className}>{children}</section>}
function Heading({eyebrow,title,description,children}){return <header className="lab-heading"><div><div className="lab-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="lab-head-actions">{children}</div></header>}
function ItemGrid({items,onSelect}){return <div className="lab-grid">{items.map(({id,name,icon:Icon,description})=><button type="button" className="lab-feature" key={id} onClick={()=>onSelect(id)}><span className="lab-feature-icon"><Icon size={23}/></span><strong>{name}</strong><span>{description}</span><ArrowRight size={18} className="lab-feature-arrow"/></button>)}</div>}
function NumberInput({title,value,onChange}){return <label className="lab-input"><span>{title}</span><input type="number" inputMode="decimal" step="any" min="0" value={value} onChange={e=>onChange(e.target.value)}/></label>}
function Empty({title,description}){return <div className="lab-empty"><Box/><h3>{title}</h3><p>{description}</p></div>}
function Metric({title,value,sub}){return <div className="lab-metric"><span>{title}</span><strong>{value}</strong>{sub&&<small>{sub}</small>}</div>}
function InlineNotice({children}){return <div className="lab-notice">{children}</div>}
function useWorkspace(kind,userId){
 const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function reload(){try{setLoading(true);setItems(await getEntries(kind,userId));setError('')}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{let alive=true;getEntries(kind,userId).then(r=>{if(alive)setItems(r)}).catch(e=>{if(alive)setError(e.message)}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[kind,userId]);
 async function add(row){const created=await putEntry(kind,userId,row);await reload();return created}
 async function del(id){await deleteEntry(kind,userId,id);await reload()}
 return {items,loading,error,add,del,reload};
}
function CostTool({userId}){
 const [fields,setFields]=useState(COST_DEFAULTS),[notice,setNotice]=useState('');
 const store=useWorkspace('calculations',userId);
 const calc=useMemo(()=>{try{return {value:calculatePrintCost(fields)}}catch(e){return {error:e.message}}},[fields]);
 const change=(k,v)=>setFields(f=>({...f,[k]:v}));
 return <><Heading eyebrow="PRINT ECONOMICS" title="Print cost calculator" description="A transparent unit-cost model adapted for a 3D printing business."><button className="btn secondary" onClick={()=>{setFields(COST_DEFAULTS);setNotice('')}}><RotateCcw size={16}/> Reset</button></Heading>
 <div className="lab-two"><Panel><h2>Cost assumptions</h2><div className="lab-fields">{COST_FIELDS.map(([k,label])=><NumberInput key={k} title={label} value={fields[k]} onChange={v=>change(k,v)}/>)}</div></Panel>
 <div className="lab-results"><Panel><h2>Results</h2>{calc.error?<InlineNotice>{calc.error}</InlineNotice>:<><div className="lab-stats"><Metric title="Unit production cost" value={money(calc.value.perUnit)}/><Metric title="Batch profit" value={money(calc.value.profit)}/><Metric title="Gross sales" value={money(calc.value.revenue)}/><Metric title="Profit margin" value={calc.value.margin.toFixed(1)+'%'}/></div>
 <div className="lab-breakdown">{[['Material',calc.value.material],['Wastage',calc.value.waste],['Power',calc.value.power],['Machine',calc.value.machine],['Labour',calc.value.labour]].map(([a,b])=><div key={a}><span>{a} / unit</span><strong>{money(b)}</strong></div>)}</div><p className="lab-muted">Estimated break-even unit selling price: <b>{money(calc.value.breakEvenPrice)}</b>. Figures exclude taxes unless included in your inputs.</p>
 <div className="lab-actions"><button className="btn" onClick={async()=>{try{await store.add({title:'Print cost · '+new Date().toLocaleDateString(),content:{fields,result:calc.value}});setNotice('Calculation saved.')}catch(e){setNotice(e.message)}}}><Save size={16}/> Save calculation</button><button className="btn secondary" onClick={()=>downloadCSV('print-cost.csv',['Metric','Value'],Object.entries(calc.value).filter(([,v])=>typeof v==='number'))}><Download size={16}/> Export CSV</button></div></>}</Panel>
 <Panel><h3>Saved calculations</h3>{store.error&&<InlineNotice>{store.error}</InlineNotice>}{store.loading?<p>Loading…</p>:store.items.length?store.items.map(x=><div className="lab-saved" key={x.id}><button onClick={()=>{setFields({...COST_DEFAULTS,...x.content?.fields});setNotice('Saved inputs restored.')}}>{x.title}</button><button aria-label="Delete calculation" onClick={()=>store.del(x.id)}><Trash2 size={16}/></button></div>):<p className="lab-muted">No saved calculations yet.</p>}{notice&&<InlineNotice>{notice}</InlineNotice>}</Panel></div></div></>
}
function MeshCanvas({mesh}){
 const ref=useRef(null),[angle,setAngle]=useState(.5),[tilt,setTilt]=useState(.3);
 useEffect(()=>{const c=ref.current;if(!c||!mesh)return;const ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#f4f7fd';ctx.fillRect(0,0,w,h);
  const maxDim=Math.max(1,...mesh.dimensions), scale=Math.min(w,h)*.57/maxDim,ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  const transform=v=>{const [x,y,z]=v.map((val,i)=>val-mesh.center[i]);const a=ca*x-sa*y,b=sa*x+ca*y;return [w/2+(a*scale),h/2-((b*st+z*ct)*scale),b*ct-z*st]};
  // Bound DOM painting for large models: draw a representative subset.
  const step=Math.max(1,Math.ceil(mesh.triangles.length/17000));const polygons=[];
  for(let i=0;i<mesh.triangles.length;i+=step){const tri=mesh.triangles[i].map(transform),depth=tri.reduce((n,v)=>n+v[2],0)/3;polygons.push({tri,depth})}
  polygons.sort((a,b)=>a.depth-b.depth);
  for(const {tri} of polygons){ctx.beginPath();ctx.moveTo(tri[0][0],tri[0][1]);ctx.lineTo(tri[1][0],tri[1][1]);ctx.lineTo(tri[2][0],tri[2][1]);ctx.closePath();ctx.fillStyle='rgba(37,88,232,.18)';ctx.fill();ctx.strokeStyle='rgba(30,74,149,.34)';ctx.lineWidth=.7;ctx.stroke();}
 },[mesh,angle,tilt]);
 const origin=useRef(null);
 return <div className="lab-viewport"><canvas ref={ref} width="860" height="520" role="img" aria-label="Interactive orthographic preview of uploaded 3D model" onPointerDown={e=>{origin.current={x:e.clientX,y:e.clientY,a:angle,t:tilt};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!origin.current)return;setAngle(origin.current.a+(e.clientX-origin.current.x)*.008);setTilt(Math.max(-1.4,Math.min(1.4,origin.current.t+(e.clientY-origin.current.y)*.008)))}} onPointerUp={()=>{origin.current=null}} onPointerCancel={()=>{origin.current=null}}/><div className="lab-viewhint">Drag to rotate · Approximate preview</div></div>;
}
function MeshTool({diagnostics=false}){
 const [mesh,setMesh]=useState(null),[name,setName]=useState(''),[error,setError]=useState(''),[working,setWorking]=useState(false);
 async function file(e){const f=e.target.files?.[0];if(!f)return;setWorking(true);setError('');try{const out=parseMesh(await f.arrayBuffer(),f.name);setMesh(out);setName(f.name)}catch(err){setError(err.message);setMesh(null)}finally{setWorking(false)}}
 return <><Heading eyebrow="3D PRINTING TOOLS" title={diagnostics?'STL diagnostics':'3D Studio'} description={diagnostics?'Inspect local STL/OBJ geometry before slicing.':'Open STL or OBJ models and inspect their dimensions in an interactive preview.'}/><Panel><label className="lab-upload"><Upload/><strong>{working?'Inspecting file…':'Choose an STL or OBJ file'}</strong><span>Processed locally in your browser; not uploaded to CourseFlow.</span><input type="file" accept=".stl,.obj" onChange={file}/></label>{error&&<InlineNotice>{error}</InlineNotice>}{mesh&&<><div className="lab-mesh-header"><div><h2>{name}</h2><p className="lab-muted">{mesh.format} · {mesh.count.toLocaleString()} triangles</p></div><span className="lab-pill">{mesh.degenerate?'Review recommended':'Mesh loaded'}</span></div><MeshCanvas mesh={mesh}/><div className="lab-stats lab-four">{mesh.dimensions.map((x,i)=><Metric key={i} title={['Width','Depth','Height'][i]} value={x.toFixed(2)+' units'}/>)}<Metric title="Degenerate faces" value={mesh.degenerate}/></div><InlineNotice>STL files do not encode physical units. Geometry inspection is preliminary, not a watertightness or printability certification. This tool does not modify your original model.</InlineNotice></>}</Panel></>
}
function Doctor(){const [query,setQuery]=useState(''),[active,setActive]=useState('warping');const selected=SYMPTOMS.find(s=>s.name.toLowerCase().replaceAll(' ','-')===active)||SYMPTOMS[0];return <><Heading eyebrow="TROUBLESHOOTING" title="Print Doctor" description="A practical reference for diagnosing common printing problems."/><div className="lab-two"><Panel><input placeholder="Search symptoms" aria-label="Search symptoms" value={query} onChange={e=>setQuery(e.target.value)}/><div className="lab-symptom-list">{SYMPTOMS.filter(x=>x.name.toLowerCase().includes(query.toLowerCase())).map(s=><button className={selected.name===s.name?'active':''} key={s.name} onClick={()=>setActive(s.name.toLowerCase().replaceAll(' ','-'))}>{s.name}<ArrowRight size={16}/></button>)}</div></Panel><Panel><div className="lab-eyebrow">DIAGNOSIS</div><h2>{selected.name}</h2><h3>Likely causes</h3><p>{selected.cause}</p><h3>Suggested checks</h3><p>{selected.fix}</p><InlineNotice>Always follow printer and filament manufacturer safety instructions, especially before servicing hot components.</InlineNotice></Panel></div></>}
function BusinessCalc(){const [x,setX]=useState({investment:150000,fixedMonthly:30000,price:800,variable:350,orders:120,months:12});
 const r=businessMetrics(x);return <><Heading eyebrow="BUSINESS PERFORMANCE" title="Business calculators" description="Estimate contribution, break-even units, monthly profit and payback."/><div className="lab-two"><Panel><div className="lab-fields">{[['investment','Initial investment (₹)'],['fixedMonthly','Monthly fixed cost (₹)'],['price','Average sale price (₹)'],['variable','Variable cost / unit (₹)'],['orders','Orders / month'],['months','Forecast months']].map(([k,t])=><NumberInput key={k} title={t} value={x[k]} onChange={v=>setX(y=>({...y,[k]:v}))}/>)}</div></Panel><Panel><h2>Forecast</h2><div className="lab-stats"><Metric title="Monthly sales" value={money(r.revenue)}/><Metric title="Monthly profit" value={money(r.profit)}/><Metric title="Break-even orders" value={r.breakEven??'Not feasible'}/><Metric title="Payback" value={r.payback==null?'Not profitable':r.payback.toFixed(1)+' months'}/><Metric title="ROI" value={r.roi==null?'—':r.roi.toFixed(1)+'%'}/><Metric title="Contribution per order" value={money(r.contribution)}/></div><InlineNotice>Illustrative forecast only. Verify taxes, financing, depreciation and demand before committing capital.</InlineNotice></Panel></div></>}
function Finder(){return <><Heading eyebrow="MODEL DISCOVERY" title="STL Finder" description="Explore model marketplaces and repositories without scraping restricted assets."/><div className="lab-grid">{LIBRARIES.map(([name,url])=><a className="lab-feature" target="_blank" rel="noopener noreferrer" href={url} key={name}><span className="lab-feature-icon"><ExternalLink/></span><strong>{name}</strong><span>Browse models and check the creator's commercial-use licence before selling prints.</span><ExternalLink size={16} className="lab-feature-arrow"/></a>)}</div><InlineNotice>External sites maintain their own download, attribution and licensing policies. CourseFlow does not verify permissions automatically.</InlineNotice></>}
function Utilities(){const [value,setValue]=useState(100),[from,setFrom]=useState('mm');const mm=Number(value)*(from==='inch'?25.4:from==='cm'?10:1);return <><Heading eyebrow="MAKER TOOLKIT" title="Utilities" description="Quick conversions and export-ready templates for your studio."/><div className="lab-two"><Panel><h2>Length converter</h2><div className="lab-fields"><NumberInput title="Value" value={value} onChange={setValue}/><label className="lab-input"><span>Input unit</span><select value={from} onChange={e=>setFrom(e.target.value)}><option value="mm">Millimetres</option><option value="cm">Centimetres</option><option value="inch">Inches</option></select></label></div><div className="lab-stats"><Metric title="Millimetres" value={mm.toFixed(2)}/><Metric title="Centimetres" value={(mm/10).toFixed(2)}/><Metric title="Inches" value={(mm/25.4).toFixed(3)}/></div></Panel><Panel><h2>Download templates</h2>{[['Product costing',['Product','Material','Units','Unit cost','Price'],[['Sample','PLA','1','100','250']]],['Order tracking',['Customer','Item','Amount','Status'],[['Sample','Model','250','New']]],['Print checklist',['Step','Complete'],MILESTONES.map(s=>[s,'No'])]].map(([name,columns,rows])=><button className="lab-download" key={name} onClick={()=>downloadCSV(name.toLowerCase().replaceAll(' ','-')+'.csv',columns,rows)}><Download size={17}/>{name} CSV</button>)}</Panel></div></>}
function ToolsView({userId,view,onSelect}){if(!view)return <><Heading eyebrow="3DPM TOOLKIT" title="3D Printing Studio" description="Production, diagnostics and pricing tools in your CourseFlow workspace."/><ItemGrid items={TOOLS} onSelect={onSelect}/></>;
 return <><button className="lab-back" onClick={()=>onSelect(null)}>← All tools</button>{view==='print-cost'?<CostTool userId={userId}/>:view==='studio'?<MeshTool/>:view==='stl-fixer'?<MeshTool diagnostics/>:view==='stl-finder'?<Finder/>:view==='print-doctor'?<Doctor/>:view==='calculators'?<BusinessCalc/>:<Utilities/>}</>}
function SimpleEntryForm({kind,placeholder,fields,userId,exportColumns}){
 const store=useWorkspace(kind,userId),[values,setValues]=useState(Object.fromEntries(fields.map(([k])=>[k,'']))),[notice,setNotice]=useState(''),[edit,setEdit]=useState(null);
 const change=(k,v)=>setValues(x=>({...x,[k]:v}));
 async function submit(e){e.preventDefault();try{await store.add({id:edit||undefined,title:String(values[fields[0][0]]||'Untitled'),content:values});setValues(Object.fromEntries(fields.map(([k])=>[k,''])));setEdit(null);setNotice('Saved to your workspace.')}catch(e){setNotice(e.message)}}
 return <Panel><h2>{placeholder}</h2><form className="lab-entry-form" onSubmit={submit}><div className="lab-fields">{fields.map(([k,title,type='text'])=><label className="lab-input" key={k}><span>{title}</span>{type==='textarea'?<textarea value={values[k]} onChange={e=>change(k,e.target.value)} maxLength={4000}/>:<input required={k===fields[0][0]} type={type} value={values[k]} onChange={e=>change(k,e.target.value)} maxLength={type==='number'?undefined:240}/>}</label>)}</div><div className="lab-actions"><button className="btn" type="submit"><Save size={16}/>{edit?'Update':'Save'}</button>{edit&&<button className="btn secondary" type="button" onClick={()=>{setEdit(null);setValues(Object.fromEntries(fields.map(([k])=>[k,''])))}}>Cancel</button>}{exportColumns&&<button type="button" className="btn secondary" onClick={()=>downloadCSV(kind+'.csv',fields.map(([,label])=>label),store.items.map(x=>fields.map(([k])=>x.content?.[k]||'')))}><Download size={16}/> Export CSV</button>}</div></form>
 {notice&&<InlineNotice>{notice}</InlineNotice>}{store.error&&<InlineNotice>{store.error}</InlineNotice>}<div className="lab-records">{store.loading?'Loading saved records…':store.items.length?store.items.map(x=><div key={x.id} className="lab-record"><div><strong>{x.title}</strong><span>{Object.entries(x.content||{}).filter(([k,v])=>k!==fields[0][0]&&v).slice(0,3).map(([,v])=>v).join(' · ')}</span></div><button aria-label={'Edit '+x.title} onClick={()=>{setEdit(x.id);setValues({...Object.fromEntries(fields.map(([k])=>[k,''])),...x.content})}}>Edit</button><button aria-label={'Delete '+x.title} onClick={()=>{if(confirm('Delete this record?'))store.del(x.id)}}><Trash2 size={16}/></button></div>):<Empty title="No entries yet" description="Create your first item to build your business workspace."/>}</div></Panel>;
}
function Checklist({userId}){
 const store=useWorkspace('checklist',userId),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const progress=MILESTONES.filter((_,i)=>store.items.some(e=>e.title===String(i)&&e.content?.done)).length;
 async function toggle(i){if(busy)return;setBusy(true);try{const existing=store.items.find(e=>e.title===String(i));await store.add({id:existing?.id,title:String(i),content:{done:!existing?.content?.done,label:MILESTONES[i]}})}catch(e){setNotice(e.message)}finally{setBusy(false)}}
 return <><Heading eyebrow="BUSINESS LAUNCHPAD" title="10-step launch checklist" description="Progress is saved to your private workspace."/ ><Panel><div className="lab-progress"><div><b>{progress} of {MILESTONES.length} steps</b><span>{Math.round(progress/MILESTONES.length*100)}% completed</span></div><div className="lab-track"><i style={{width:(progress/MILESTONES.length*100)+'%'}}/></div></div><div className="lab-checklist">{MILESTONES.map((name,i)=>{const checked=store.items.some(e=>e.title===String(i)&&e.content?.done);return <label key={i}><input type="checkbox" checked={checked} disabled={busy||store.loading} onChange={()=>toggle(i)}/><span>{String(i+1).padStart(2,'0')}</span><strong>{name}</strong></label>})}</div>{notice&&<InlineNotice>{notice}</InlineNotice>}{store.error&&<InlineNotice>{store.error}</InlineNotice>}</Panel></>
}
function LaunchView({userId,view,onSelect}){if(!view)return <><Heading eyebrow="BUSINESS LAUNCHPAD" title="Launch your next idea." description="Make your plan concrete—from your first printer to the first customer."/><ItemGrid items={LAUNCH} onSelect={onSelect}/></>;
 const def={
 setup:{heading:'Business setup',fields:[['name','Studio / business name'],['niche','Product niche'],['audience','Target customer'],['description','Business description','textarea']]},
 plan:{heading:'Business plan',fields:[['name','Plan title'],['investment','Initial investment (₹)','number'],['capacity','Expected orders / month','number'],['strategy','Growth strategy','textarea']]},
 products:{heading:'Product idea',fields:[['name','Product name'],['category','Category'],['material','Material'],['cost','Estimated unit cost (₹)','number'],['price','Planned selling price (₹)','number'],['status','Sample status']]},
 pricing:{heading:'Price model',fields:[['name','Product'],['cost','Unit production cost (₹)','number'],['price','Selling price (₹)','number'],['quantity','Monthly volume','number'],['notes','Notes','textarea']]},
 customers:{heading:'Customer / order',fields:[['name','Customer name'],['contact','Contact info'],['item','Product / interest'],['amount','Order amount (₹)','number'],['stage','Current stage'],['notes','Follow-up notes','textarea']]}
 };
 return <><button className="lab-back" onClick={()=>onSelect(null)}>← Business Launchpad</button>{view==='checklist'?<Checklist userId={userId}/>:<><Heading eyebrow="BUSINESS LAUNCHPAD" title={LAUNCH.find(x=>x.id===view)?.name||'Workspace'} description={LAUNCH.find(x=>x.id===view)?.description||''}/><SimpleEntryForm kind={view} userId={userId} placeholder={def[view]?.heading||'Entry'} fields={def[view]?.fields||def.setup.fields} exportColumns/></>}</>
}
export const TOOL_NAV=TOOLS.map(({id,name,icon})=>({id,name,icon}));
export const LAUNCH_NAV=LAUNCH.map(({id,name,icon})=>({id,name,icon}));
export default function Lab({userId,section='tools',publicMode=false}){
 const nav=useNavigate(),params=useParams();
 const available=section==='tools'?TOOLS:LAUNCH;
 const view=available.some(v=>v.id===params.tool)?params.tool:null;
 const root=section==='tools'?(publicMode?'/tools':'/app/tools'):'/app/launchpad';
 const select=id=>nav(id?`${root}/${id}`:root);
 return <div className="lab-root">
  <nav className="lab-tabs" aria-label={section==='tools'?'3D tools':'Business Launchpad'}>
    <Link className={!view?'active':''} to={root}>{section==='tools'?'Tools overview':'Launchpad overview'}</Link>
    {available.map(item=><Link className={view===item.id?'active':''} key={item.id} to={`${root}/${item.id}`}>{item.name}</Link>)}
  </nav>
  {section==='tools'?<ToolsView userId={userId} view={view} onSelect={select}/>:<LaunchView userId={userId} view={view} onSelect={select}/>}
 </div>;
}
export function LabOverview({userId}){
 const calculations=useWorkspace('calculations',userId);
 const milestones=useWorkspace('checklist',userId);
 const products=useWorkspace('products',userId);
 const finished=MILESTONES.filter((_,i)=>milestones.items.some(e=>e.title===String(i)&&e.content?.done)).length;
 const tally=[{name:'Saved calculations',value:calculations.loading?'…':calculations.items.length,caption:'Costing and capacity estimates',icon:Calculator,href:'/app/tools/print-cost'},
 {name:'Launch roadmap',value:milestones.loading?'…':`${finished} / ${MILESTONES.length}`,caption:'Business launch milestones',icon:ClipboardCheck,href:'/app/launchpad/checklist'},
 {name:'Product ideas',value:products.loading?'…':products.items.length,caption:'Products in your shortlist',icon:Package,href:'/app/launchpad/products'}];
 return <section className="cf-studio-overview" aria-label="Your 3D printing workspace">
 <div className="lab-overview"><div className="lab-overview-copy"><span className="lab-eyebrow">3D STUDIO · YOUR WORKSPACE</span><h2>From course lessons to real projects.</h2><p>Inspect 3D models, estimate production costs and build your business plan from one connected dashboard.</p><div className="lab-actions"><Link className="btn" to="/app/tools/studio">Open 3D Studio <ArrowRight size={16}/></Link><Link className="btn secondary" to="/app/launchpad">Business Launchpad <Rocket size={16}/></Link></div></div><div className="lab-overview-visual"><div><Printer size={32}/><span>3D PRINTING LAB</span></div><div className="lab-overview-stats"><span><strong>7</strong> Tools</span><span><strong>6</strong> Launchpad areas</span><span><strong>10</strong> Milestones</span></div></div></div>
 <div className="cf-studio-metrics">{tally.map(({name,value,caption,icon:Icon,href})=><Link to={href} className="cf-studio-metric" key={name}><span className="cf-studio-metric-icon"><Icon size={20}/></span><span className="cf-studio-metric-label">{name}</span><strong>{value}</strong><small>{caption}</small><ArrowRight className="cf-studio-metric-arrow" size={17}/></Link>)}</div>
 {(calculations.error||milestones.error||products.error)&&<p className="lab-muted">Workspace metrics require Supabase and the 3DPM workspace migration. Course progress above remains available.</p>}
 </section>;
}
