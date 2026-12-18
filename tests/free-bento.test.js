import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Free tools and bento builder are public routes before protected application',()=>{
 const src=read('src/main.jsx');const a=src.indexOf('path="/tools"'),b=src.indexOf('path="/app/*"');assert.ok(a>=0&&b>a);assert.match(src,/path="\/tools\/:tool" element=\{<FreeTools\/>\}/);
});
test('Bento CAD page uses isolated stylesheet and lazy original workspace',()=>{
 const s=read('src/bento/BentoPage.jsx');assert.match(s,/attachShadow/);assert.match(s,/TrayWorkspace/);assert.match(s,/createPortal/);
 assert.ok(existsSync(new URL('../public/wasm/manifold.wasm',import.meta.url)));
});
test('Guest 3D calculations use browser storage without Supabase identity',()=>{
 const src=read('src/features/lab/workspace.js');assert.match(src,/demo\|\|!userId/);assert.match(src,/localStorage/);
});
test('Bento geometry, STL and 3MF exporter source preserved',()=>{
 for(const p of ['src/bento/geometry/workers/geometry.worker.ts','src/bento/geometry/engine/tray-builder.ts','src/bento/geometry/exporters/stl-exporter.ts','src/bento/geometry/exporters/threemf-exporter.ts'])assert.ok(existsSync(new URL('../'+p,import.meta.url)),p);
});
test('Existing Frame.io provider unchanged and guest routes require no checkout',()=>{
 assert.match(read('src/main.jsx'),/frameio-link|Frame.io|frameio/i);assert.doesNotMatch(read('src/features/free/FreeTools.jsx'),/Protected|enrollment|create-order/);
});
