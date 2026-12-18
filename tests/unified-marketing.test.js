import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
const main=read('src/main.jsx');
const landing=read('src/features/marketing/CourseLandingPage.tsx');
const css=read('src/features/marketing/workshop.css');
test('Landing "/" uses original yellow marketing component, not dashboard',()=>{
 assert.match(main,/<Route path="\/" element=\{<CourseLandingPage\/>\}/);
 assert.match(main,/<Route path="\/academy" element=\{<Home\/>\}/);
 assert.match(landing,/6 Hours of Modules/);
 assert.match(landing,/Millionaire/);
});
test('Marketing palette is scoped and dashboard blue remains untouched',()=>{
 assert.match(css,/\.sw5\{[^}]*--blue:#C9932F/);
 assert.match(read('src/style.css'),/--blue:#2458e8/);
});
test('Marketing CTA resolves configured course id or published matching course',()=>{
 assert.match(landing,/VITE_LANDING_COURSE_ID/);
 assert.match(landing,/published: true/);
 assert.match(landing,/navigate\(selected \? `\/course\/\$\{encodeURIComponent\(selected.id\)\}` : '\/courses'\)/);
});
test('Guest checkout returns verified result prior to thank-you and sign-in',()=>{
 assert.match(main,/if\(!verified\?\.paid\)throw Error/);
 assert.match(main,/nav\('\/checkout\/success'/);
 assert.match(main,/<Route path="\/checkout\/success"/);
 assert.match(main,/claim-purchases/);
});
test('Legal and contact routes are wired instead of dead links',()=>{
 for(const r of ['/privacy-policy','/terms-and-conditions','/refund-policy','/contact'])
  assert.ok(main.includes(`<Route path="${r}"`),r);
});
test('Marketing uses original course images, not placeholder stock',()=>{
 for(const a of ['hero-course.webp','learning-print.webp','device-products-bb4ace55.webp'])
  assert.ok(existsSync(path.join(root,'public/images',a)),a);
});
test('Public maker tools and original protected course app remain',()=>{
 assert.match(main,/<Route path="\/tools" element=\{<FreeTools\/>\}/);
 assert.match(main,/<Route path="\/app\/\*" element=\{<Protected><Shell\/><\/Protected>\}/);
 assert.match(main,/<Route path="\/admin\/\*" element=\{<Protected><AdminShell\/><\/Protected>\}/);
});
test('No fake purchased-course notifications transferred to landing',()=>{
 assert.doesNotMatch(landing,/RecentPurchaseToast/);
 assert.doesNotMatch(landing,/DeftformEmbed/);
});
