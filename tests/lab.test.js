
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calculatePrintCost,businessMetrics,COST_DEFAULTS} from '../src/features/lab/calculators.js';
import {parseMesh} from '../src/features/lab/mesh.js';
test('3D print cost arithmetic produces sound positive unit cost',()=>{
 const x=calculatePrintCost(COST_DEFAULTS);
 assert.ok(x.perUnit>0);assert.ok(x.total>0);
 assert.equal(Math.round(x.total*100)/100,Math.round(x.perUnit*COST_DEFAULTS.quantity*100)/100);
});
test('print cost rejects negative price and zero quantity',()=>{
 assert.throws(()=>calculatePrintCost({...COST_DEFAULTS,sellingPrice:-10}));
 assert.throws(()=>calculatePrintCost({...COST_DEFAULTS,quantity:0}));
});
test('profit calculation reconciles fees and costs',()=>{
 const r=calculatePrintCost(COST_DEFAULTS);
 assert.ok(Math.abs(r.profit-(r.revenue-r.fees-r.shipping-r.total))<1e-8);
});
test('business forecast breakeven returns null if contribution negative',()=>{
 assert.equal(businessMetrics({investment:100,fixedMonthly:120,price:10,variable:12,orders:5}).breakEven,null);
});
test('business forecast break-even units rounds up',()=>{
 assert.equal(businessMetrics({investment:100,fixedMonthly:100,price:40,variable:15,orders:5}).breakEven,4);
});
test('ASCII STL parser recognizes a triangle and bounds',()=>{
 const t=new TextEncoder().encode('solid one\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 3 0 0\nvertex 0 4 0\nendloop\nendfacet\nendsolid one');
 const r=parseMesh(t.buffer,'model.stl');
 assert.equal(r.count,1);assert.deepEqual(r.dimensions,[3,4,0]);assert.equal(r.degenerate,0);
});
test('degenerate STL triangle detected',()=>{
 const t=new TextEncoder().encode('solid one\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 2 0 0\nendloop\nendfacet\nendsolid one');
 assert.equal(parseMesh(t.buffer,'model.stl').degenerate,1);
});
test('Binary STL parser recognizes a valid face',()=>{
 const b=new ArrayBuffer(134),v=new DataView(b);v.setUint32(80,1,true);
 for(const [i,val] of [0,0,0,1,0,0,0,1,0].entries())v.setFloat32(96+i*4,val,true);
 const r=parseMesh(b,'part.stl');assert.equal(r.format,'Binary STL');assert.equal(r.count,1);
});
test('Unsupported mesh types fail safely',()=>{
 assert.throws(()=>parseMesh(new ArrayBuffer(1),'data.exe'));
});
test('workspace schema enforces row ownership',()=>{
 const sql=fs.readFileSync(new URL('../supabase/migrations/202612180004_3dpm_lab.sql',import.meta.url),'utf8');
 assert.match(sql,/enable row level security/);
 assert.match(sql,/user_id=auth\.uid\(\)/);
 assert.match(sql,/with check\(user_id=auth\.uid\(\)\)/);
});
test('CourseFlow shell exposes integrated sections and original frameio player',()=>{
 const s=fs.readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(s,/3D Studio/);assert.match(s,/Business Launchpad/);
 assert.match(s,/path="tools"/);assert.match(s,/path="launchpad"/);
 assert.match(s,/InlineFramePlayer/);
});
