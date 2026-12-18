# CourseFlow — Windows startup (Rollup WebAssembly edition)

This release changes the `rollup` dependency resolution to the official `@rollup/wasm-node` distribution through npm `overrides`. This avoids the blocked native `rollup.win32-x64-msvc.node` module reported on your PC. It does **not** disable Windows security, and it cannot override an organization's application-control policies.

## Clean installation (PowerShell)

Open the extracted `courseflow` folder in VS Code. Run **one command at a time**:

```powershell
# Remove old native Rollup dependencies from the previous project
if (Test-Path .\node_modules) { Remove-Item -Recurse -Force .\node_modules }
if (Test-Path .\package-lock.json) { Remove-Item -Force .\package-lock.json }
npm install --no-audit --no-fund
npm ls rollup
npm run dev
```

`npm ls rollup` should identify `@rollup/wasm-node` as the package occupying the `rollup` dependency. The native Windows package should no longer be loaded by Rollup. If `npm ls rollup` reports an invalid dependency or install fails, send the full output.

If your PowerShell shows a `>>` continuation prompt, press Ctrl+C, then run the commands individually.

## Additional diagnostics

If the same `rollup.win32-x64-msvc.node` error appears after a clean install, the previous `node_modules` or `package-lock.json` may still be in use. Confirm you are in **this release's folder**, not your older copied version. Run `npm ls rollup` and share the result.

If a *different* native module (such as esbuild or a graphics library) is blocked, that's a separate Windows App Control issue; do not disable security settings to work around it. Contact your system administrator if this is a managed device.

## Project integration

This release changes package dependency resolution only. The existing landing (yellow), LMS/CRM (blue/white), Frame.io playback, Razorpay, Supabase, community and tools code has not been rewritten.

Create `.env.local` from `.env.example` and set the real public Supabase configuration to use authenticated features; server-side keys belong in Supabase Edge secrets.

The live payment, Frame.io, CRM and production browser workflows require their own deployment/provider verification.

## Known verification limitation

The file archive and dependency configuration were checked locally. The network-constrained test environment could not finish downloading dependencies, so `npm install`, `npm run dev` and `npm run build` are **not marked as passed** for this release.
