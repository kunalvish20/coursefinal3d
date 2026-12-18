import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const target = pkg.overrides?.rollup;
if (!target?.startsWith('npm:@rollup/wasm-node@')) {
  console.error('FAIL: npm override for WASM Rollup is absent.'); process.exit(1);
}
console.log('Configured Rollup override:', target);
try {
  const location = require.resolve('rollup/package.json');
  const installed = JSON.parse(fs.readFileSync(location, 'utf8'));
  console.log('Installed package:', installed.name, installed.version);
  if (installed.name !== '@rollup/wasm-node') {
    console.error('FAIL: native Rollup is installed. Run the clean-install steps in WINDOWS-START-HERE.md');
    process.exit(1);
  }
  console.log('PASS: WASM Rollup installed; native Rollup should not be required.');
} catch (err) {
  console.error('Rollup is not installed yet. Run npm install first.', err.message);
  process.exit(1);
}
