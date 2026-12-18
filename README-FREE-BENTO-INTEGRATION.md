# CourseFlow + Free Bento Builder Integration

## Scope

This release extends the prior CourseFlow Frame.io + 3DPM + Community project. No replacement of Supabase authentication, Razorpay checkout, Frame.io playback, CRM, SMTP, TurboDev or desktop recording functionality was intended. The user chose Frame.io in prior turns; legacy Mux functions remain disabled, despite the later pasted specification mentioning Mux.

## New public pages

- `/tools` — 3D tools overview and featured Bento Builder.
- `/tools/bento-builder` — free parametric tray/compartment CAD workspace, adapted from the provided `3d-design-bento-main.zip`.
- `/tools/studio`, `/tools/print-cost`, `/tools/stl-fixer`, `/tools/stl-finder`, `/tools/print-doctor`, `/tools/calculators`, `/tools/utilities` — free existing 3DPM tools.
- `/app/tools/bento-builder` — redirect to public CAD tool.

**None of these public routes requires login or course enrollment.** Guest workspace calculations use browser-local storage. Account-specific cloud synchronization remains in the existing authenticated workspace.

## Bento implementation

- Bento source migrated into `src/bento/{components,features,geometry,stores}`. Next.js-specific dynamic import is replaced by React `lazy`.
- The CAD editor is rendered with React portal into a `ShadowRoot` to isolate its original styles from CourseFlow UI. The geometry worker and Manifold WebAssembly remain enabled.
- Original controls include parametric dimensions, compartment editing, orbit/zoom, STL and 3MF export, history and settings. Original model-generation engine is included, but browser-level QA is required.
- `public/wasm/manifold.wasm` must be deployed with the static site. Configure host MIME handling as needed.
- Additional dependencies are declared in `package.json`: Three.js, R3F, Drei, Zustand, Manifold and JSZip. This release has no lockfile: run `npm install` (not `npm ci`) and commit the generated lockfile after a successful install.

## Installation

```sh
npm install
npm test
npm run build
npm run dev
```

Configure `.env` using the existing `.env.example`. For paid course/video/CRM features apply the existing Supabase migrations and configure Edge Functions and provider secrets per earlier READMEs. Free CAD tools do not require those secrets.

## Known limitations / production gates

- **Build and live browser QA not verified in this environment**: installed dependencies were incomplete; package installation from npm registry timed out. `npm run build` could not run because `vite` was unavailable.
- Existing 3DPM **STL Fixer** is primarily geometry inspection, not a guaranteed fully automated repair engine. Existing STL/OBJ Studio remains separate from Bento's parametric tray CAD builder.
- The requested original 3DPM advanced 3MF-import / deep repair workflows remain partial. The Bento Builder itself offers STL/3MF **exports**.
- No actual Razorpay, Frame.io, SMTP, TurboDev, Supabase RLS or live community upload tests were run.
- Current community still follows the prior access rules: public preview (two posts), paid-course enrollment for full posting. This request focused on free 3D tools and Bento integration; expanding public posting would require a deliberate change to RLS and moderation policy.
- Ensure dependency compatibility in your deployment environment; this code was migrated from a React 19 / Next.js source into React 18 / Vite, using R3F 8 / Drei 9 versions declared in package.json.

## Data safety

Apply migrations through normal versioned deployment, back up Supabase before production changes. No destructive migrations were added in this release. Existing secrets must remain server-side.
