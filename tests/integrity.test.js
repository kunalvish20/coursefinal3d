import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join,dirname,extname} from 'node:path';
const root=new URL('../',import.meta.url).pathname;
const read=p=>readFileSync(join(root,p),'utf8');
const walk=d=>readdirSync(join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]);
test('production source has no legacy secure-media edge function',()=>{
  assert.equal(existsSync(join(root,'supabase/functions/secure-media/index.ts')),false);
  const source=[...walk('src'),...walk('supabase/functions')].filter(f=>/\.(js|jsx|ts)$/.test(f)).map(read).join('\n');
  assert.doesNotMatch(source,/VdoCipher|vdocipher|functions\.invoke\(['"]secure-media/);
});
test('all relative project imports resolve to an included source file',()=>{
  for(const f of [...walk('src'),...walk('supabase/functions'),...walk('desktop'),...walk('tests')].filter(f=>/\.(js|jsx|mjs|ts)$/.test(f))){
    for(const [,specifier] of read(f).matchAll(/\b(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)){
      const base=join(root,dirname(f),specifier.split('?')[0]);
      assert.ok([base,base+'.js',base+'.jsx',base+'.mjs',base+'.ts',base+'.tsx',base+'.css',join(base,'index.js'),join(base,'index.ts')].some(existsSync),`${f} has unresolved import ${specifier}`);
    }
  }
});
test('guest-first commerce verifies captured payment and requires verified email for order claims',()=>{
  assert.match(read('supabase/functions/_shared/common.ts'),/p\.status!=='captured'/);
  assert.match(read('supabase/functions/verify-payment/index.ts'),/razorpay_signature/);
  assert.match(read('supabase/migrations/202612180002_core_hardening.sql'),/email_confirmed_at is not null/);
  assert.match(read('supabase/functions/create-order/index.ts'),/select\('id,price,published,title'\)/);
});
test('Frame.io access is server checked and old Mux disabled',()=>{
 const endpoint=read('supabase/functions/frameio-link/index.ts');
 assert.match(endpoint,/frameio_user_can_open/);
 assert.match(endpoint,/frameio_register_open/);
 assert.match(read('supabase/functions/mux-media/index.ts'),/410/);
});
test('Razorpay webhook still verifies signatures',()=>{
 assert.match(read('supabase/functions/payment-webhook/index.ts'),/x-razorpay-signature/);
});
test('no .env.local or API tokens shipped in project source',()=>{
  assert.equal(existsSync(join(root,'.env.local')),false);
  const cfg=read('.env.example');
  assert.doesNotMatch(cfg,/^\s*RAZORPAY_KEY_SECRET=\S/m);
  assert.doesNotMatch(cfg,/^\s*SUPABASE_SERVICE_ROLE_KEY=\S/m);
  assert.match(cfg,/TURBODEV_PAYLOAD_CONFIRMED=false/);
});
