import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('Windows Rollup native dependency replaced with WASM package', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.overrides?.rollup || '', /^npm:@rollup\/wasm-node@\^4\.0\.0$/);
  assert.equal(pkg.scripts['check:rollup'], 'node scripts/check-rollup.mjs');
});
test('Windows guide includes clean installation and no security disable step', () => {
  const md = fs.readFileSync(new URL('../WINDOWS-START-HERE.md', import.meta.url), 'utf8');
  assert.match(md, /npm install/);
  assert.match(md, /npm run dev/);
  assert.match(md, /do not disable security/i);
});
