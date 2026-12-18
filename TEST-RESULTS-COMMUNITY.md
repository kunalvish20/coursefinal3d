# Executed test results — CourseFlow community edition

| Suite | Test cases | Pass | Fail |
| --- | ---: | ---: | ---: |
| Existing CourseFlow unit/static suites | 45 | 45 | 0 |
| New community routing/RLS/image-source tests | 7 | 7 | 0 |
| **Total local automated cases** | **52** | **52** | **0** |

JSX parsed using installed TypeScript compiler: both modified JSX files had zero syntax diagnostics.

Environment blocks:
- Production `vite build`: not verified (Vite executable not available in this environment)
- Supabase migration execution: not available without connected project
- Real guest/member RLS, screenshot tests, file upload to Supabase: not executed
- Payments and private Frame.io playback: not executed against live provider credentials

No unexecuted cases are reported as passed.
