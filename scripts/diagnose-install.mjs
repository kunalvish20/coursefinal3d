import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const exists = p => fs.existsSync(new URL(`../${p}`, import.meta.url));
console.log(`Node ${process.version} (${process.platform}/${process.arch})`);
console.log(`package.json: ${exists('package.json') ? 'OK' : 'MISSING'}`);
console.log(`package-lock.json: ${exists('package-lock.json') ? 'OK' : 'not generated yet (run npm install; npm ci needs a lockfile)'}`);
console.log(`node_modules: ${exists('node_modules') ? 'present' : 'MISSING'}`);
for (const name of ['vite','rollup']) {
  try {
    const p = require.resolve(`${name}/package.json`);
    const pkg = JSON.parse(fs.readFileSync(p, 'utf8'));
    console.log(`${name}: ${pkg.name}@${pkg.version}`);
    if (name === 'rollup' && process.platform === 'win32' && pkg.name !== '@rollup/wasm-node')
      console.warn('WARNING: expected WASM Rollup. Check npm overrides and installation.');
  } catch { console.log(`${name}: NOT INSTALLED — run npm install first`); }
}
console.log('If Windows blocks a .node file, check Windows Security / CodeIntegrity logs. Do not disable security controls.');
