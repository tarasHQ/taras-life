---
publish: true
created: 2026-11-06T08:25:32.660Z
modified: 2026-11-30T01:13:47.394Z
published: 2026-11-30T01:13:47.394Z
---
# Core Commands

- `npm ci` - install exact dependency tree from `package-lock.json`
- `npx quartz build` - build the site into `public/`
- `npm test` - run tests with link-dependent cases filtered out (windows symlink permission errors)
- `npx quartz <cmd>` - run any CLI command directly; `npx quartz --help` lists every command, `npx quartz <cmd> --help` lists its flags

## Dev & Runtime

- `npx quartz build --serve` - build, serve on :8080 and hot-reload over WS on :13001 (implies `--watch`)
- `npx quartz build --watch` - rebuild on content change without starting a server
- `npx quartz build --serve --port 3000 --wsPort 13002` - same preview on non-default ports
- `npx quartz build --serve --remoteDevHost <url>` - override the WS URL when previewing from another machine/container
- `npm run profile` - flamegraph a single-concurrency build via `0x` (not a dependency; installed on demand by `npx`)

## Plugins

- `npx quartz plugin` - no subcommand: print installed plugin status and available updates
- `npx quartz plugin install [names..]` - install from lockfile (or from config with `--from-config`); `--latest` ignores pinned commits, `--clean` skips existing dirs, `--dry-run` reports only
- `npx quartz plugin add <repos..>` - add plugins from git/local/npm sources; `--name` (alias `--as`) renames, `--subdir` points at a repo subdirectory
- `npx quartz plugin remove <names..>` - uninstall plugins and update the lockfile
- `npx quartz plugin list` - list installed plugins with source, commit and status
- `npx quartz plugin enable <names..>` / `disable <names..>` - toggle plugins in `quartz.config.yaml`
- `npx quartz plugin config <name> [--set key=value]` - read or write a single plugin option
- `npx quartz plugin prune [--dry-run]` - drop installed plugins no longer referenced in config
- `npx quartz plugin restore|update|check|resolve` - deprecated hidden aliases mapping to `install --clean|--latest|--latest --dry-run|--from-config`

## Typecheck & Format

- `npm run check` - `tsc --noEmit` plus `prettier --check`
- `npm run format` - format files with Prettier; both this and `check` respect `.prettierignore`, including its Markdown/MDX, `docs/`, and `__obsidian__/` exclusions

## Tests

- `npm test` - run root tests, excluding named link-dependent cases that fail on Windows without symlink permissions
- `npx tsx --test` - run the full suite, including the excluded cases; site CI uses this command

## Wrangler
- installed but not used for any commands nor configured to do so. Used only for schema autocomplete/valudation in `wrangler.jsonc`

## Git

- `npm run prepare` - install Lefthook's Git hooks; also runs during normal root installs
- `npx lefthook run pre-push` - manually run the pre-push checks, tests, and site build
- `LEFTHOOK=0 git push` - bypass hooks for a push in a POSIX shell; in PowerShell, use `$env:LEFTHOOK = '0'` before pushing and `Remove-Item Env:LEFTHOOK` afterward
- `git push --force-with-lease` - just to create a habit to use force push with lease
