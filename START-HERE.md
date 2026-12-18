# CourseFlow — first run on Windows

1. Extract the ZIP to a **new simple path**, e.g. `D:\Projects\courseflow`. Do **not** reuse a folder with existing `node_modules`.
2. Open the **inner `courseflow` folder** in VS Code. The terminal must be in the directory containing `package.json`.
3. In **PowerShell**, run the following commands **one at a time**:

```powershell
npm install
npm run dev
```

`npm install` creates `package-lock.json` if absent. Do not use `npm ci` on a fresh copy without a lockfile. Do not run `npm run dev` if installation failed. On success Vite displays its local URL (commonly http://localhost:5173/).

## If Windows reports EPERM / ENOTEMPTY

Stop running dev servers; close editors and PowerShell sessions using the folder, reopen a new PowerShell at the project root, and run:

```powershell
.\REPAIR-WINDOWS.ps1
npm run dev
```

If PowerShell does not allow scripts, **do not** change execution policy system-wide. Instead run in the project directory:

```powershell
Remove-Item -LiteralPath .\node_modules -Recurse -Force
npm install
npm run dev
```

If removal fails, another process or endpoint security may be holding a file; reboot, then use the new extracted folder.

## If 'vite' is not recognized

Installation did not complete. Check for the FIRST `npm error` and rerun `npm install`. Run `npm run check:install` to inspect missing packages. Installing Vite globally is not the fix.

## If Rollup is blocked by Application Control

The project requests npm's official `@rollup/wasm-node` package through `overrides` to avoid the Rollup native Windows binary. This does **not** bypass a device policy that blocks other native modules, such as esbuild. Inspect Windows Security > Protection history and the CodeIntegrity Operational event log. Do not disable security settings or force-allow unknown binaries.

## Features & credentials

Startup should not require live Supabase credentials, but authenticated LMS/CRM, payments, email, video and provider integrations require the correct `.env.local`, configured Supabase project, migrations and provider secrets. Copy `.env.example` to `.env.local` and insert only browser-public VITE_ values; backend credentials belong in server-side secrets. No external integration has been verified live by this packaging change.

## Verification limitation

The archive was validated and source-level checks executed. In the packaging environment, npm could not access registry.npmjs.org (DNS EAI_AGAIN), so a successful `npm install`, `npm run dev`, or production build **cannot be guaranteed**. The host computer's Windows Application Control may also independently block native modules.
