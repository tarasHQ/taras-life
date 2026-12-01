---
publish: true
created: 2026-11-29T22:16:21.900Z
modified: 2026-12-01T02:13:20.556Z
published: 2026-12-01T02:13:20.556Z
---
# Phase 006 — Top-Level Migration Inventory

## Purpose and scope

This document inventories repository-level setup and developer workflows to discuss while migrating the site to Quartz 5.3.1. It compares the current new Quartz checkout, into which `__obsidian__/` was moved, with the previous site directory at `C:/Users/Taras/Dev/typescript/taras-life-old`.

The goal is to identify what to preserve, reconsider, investigate, or leave upstream—not to copy the old repository wholesale. **Quartz site configuration and layout are excluded from this inventory.** Styles, theme, local features, and detailed content behavior are covered by the broader migration inventory and should be explored separately.

The companion inventory is `__obsidian__/artifacts/quartz-5-3-1-migration-inventory.md`. Remark42 and its migration remain outside that document's scope; references below describe old workflow differences, not a decision to migrate it.

### Evidence and limitations

This is a targeted source comparison, not a complete Git diff or a full repository audit. No shell commands, Git status/history checks, installations, tests, builds, browser checks, Cloudflare dashboard checks, or deployment checks were run. File-absence statements refer to the inspected root listings and targeted searches, not an exhaustive search of every possible location.

The new checkout's moved `__obsidian__/` documents often describe the old site. They are valuable historical context but are not, by themselves, evidence that the new checkout implements the same behavior.

## Immediate findings

1. **CI is not configured to run its actual checks in the site's repository.** The new upstream CI job is restricted to `jackyzha0/quartz` and mainly targets the upstream `v5` branch. Adapt it before relying on it for the site.
2. **The new `.gitignore` lacks the old explicit private-content exclusions.** This affects accidental inclusion in Git. Publication safety also requires separate build-output checks; Git ignore rules do not control site output.
3. **The new `package.json` has no `build` script**, although it defines `prebuild`. The previous Cloudflare setup expects `npm run build`. Choose a suitable build command and understand the new plugin-install step before reconnecting deployment.
4. **The Git relationship between the new clone and the old site is not verified.** The broader inventory intended to retain site history and establish an upstream relationship; the actual ancestry, remotes, branches, and working-tree state remain unknown.
5. **Formatting policy needs a decision before running a project-wide formatter.** The upstream and old site use different formatting, and the new Prettier ignore file does not explicitly exclude `__obsidian__/`.

## 1. Git history, repository identity, and safety

### Current evidence

- The old site exists separately at `C:/Users/Taras/Dev/typescript/taras-life-old`.
- The new project is a fresh Quartz 5.3.1 clone with `__obsidian__/` moved into it, according to the project owner.
- The broader migration inventory proposed retaining the site's history while introducing a genuine upstream relationship. A copied directory or clean clone alone does not establish that relationship.
- Upstream automation assumes `jackyzha0/quartz` and `v5`; old site CI targeted `main`.
- The old directory contains generated or local-looking material such as `public/`, `node_modules/`, caches, and `tsconfig.tsbuildinfo`. Their presence does not establish whether a particular file is tracked or modified.

### Decisions and checks

- Inspect both repositories' status, remotes, branches, history, and ancestry before deciding how to combine the site and upstream baseline.
- Decide which repository and branch will be the site's source of truth, and how the upstream remote and releases will be used.
- Preserve uncommitted work and establish a recoverable backup/rollback strategy.
- Before transferring or syncing content, agree on private paths and the direction of Obsidian synchronization.
- Do not copy generated output, caches, dependencies, or `.git` wholesale merely because they exist in the old directory.

**Recommendation:** discuss this first: the choice affects subsequent implementation and the ability to retain history.

## 2. Git ignore rules, line endings, and privacy

### `.gitignore`

The new checkout uses upstream defaults. The old site's `.gitignore` additionally excludes:

- `tmp/`
- `.axon/`
- `/content/_private`
- `/content/@projects/0vibes`

The old file omits the upstream `.gitignore` entry that ignores `.gitignore` itself; the new file contains that entry. The old file comments that its private-content exclusions are a workaround for the syncer and should align with site configuration; deciding configuration itself is outside this inventory.

