import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const app=fs.readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
const lab=fs.readFileSync(new URL('../src/features/lab/Lab.jsx',import.meta.url),'utf8');
const community=fs.readFileSync(new URL('../src/features/community/Community.jsx',import.meta.url),'utf8');
test('Tools and launchpad have deep-linkable nested routes',()=>{
 for(const route of ['tools/:tool','launchpad/:tool'])assert.ok(app.includes(`path="${route}"`));
 assert.match(lab,/useParams\(\)/);
 assert.match(lab,/publicMode\?'\/tools':'\/app\/tools'/);
});
test('All maker tools remain selectable from the student sidebar',()=>{
 for(const feature of ['TOOL_NAV.map','LAUNCH_NAV.map','/app/tools/','/app/launchpad/'])assert.ok(app.includes(feature),feature);
});
test('Course overview includes real enrolled course lesson and progress sources',()=>{
 assert.match(app,/list\('enrollments'/);
 assert.match(app,/list\('progress'/);
 assert.match(app,/d\.lessons\.filter\(l=>d\.courses/);
 assert.match(app,/Continue course/);
});
test('Community is public at /community and embedded for logged-in learner',()=>{
 assert.match(app,/path="\/community" element=\{<CommunityV2/);
 assert.match(app,/path="community" element=\{<CommunityV2/);
 assert.match(community,/embedded=false/);
 assert.match(community,/!embedded&&<header/);
});
test('Community upload remains image-only with size limit',()=>{
 assert.match(community,/image\/jpeg/);
 assert.match(community,/image\/png/);
 assert.match(community,/image\/webp/);
 assert.match(community,/MAX_BYTES=5\*1024\*1024/);
});
