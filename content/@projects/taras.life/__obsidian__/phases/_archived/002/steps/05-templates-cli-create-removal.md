---
publish: true
created: 2026-11-06T08:25:32.786Z
modified: 2026-11-03T22:22:34.869Z
published: 2026-11-03T22:22:34.869Z
status: implemented
state: condensed
---

[← PLAN](../_plan_002.md)

## Description
%%What this step is about%%
Removes Quartz scaffolding machinery: the 4 CLI template yamls and the entire `create` CLI path (\[C13] lean: full removal — repo is the site, not a distribution). **Scope expanded mid-step (user decision):** all remaining git/upstream CLI machinery dies too — `upgrade`/`update`, `sync`, `restore` commands with their handlers, orphaned helpers and constants — leaving the CLI with `build` (+ `plugin *`, `tui`). Tier-3 items (deprecated plugin aliases, external plugin-install subsystem) were considered and **explicitly dropped by the user — do not resurrect, do not park**.

## Files affected (final state)
- `quartz/cli/templates/` — deleted entirely (`git rm -r`, confirmed absent on disk).
- `quartz/cli/handlers.js` — lost `handleCreate`/`handleUpgrade`/`handleSync`/`handleRestore`, `resolveContentPath()`, and all create/git-only imports (`intro`/`select`/`text`/`outro`, `rm`, `CreateArgv`, `escapePath`, async `symlinkOrCopy`, `exitIfCancel`, `handlePluginResolve`, `gitPull`/`stashContentFolder`/`popContentFolder`, git constants, `LOCKFILE_PATH`, `execSync`/`spawnSync`).
- `quartz/bootstrap-cli.mjs` — yargs registration home; `create`, `upgrade`/`update`, `sync`, `restore` registrations + handler imports removed.
- `quartz/cli/args.js` — `CreateArgv` and `SyncArgv` deleted; `CommonArgv`/`BuildArgv` intact.
- `quartz/cli/plugin-data.js` — create-flow exports removed; lockfile/source/manifest family stays load-bearing for `plugin-git-handlers.js` (Tier-3 drop does not touch it).
- `quartz/cli/helpers.js` — reduced to `symlinkOrCopySync` alone (+ Windows-fallback doc); it is load-bearing for local plugin linking in `plugin-git-handlers.js`.
- `quartz/cli/constants.js` — reduced to `version`, `fp`, `cacheFile` (build-consumed); lost `UPSTREAM_NAME`, `QUARTZ_SOURCE_REPO`, `QUARTZ_SOURCE_BRANCH`, `ORIGIN_NAME`, `contentCacheFolder`, `cacheDir`, `cwd`, and the `path` import.
- `quartz/cli/helpers.test.js` — async `symlinkOrCopy` suite removed earlier; `symlinkOrCopySync` suite kept intact.
- `quartz/cli/plugin-git-handlers.js` — dead one-line wrappers `handlePluginRestore`, `handlePluginCheck`, `handlePluginUpdate` deleted; unused `LOCKFILE_PATH` import removed.