Investigate whether those paths and any other local-tool or private paths remain relevant. Decide whether to remove the self-ignore entry again. A Git ignore rule does not stop tracking changes to a file that is already tracked, and adding an ignore rule does not remove existing tracked files.

**Separate safety checks:**

1. Check what Git tracks or might accidentally add.
2. Independently check what the site build emits and deploys, including private assets. `.gitignore` is not a site-publication policy.

### `.gitattributes`

Both inspected files use `* text=auto eol=lf`. No meaningful difference was identified. Retain or reconsider in conjunction with editor and formatter settings rather than changing it without a reason.

## 3. VS Code setup

The old site has `.vscode/` configuration; no equivalent was found in the new root's targeted search.

| Item                                   | Old behavior                                                                                                                                             | Discussion                                                                                                                  |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `.vscode/tasks.json`                   | Starts `tsc --noEmit --watch --preserveWatchOutput` in the background when the folder opens.                                                             | Restore, revise, or start manually. Consider the cost and usefulness of automatic checking on the larger upstream codebase. |
| `.vscode/settings.json`                | Sets tabs, LF, workspace TypeScript, relative import suggestions, Prettier on save, exclusions, Markdown wrapping, and an Obsidian external-app mapping. | Review settings individually; coordinate indentation and format-on-save with the new formatter policy.                      |
| `.vscode/scripts/open-in-obsidian.cmd` | Windows helper opens selected `__obsidian__/` files via an Obsidian URI.                                                                                 | Confirm usefulness and whether its assumptions still hold in the new checkout.                                              |
| `.vscode/scripts/open-in-obsidian.cjs` | Separate helper marked deprecated in its own header.                                                                                                     | Do not migrate automatically without a current use.                                                                         |

## 4. Formatting and TypeScript

### Formatting

| Setting                 | New Quartz checkout                       | Old site                                                                                                          |
| ----------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Indentation             | Two spaces                                | Tabs; tab width four                                                                                              |
| Print width             | 100                                       | 120                                                                                                               |
| Other selected settings | No semicolons                             | LF and `bracketSameLine` configured                                                                               |
| Ignore coverage         | `public`, `node_modules`, `.quartz-cache` | Additional generated/build files, Markdown and MDX, `__obsidian__/`, `docs/`, and selected plugin fixtures/output |
| Editor alignment        | No old `.vscode/` settings found          | Editor settings reflected the older preferences                                                                   |

Applying the old style to the upstream engine wholesale could generate extensive formatting-only changes and make future upstream merges harder to review. Conversely, the new project-wide formatting commands may touch content or planning files the old project intentionally excluded.

**Investigate and decide:**

- Which files should formatting and format checks cover?
- Should upstream files retain upstream formatting while local site files follow a separate convention? If so, determine a maintainable mechanism rather than assuming it is trivial.
- Which Markdown, documentation, generated files, and planning artifacts should be protected?
- Should VS Code format-on-save apply everywhere or only to selected file types/paths?
- Inspect exact Prettier behavior before running `npm run format`; `__obsidian__/` is not explicitly excluded by the inspected new `.prettierignore`.

### TypeScript

The root `tsconfig.json` files were reported to have the same substantive compiler options and include/exclude patterns. The old Remark42 plugin had an additional TypeScript configuration; that does not by itself justify bringing it back.

A reasonable starting point is to keep the upstream root configuration and add checks for local features when their packaging and code exist.

## 5. Node, npm, and installation policy

| Item            | New checkout                                  | Old site               |
| --------------- | --------------------------------------------- | ---------------------- | --- | -------- | --- | --------- |
| `.node-version` | `v22.22.0`                                    | `v24.22.1`             |
| Node engines    | `>=22.22`                                     | `^22.22.2              |     | ^24.15.0 |     | >=26.0.0` |
| npm engines     | `>=10.9.2`                                    | `>=12.2.1 <13`         |
| Selected npm    | No `packageManager` field observed            | `npm@12.2.1`           |
| `.npmrc`        | `engine-strict=true`, `legacy-peer-deps=true` | Same settings observed |

Choose an explicit policy for local development, CI, lockfile updates, and Cloudflare builds. The old versions and restrictions are candidates, not proven requirements for the new dependency tree. Check the selected versions against the actual 5.3.1 dependencies and deployment environment.

