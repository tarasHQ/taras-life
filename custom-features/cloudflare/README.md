# custom-features/cloudflare/

## Why it exists?
- Keeps Cloudflare static-asset headers and their build integration outside Quartz core.

## Module Map
- `_headers` — response-header rules for the deployed static assets.
- `cloudflareHeaders.ts` — copies `_headers` to the output root.
- `cloudflareHeaders.test.mjs` — checks copying and missing-source handling.

## Additional Info

### Entry Point
- `quartz.ts` registers the emitter. A build copies `_headers` to `public/_headers`, or to the root of another selected output directory.

### Quirks & Nuances
- Editing `_headers` alone does not trigger a Quartz rebuild; run a fresh build to copy changes.
- Fonts have stable filenames and a one-week cache rule. Replacing a font without renaming it can leave visitors with the old file until the cache expires.
