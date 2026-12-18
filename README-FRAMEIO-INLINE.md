# CourseFlow — Frame.io V4 Inline Player

## What works
The CourseFlow lesson page now renders its own `<video>` element. Frame.io comments and asset metadata are not part of this player, and no tab opens. Admin enters a Frame.io **V4 File ID (UUID)**, or a Frame.io file URL with UUID. The server resolves a temporary original `inline_url` from Frame.io V4 API only after course enrollment/prerequisite authorization.

## Critical limitation — no share-link embedding
`https://f.io/...` review/share links cannot be converted to an embeddable video. This release rejects them rather than showing a fake/broken player. To use this workflow, select the file within a Frame.io V4 workspace and copy its file ID, or paste a V4 file URL that includes the UUID. The Frame.io account must enable API access.

## Environment and deployment
Set Supabase function secrets `FRAMEIO_ACCOUNT_ID` (UUID), `FRAMEIO_ACCESS_TOKEN` (Adobe IMS OAuth bearer access token), plus existing Supabase keys. The token must be valid and refreshed/rotated according to Adobe's OAuth setup; a static expired token will break playback. Deploy `supabase/functions/frameio-link` after applying existing Frame.io SQL migration. The Edge Function uses `GET https://api.frame.io/v4/accounts/{account_id}/files/{file_id}?include=media_links.original` and returns only `media_links.original.inline_url`. Only Frame.io-processed `ready` files are accepted.

## Security disclosure
These media URLs are signed and temporary, but browser network tools can retrieve/copy them. Hiding HTML5 download and remote playback controls is not DRM or download prevention. Screenshots/screen-sharing/recording cannot be reliably blocked. The link can leak after authentication; do not claim Frame.io share permission controls govern this API-generated file rendition. Server-side OAuth token stays in Supabase secrets. User-specific video access is checked before each new URL issue.

## Testing
`npm test` runs local unit and static regression tests. Live API media playback requires Frame.io OAuth credentials, a processed video asset and actual Supabase deployment. Cross-device playback and CORS need live validation.