The old manifest also has `allowScripts` entries for specific dependency versions. If using npm 12 and retaining such a policy, review the actual new installed dependency tree and its needs rather than copying version-specific approvals blindly.

## 6. `package.json`, scripts, dependencies, and lockfiles

### Scripts

| Purpose                | New checkout                                            | Old site                                                                    | What to consider                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Build                  | No `build` script; `prebuild` runs plugin installation. | `build` verifies plugin freshness and Obsidian embeds, then invokes Quartz. | Define a site build command; understand npm lifecycle scripts and Quartz's plugin-install behavior. Old Remark42-specific checks are not automatically applicable. |
| Check                  | `tsc --noEmit` followed by Prettier check.              | Separate type/format checks plus plugin freshness in combined `check`.      | Choose useful individual commands and a combined gate appropriate to actual local features.                                                                        |
| Test                   | `tsx --test`.                                           | `tsx --test`.                                                               | Retain a clear test entry point; migrate relevant tests with the features they test.                                                                               |
| Format                 | Prettier writes across the project.                     | Same general command, with broader exclusions.                              | Decide formatting boundaries first.                                                                                                                                |
| Plugin installation    | `install-plugins` and `prebuild`.                       | Different site-specific handling.                                           | Prove clean local, CI, and Cloudflare builds can load all required plugins and resources.                                                                          |
| Plugin build/freshness | No equivalent to old Remark42 workspace scripts found.  | Builds and verifies committed Remark42 output.                              | Do not restore blindly. Decide a packaging and freshness policy for future local features when needed.                                                             |
| Comment audit          | No old audit.                                           | Remark42-specific audit.                                                    | Outside migration scope unless comments are separately reintroduced.                                                                                               |
| Docs/profiling         | Upstream docs and profile commands.                     | Profile command present; no equivalent docs script in inspected manifest.   | Keep or revise intentionally; not necessarily urgent for site parity.                                                                                              |
| Changesets/versioning  | Upstream release scripts.                               | Not in old site workflow.                                                   | Decide whether upstream release machinery serves this site.                                                                                                        |

The new package also provides a `quartz` command and CLI entry point. The broader migration direction is to retain upstream CLI capabilities rather than repeat historical removals.

### Dependencies and metadata

- Start with the 5.3.1 manifest and dependency foundation; do not substitute the old manifest or lockfile wholesale.
- The old site used `lefthook` and `wrangler` as development dependencies. Decide separately whether and why to restore them.
- Dependency versions differ in both directions; some differences reflect architectural changes. Neither old nor new versions should automatically win.
- The new manifest still identifies Quartz's author, homepage, and repository. Decide what metadata should identify the site and what should retain upstream attribution; preserve the license and required attribution.
- Reconcile `package-lock.json` with the selected manifest and npm version, and verify clean installation with `npm ci`. An existing local `node_modules` is not proof of a reproducible clean install.
- Quartz workflows also reference `quartz.lock.json`, distinct from `package-lock.json`. A targeted search did not find it in the new root. Investigate whether and when the Quartz plugin workflow creates or requires it and how it should be handled; absence alone does not establish a failure.

## 7. AVIF embeds and dependency patching

### Old setup

- `@quartz-community/obsidian-flavored-markdown` is pinned to `2.3.1`.
- `patches/@quartz-community/obsidian-flavored-markdown@2.3.1.patch` adds AVIF to recognized embedded-image extensions.
- `package.json` registers the patch via `patchedDependencies`.
- `quartz/processors/obsidian-embeds.test.mjs` tests AVIF, uppercase AVIF, dimensions, PNG, and note-transclusion cases.
- `__obsidian__/artifacts/dependency-patching.md` describes the old native npm patching procedure and verification.

### New setup

The new manifest declares `@quartz-community/obsidian-flavored-markdown` as `^2.5.4`; the targeted search did not find the old patch registration or embed test. The actual locked/installed version and AVIF behavior have not been verified.

### Proposed investigation order

1. Determine the actual locked and installed dependency version.
2. Adapt or run the old AVIF and regression cases against it.
3. If AVIF already works, retain an appropriate regression test without adding a redundant patch.
4. If it does not, create a version-appropriate patch and coordinate the manifest, lockfile, chosen npm version, and patch documentation.
5. Check actual asset copying, generated output, and browser display as well as the processor test.
6. Update the moved patching guide to describe the resulting setup.

