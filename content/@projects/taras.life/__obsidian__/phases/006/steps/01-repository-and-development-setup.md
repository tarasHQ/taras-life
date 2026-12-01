---
publish: true
created: 2026-11-30T01:18:27.548Z
modified: 2026-11-30T01:19:00.958Z
published: 2026-11-30T01:19:00.958Z
status: implemented
state: condensed
---


[← PLAN](../_plan_006.md)

## Description

Establish the top-level repository and development setup for the Quartz 5.3.1 site, using the old site as a reference without replacing the upstream engine or its dependency foundation.

## Implementation Summary

- **Site configuration and privacy** — `quartz.config.yaml` extends the Quartz defaults with site identity, `analytics: null`, relative Markdown links, sitemap enabled and RSS disabled, private-path exclusions, and selected plugin settings. Generated OG images are temporarily disabled during development. `.gitignore` separately excludes private content paths and local directories. The user considers the content-input and publication-privacy setup complete; generated-output privacy still requires independent verification. Git ignore rules neither untrack existing files nor prevent publication.
- **Toolchain and formatting** — `.node-version` selects Node 24.22.1; `package.json` selects npm 12.2.1 and records the agreed engine ranges. `.npmrc` retains strict engine checks and legacy peer resolution. The 5.3.1 lockfile was updated rather than replaced with the old one. Quartz's formatting style remains; `.prettierignore` protects Markdown, planning documents, docs and selected generated files.
- **Commands and hooks** — Use `npx quartz build`; no `npm run build` script was added, and upstream `prebuild` remains. The build clears its output directory, so treat `public/` as disposable. Lefthook is installed through `prepare`; `lefthook.yml` runs checks, the filtered tests and the build before pushing. The restored README-review pre-commit hook is disabled. Commands are documented in `__obsidian__/docs/DEV_COMMANDS.md`.
- **Tests** — Local `npm test` skips named tests as a workaround for reported Windows symbolic-link permission failures. The filter applies on every platform, may also skip future matching tests, and does not fix actual local-plugin linking. Site CI runs the full, unfiltered suite with `npx tsx --test`.
- **CI and dependency updates** — `.github/workflows/site-ci.yaml` separately validates the site on Ubuntu without deploying, using the selected toolchain, clean installation, checks, full tests and a build. Its Node version check must be updated when `.node-version` changes. Upstream workflows remain in place; Dependabot is limited to weekly updates for Lefthook and Wrangler.
- **Cloudflare and editor** — `wrangler.jsonc` configures Workers static assets from `public/`, the `taras.life` custom-domain route, 404-page handling, and disabled Workers.dev and preview URLs. Wrangler is a development dependency. `.vscode/settings.json` contains selected editor preferences without restoring the old formatting settings, watch task or Obsidian helper. Restoring configuration did not deploy the site.
- **Documentation and boundaries** — `__obsidian__/docs/AGENTS.md` and `DEV_COMMANDS.md` were updated for the setup; the root README remains upstream's. Remark42 was discarded and is not part of the migration. Fonts, styling, theme, Explorer, sidebar, folding, detailed content compatibility, AVIF, caching and cutover remain later work.