## Tasks
- 05.1 — Scope verification (first pass): `create` registration located in `bootstrap-cli.mjs` (unique consumer of `handleCreate`); `plugin-data.js` exports classified into create-flow vs load-bearing (lockfile family consumed via `plugin-git-handlers.js`); no `quartz.config.default.yaml`/`quartz.plugins.default.json` exist on disk (dormant fallback paths kept for build-loader parity); zero `quartz create` invocations in scripts/CI/hooks/package.json. User-approved deviations: full `CreateArgv` deletion; deletion of `escapePath`/`exitIfCancel`/async `symlinkOrCopy` with `symlinkOrCopySync` kept; dead exports (`configExists`, `updateGlobalConfig`, `PLUGINS_JSON_PATH`, `DEFAULT_PLUGINS_JSON_PATH`) removed.
- 05.2 — `TEMPLATES_DIR` and template plumbing removed from `plugin-data.js`; `quartz/cli/templates/` physically deleted via `git rm -r` (confirmed absent on disk in 05.10).
- 05.3 — `handleCreate()` and the `create` registration removed from `bootstrap-cli.mjs`; import sweep done in `handlers.js` (create-only imports dropped; only `LOCKFILE_PATH` remained from `plugin-data.js` at this point).
- 05.4 — `plugin-data.js` lost `createConfigFromTemplate`, `createConfigFromDefault` (+ private `readDefaultPluginsJson`/`resolveDefaultConfigPath`), `updateGlobalConfig`, `configExists`, `PLUGINS_JSON_PATH`/`DEFAULT_PLUGINS_JSON_PATH`; load-bearing surface untouched; no dangling imports.
- 05.5 — Orphaned default-config files: none exist; fallback paths kept (build-loader parity) and recorded.
- 05.6 — First-pass residue grep clean for all create-related identifiers (`handleCreate`, `CreateArgv`, `createConfigFrom*`, `updateGlobalConfig`, `configExists`, `TEMPLATES_DIR`, `escapePath`, `exitIfCancel`, `symlinkOrCopy`, `"create"` command string). Gate ran green later (covered by 05.10).
- 05.7 — Tier 1 (executed together with Tier 2, shared import graph in `handlers.js`): `upgrade`/`update`/`restore`/`sync` registrations, `handleUpgrade`/`handleRestore`/`handleSync` bodies, `resolveContentPath()` cut; imports swept (incl. `execSync`/`spawnSync` — build-only consumers remain); `UPSTREAM_NAME` + `QUARTZ_SOURCE_REPO` deleted from `constants.js`. Resolved contradiction (user "1/2 - cleanup"): `handlePluginRestore`/`handlePluginCheck` were NOT hidden-alias targets (aliases call `handlePluginInstallUnified` directly) — their only callers were inside `handleUpgrade()`; both dead one-line wrappers deleted from `plugin-git-handlers.js` (zero repo-wide callers remain, no exclusive imports/helpers).
- 05.8 — Tier 2: `SyncArgv` deleted from `args.js`; `CommonArgv`/`BuildArgv` intact.
- 05.9 — Tier 2 sweep: `helpers.js` reduced to `symlinkOrCopySync` alone; `constants.js` additionally lost `QUARTZ_SOURCE_BRANCH`, `ORIGIN_NAME`, `contentCacheFolder`, `cacheDir` (only consumer was `contentCacheFolder`) and `cwd` (only consumer was `resolveContentPath()` — user-approved after repo-wide re-grep) plus the `path` import. `@clack/prompts` had zero source consumers repo-wide — note-only at this point (dep removal is a deliberate-audit decision).
- 05.10 — Final residue grep clean for all 16 identifiers over `quartz/`; CLI help surface confirmed = `build`/`tui`/`plugin *` (+ 4 hidden deprecated plugin aliases, kept); broken-import sanity passed; `helpers.test.js` untouched; templates dir confirmed absent; vendored `docs/` references to dead commands noted as out of scope (step 06 owns docs). **Gate `npm run check && npm run build` GREEN (covers first pass + tiers + code-review fixes).** Dependency audit (user-triggered, post-gate): removed `@clack/prompts`, `github-slugger`, `unist-util-visit` (regular deps of their consumer plugins — own copies). **Runtime-failure lesson:** removing `@napi-rs/simple-git` broke `npm run build` — `created-modified-date` imports it from its dist despite declaring it only as an _optional peer_ ("optional" = install-time, not usage-time; optional peer relies on the HOST's copy), so it was reinstalled. Zero-source-import greps CANNOT clear optional-peer deps; `sharp` (optional peer of og-image + favicon) is the same class → KEPT. `isomorphic-git` stays (`gitLoader.ts`), `wrangler` stays (wrangler.jsonc schema).
- 05.R — Code review (D2, user-locked: #1 yes / #2 ignore / #3 ignore / #4 cleanup / #5 defer / #6 check / #7 yes): dead `handlePluginUpdate` wrapper deleted (zero callers even pre-step — hidden `plugin update` alias calls `handlePluginInstallUnified` directly); ghost `quartz.config.default.yaml` watch entry removed from the build watch glob; audit of all 14 `plugin-data.js` exports confirmed all consumer-verified except `LOCKFILE_PATH` — its unused import removed from `plugin-git-handlers.js` and the export dropped (stays a private const feeding `readLockfile`/`writeLockfile`); `// Hidden deprecated aliases` comment placement verified correct (non-issue). Deferred #5 (`@clack/prompts`) was subsequently resolved by the 05.10 dependency audit (removed); #2 (file folding) and #3 (`version` cwd-fragility polish) ignored.