## 8. Git hooks

The old project uses Lefthook:

- A pre-push sequence runs type checks, formatting checks, tests, and build, stopping on first failure.
- A README-review pre-commit hook exists but is explicitly disabled.
- Root `prepare` installs hooks; the old documentation mentions `LEFTHOOK=0` as a bypass.
- `.lefthook/warnChangedReadmes.mjs` supports the disabled review hook.

No corresponding root hook configuration was found in the new checkout's targeted search.

**Decide:**

- Whether to use Lefthook again and install it automatically.
- Whether pre-push should run the full sequence or a smaller, faster local subset, with CI providing full clean-build checks.
- Whether the disabled README-review hook and its helper are worth retaining at all.
- How to document an intentional bypass and follow-up checks.

Hooks provide local feedback, but can be bypassed and are not a replacement for CI.

## 9. GitHub Actions and dependency updates

### CI

The new upstream `.github/workflows/ci.yaml`:

- Primarily targets pull requests and pushes to `v5`, plus manual dispatch.
- Restricts its actual job to `github.repository == 'jackyzha0/quartz'`.
- Uses Windows, macOS, and Ubuntu runners with Node 24.
- Runs `npm install`, plugin installation, checks, tests, and a Quartz documentation build.

The old site CI:

- Targets pull requests and pushes to `main`, plus manual dispatch.
- Uses `.node-version`, selects npm 12.2.1, and explicitly checks tool versions.
- Runs `npm ci`, checks, tests, and the site build.
- Does not deploy; it uses full Git history for date behavior.

**Decision:** design CI that runs in the site's actual repository and branch, validates the actual site build, and uses the chosen toolchain. Consider whether a cross-platform matrix is worthwhile; Windows coverage can help validate the local development environment and plugin loading, but increases runtime and maintenance.

### Other upstream workflows

The new checkout includes workflows for preview builds, Cloudflare Pages preview deployment, upstream `v5` deployment, Docker publishing, Quartz releases, and Dependabot auto-merge. The inspected workflow jobs are guarded to the upstream repository, so they should not be mistaken for working site CI or deployment.

Decide whether to keep them unchanged for upstream alignment, remove/disable them to reduce confusion, or adapt specific pieces. Removing upstream files can create future merge work; leaving them can be misleading. Inspect permissions and triggers before enabling or adapting any write-capable or secret-using workflow.

### Dependabot

`.github/dependabot.yml` configures weekly npm and GitHub Actions updates and groups certain dependencies. This configuration is separate from the guarded auto-merge workflow.

Decide whether to receive update PRs, how to group them, and whether auto-merge is desirable. Do not rely on automatic merging until site CI actually runs and protects the relevant changes.

## 10. Cloudflare deployment, output, and operational configuration

The old site has `wrangler.jsonc`; an equivalent site file was not found in the new root comparison. The old configuration specifies:

- Cloudflare Workers static assets from `public/`.
- `404-page` handling.
- The `taras.life` custom-domain route.
- No Workers.dev URL and no preview URLs.
- A build command configured in the Cloudflare dashboard rather than in Wrangler's build configuration.
- Observability settings.

The old project also included Wrangler as a development dependency, supporting, among other things, the configuration schema path used for editor validation.

Related but not purely root-level: the broader migration inventory records that the old static pipeline places `_headers` and `_redirects` at the output root, while inspected upstream behavior differs. This affects caching/deployment and needs output-level verification. Analytics injection and some build settings exist in the Cloudflare dashboard outside this repository.

### Decisions and checks

1. Preserve the intended Workers static-assets contract rather than accidentally adopting upstream Cloudflare Pages workflows.
2. Match the dashboard build command to the new scripts and chosen Node/npm versions.
3. Confirm the connected Git repository and branch before enabling automatic builds.
4. Audit privacy and generated output before any production deployment.
5. Decide whether Wrangler is needed locally or mainly useful for validation and development.
6. Check generated `_headers`, caching behavior, 404 behavior, custom-domain routing, dashboard analytics, and rollback at the appropriate integration/cutover stages.

Dashboard settings and production behavior have not been verified.

## 11. Documentation and phase workflow

