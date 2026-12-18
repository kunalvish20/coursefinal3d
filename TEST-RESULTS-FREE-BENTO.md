# CourseFlow Free Bento Builder — test results (2026-12-18)

| Test or validation | Result | Evidence |
|---|---|---|
| Existing + new node regression suite | **62 passed / 0 failed** | Executed `npm test` after integration |
| Public /tools and /tools/:tool routing | Passed (source assertions) | `tests/free-bento.test.js` |
| Bento JSX integration/worker and exporter source presence | Passed (source assertions) | `tests/free-bento.test.js` |
| Guest storage path without identity | Passed (source assertions) | `tests/free-bento.test.js` |
| Existing auth, payment, Frame.io, and community static tests | Passed | Existing `tests/*.test.js` |
| Vite production build | **Blocked / unverified** | Installed node_modules did not contain Vite runtime; npm registry installation timed out |
| In-browser CAD generation, STL/3MF export | Not tested | Requires installed deps, browser + WebAssembly |
| Live Supabase RLS, checkout, Frame.io, SMTP, TurboDev | Not tested | Requires deployed services and provider credentials |
| Mobile visual and accessibility QA | Not tested | Requires live browser environment |

Tests are deterministic local source/unit checks, **not** a production-ready certificate. No external-provider test is reported as passed.
