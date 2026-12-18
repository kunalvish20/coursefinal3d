# Test results — Unified Landing + CourseFlow

Executed locally in the current container.

| Check | Result | Evidence |
|---|---|---|
| `npm test` | **PASS: 70/70** | 62 preexisting regression tests + 8 marketing integration/source checks |
| Marketing TS/TSX transpile syntax | PASS | Global TypeScript transpileModule |
| Main React JSX syntax | PASS | Global TypeScript transpileModule |
| Public images paths | PASS | Referenced `/images` assets present |
| Source relative import path checks | PASS | All marketing relative imports resolve |
| Backend/public UI separation source checks | PASS | Route and CSS assertions |
| `npm install --offline` | **BLOCKED** | npm ENOTCACHED for `@react-three/drei` |
| `npm run build` | NOT VERIFIED | Dependencies unavailable (offline) |
| Real Razorpay sandbox payment | NOT RUN | Credentials required |
| Supabase migrations/RLS live | NOT RUN | Database access required |
| Frame.io V4 inline playback | NOT RUN | Account credentials required |
| Live SMTP/TurboDev send | NOT RUN | Credentials and provider API contract required |
| Browser screenshot pixel parity, mobile QA | NOT RUN | Browser dependencies not available |

These automated checks are largely unit/source tests, **not end-to-end user flows**.
Any claim of fully deployed production readiness requires the pending checks.