| Item                                            | Current state                                                                                                                                                  | Follow-up                                                                                    |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Root `README.md`                                | New checkout contains upstream's Quartz introduction; the old site README was provisional.                                                                     | Decide on a useful public site/repository introduction while preserving attribution.         |
| `LICENSE.txt`                                   | The inspected old and new files were reported identical MIT licenses.                                                                                          | Preserve upstream licensing and attribution.                                                 |
| `__obsidian__/docs/AGENTS.md`                   | Moved guidance describes the old local architecture, old toolchain, removed upstream features, and Remark42. Some statements do not describe the new checkout. | Reconcile as the new architecture is decided; distinguish old behavior from current facts.   |
| `__obsidian__/docs/DEV_COMMANDS.md`             | Describes old commands, some absent in the new manifest.                                                                                                       | Update after choosing commands and workflows.                                                |
| `__obsidian__/artifacts/dependency-patching.md` | Describes the old AVIF patch and npm procedure.                                                                                                                | Update after testing and deciding the new patch policy.                                      |
| Phase 006 plan                                  | Present but still largely a template; no substantive migration scope or steps were identified.                                                                 | Discuss this inventory and record agreed scope and steps when ready.                         |
| Local module READMEs                            | The old project uses README-first module documentation; upstream may differ. A repository-wide documentation audit was not performed.                          | Check relevant module READMEs as each area is explored; identify genuine documentation gaps. |

The supplied old architecture guidance says the repository had no goal of upstream mergeability; the migration inventory proposes an upstream relationship. This is an architectural direction change and should eventually be reflected in durable guidance, not merely treated as a file-copy detail.

## 12. Additional upstream repository machinery

The new checkout contains upstream-oriented items that the old site did not have in the same form:

- `.changeset/` and release/versioning scripts.
- `CHANGELOG.md` and upstream release history.
- A `Dockerfile` with its own Node image and dependency/plugin installation process.
- GitHub issue/PR templates, funding information, code of conduct, and automation.
- Upstream CLI and scaffolding capabilities.

Classify each as useful to the site, worth retaining unchanged for upstream alignment, misleading or unsafe enough to adapt, or unnecessary for the intended workflow. Avoid repeating the old removal of general upstream capabilities automatically. In particular, a retained upstream workflow should not be mistaken for a site workflow that actually runs.

## 13. Suggested discussion order

This is an ordering for discussion, not an approved implementation plan:

1. **Git identity and safety:** final site repository, retained history, branch roles, upstream relationship, backup.
2. **Privacy and editor safety:** ignore rules, content boundaries, formatter exclusions, VS Code settings.
3. **Toolchain:** Node/npm versions, `.npmrc`, lockfiles, clean-install and lifecycle behavior.
4. **Commands and verification:** build/check/test scripts, plugin installation, Git hooks.
5. **CI and deployment:** site CI, upstream automation, Cloudflare build and rollback boundaries.
6. **Dependency patching:** test AVIF first; patch only if needed.
7. **Documentation and housekeeping:** root README, architecture guidance, commands, patching guide, Changesets/Docker and other upstream files.
8. **Site architecture:** local plugin packaging, styles and theme, components, navigation, content semantics, and the remaining broader migration inventory.

Some topics overlap. For example, final build scripts depend on local plugin-packaging decisions, so establish a minimal foundation first and revisit it as local features are introduced. Early prototypes of uncertain extension points may also inform later architectural choices.

## Main source map

- New root: `package.json`, `package-lock.json`, `.node-version`, `.npmrc`, `.gitignore`, `.gitattributes`, `.prettierrc`, `.prettierignore`, `tsconfig.json`, `README.md`, `LICENSE.txt`, `Dockerfile`, `.changeset/`, `.github/`.
- Old root: `C:/Users/Taras/Dev/typescript/taras-life-old/` — especially equivalent root files, `.vscode/`, `.github/workflows/ci.yaml`, `lefthook.yml`, `.lefthook/`, `wrangler.jsonc`, `patches/`, and `quartz/processors/obsidian-embeds.test.mjs`.
- Project planning: `__obsidian__/artifacts/quartz-5-3-1-migration-inventory.md`, `__obsidian__/artifacts/dependency-patching.md`, `__obsidian__/docs/AGENTS.md`, `__obsidian__/docs/DEV_COMMANDS.md`, and `__obsidian__/phases/006/`.

Source paths are navigation references, not claims that every referenced old file should be migrated.
