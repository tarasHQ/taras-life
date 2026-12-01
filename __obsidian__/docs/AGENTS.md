## Overview

Personal blog built with **Quartz**, configured for **Cloudflare Workers**.

- **Site generator**: Quartz v5; preserve compatibility with upstream and prefer supported extension points for site-specific changes.
- **Content**: Obsidian plugin syncs vault with repo's `content/`. Lives in: `content/`.
- **Config surface**: `quartz.config.yaml` extends `quartz.config.default.yaml` and configures plugins and layout.
- **Rendering**: Preact components, rendered to string at build time (no hydration). Shared page structure lives in `quartz/components/`; the Quartz loader connects configured plugins and layout components.
- **Content pipeline**: unified → remark (mdast) → rehype (hast), followed by render-time transforms and JSX rendering. Parsing lives in `quartz/processors/`; page rendering lives in `quartz/components/`.
- **Styling / bundling**: SCSS sources live in `quartz/styles/`; the build also uses Lightning CSS.
- **Theme**: the site configures Quartz's standard light and dark modes and palettes; the previous site's third `dark-low` mode was not restored.
- **Hosting**: Cloudflare Workers, **assets-only** (no `main`, no bindings). Lives in: `wrangler.jsonc`.
- **Delivery**: `wrangler.jsonc` configures static assets from `public/`; Cloudflare build settings are managed in the dashboard.
- **CI**: `.github/workflows/site-ci.yaml` checks, tests, and builds the site without deploying; upstream workflows remain separate.
- **Analytics**: Cloudflare Web Analytics is managed outside the repository.
- **Runtime**: Node ^22.22.2, ^24.15.0, or ≥26; npm ≥12.2.1 and <13, with npm 12.2.1 selected for builds. ESM + TypeScript. Lives in: `package.json`, `.node-version`.

---

## 00. Obsidian And Docs

- ##### Instructions
  - It's crucial to adhere to conditions of reading to avoid unnecessary context bloat.
  - Links of attached docs below are relative to `AGENTS.md`, path from repo's root would be `__obsidian__/docs/AGENTS.md`. Rule applies only to those few docs below, so they're repository-agnostic.
  - **Two link formats below mean two different things:**
    - `[NAME](file:///C:/...)` — an **absolute OS path** for the LLM. Strip the `file:///` prefix and read the remaining path directly with the read tool. These files live in the Obsidian vault, outside the repo, but on the same machine and readable.
    - `[[...]]` — an **Obsidian internal link, for the user only** (clickable when the repo folder is opened/symlinked inside Obsidian). The LLM must never follow or resolve it.
- ##### [LLM.md](file:///C:/Users/Taras/Documents/obsidian-vault/@system/projects/LLM.md)
  - the hub of LLM-targeted knowledge on meta-planning/executing in projects. LLM should always read this file. (flows/structure/templates/etc.) [[../../../../@system/projects/LLM|internal link for the user]] — user-only, LLM should ignore this link.
- ##### [DEV_RULES.md](__obsidian__/docs/DEV_RULES.md)
  - to be read only before writing the code, there's no information that is helpful during planning phase.
- ##### [DEV_COMMANDS.md](__obsidian__/docs/DEV_COMMANDS.md)
  - to be read only if LLM tinkers with tasks/commands/scripts

---

## 01. Tech Stack / Key Libraries, Plugins, Services

### 01.1. Overview

**Runtime & toolchain**

- **Runtime**: Node.js ^22.22.2, ^24.15.0, or ≥26, ESM (`"type": "module"`). Notes: declared in `engines`; Workers Builds must satisfy it.
- **Language**: TypeScript. Notes: typechecked by `tsc --noEmit`, but **never compiled by tsc** — esbuild emits JS.
- **Package manager**: npm ≥12.2.1 and <13; npm 12.2.1 is selected. Site CI is configured to install from `package-lock.json` with `npm ci`.
- **Dependency patches**: The site-owned post-install patching flow lives in [`custom-features/dependency-patches/`](../../custom-features/dependency-patches/).
- **Bundler**: esbuild. Notes: bundles page JavaScript and other build resources.
- **CSS toolchain**: Quartz SCSS sources and Lightning CSS.
- **Quality gates**: Prettier, `tsx --test`, `tsc --noEmit`. Notes: `npm run check`, `npm test`.
- **Git hooks**: lefthook. Notes: `pre-push` runs remote-sync → types → format → tests → build, stopping at the first failure; `pre-commit` also runs remote-sync, while README-review is disabled (`skip: true` in `lefthook.yml`). Wired by root `prepare` → `lefthook install`; bypass with `LEFTHOOK=0`.

**Content & generation**

- **Authoring**: Markdown + YAML frontmatter, written in Obsidian. Notes: lives in `content/` (not vault).
- **Content Sync**: `Quartz Syncer` obsidian plugin selectively syncs vault with `content/`
- **Generator**: Quartz v5, with upstream compatibility as a goal.
- **Site config**: `quartz.config.yaml` extends the upstream default and overrides site-specific settings.
- **Content pipeline**: unified → `remark (mdast)` → `rehype (hast)`, followed by render-time transforms and JSX rendering. Site customization also uses components, frames, styles, and configuration wiring in `quartz.ts`.
- **SSR**: `Preact` + `preact-render-to-string`. Notes: output is static HTML — there is no hydration.
- **Client runtime**: browser scripts provide interactive behavior; SPA navigation uses `micromorph`. Notes: never re-render or call `window.location` manually.
- **Markdown dialect**: Obsidian-flavored + GitHub-flavored. Notes: `[wikilinks]()`, callouts, tags, block refs, Mermaid, GFM tables.
- **Code**: the Quartz community syntax-highlighting plugin uses Shiki for build-time highlighting.
- **Search**: `FlexSearch`. Notes: index built at compile time, queried in-browser.
- **Images**: `sharp`. Notes: resizing and OG image generation.
- **Fonts**: font files are checked in under `quartz/static/fonts/`; Quartz theme and Fonts configuration select local fonts. Site-owned font declarations and preloads live in `custom-features/styling/`; styles are imported through `quartz/styles/custom.scss`.

**Delivery**

- **Build trigger**: configured in the Cloudflare dashboard.
- **Build output**: `public/` static files. Notes: gitignored, disposable.
- **Hosting**: Cloudflare Workers **static assets** — no `main`, no bindings, and no custom Worker code in this repository.
- **Edge / DNS / TLS**: `wrangler.jsonc` specifies the `taras.life` custom domain; DNS and certificates are managed by Cloudflare.
- **Analytics**: Cloudflare Web Analytics settings are outside this repository.

---

## 02. Codebase Exploration & Documentation Guidelines

### 02.1 Submodule Documentation (README.md)

- Every site-owned logical module and package submodule should maintain a very concise local `README.md`. Create or update it when changes introduce a module or make its documentation inaccurate or incomplete; avoid indiscriminate documentation changes in upstream Quartz.
- Before creating or rewriting a module README, read and use the README template referenced in `LLM.md`.
- When researching, planning, or preparing to modify a module, always read its local `README.md` first before reading individual code files; report genuine missing module READMEs.
- Document durable design rationale, structure, domain quirks, and important decisions that are not immediately obvious from code. Exclude temporary status, short-term plans, and verification results.

### 02.2 Reference Materials & Vendor Docs (docs/)

- External library documentation and architectural guidelines (e.g. Quartz itself) reside in the `docs/` directory.
- Due to the size of documentation files under `docs/`, avoid reading them entirely into context with direct read tools.
- Always use the `explore` tool with focused queries to extract specific sections from `docs/` without bloating the context window.

---

## 99. Maintaining AGENTS.md

### 99.1 Purpose & Role

- AGENTS.md is the durable, high-level reference for this site's architecture, philosophy, and system invariants.
- It is designed to be loaded into context during exploration, discussion, and high-level planning without consuming excessive token budget.
- It must remain low-churn and free of ephemeral implementation noise.

### 99.2 What Belongs Here

- High-level system philosophy and product vision.
- Key tech stack choices, runtime requirements, etc..
- High-level concepts.
- Architectural invariants .
- Codebase navigation rules (README.md conventions and docs/ exploration).

### 99.3 What Does NOT Belong Here

- Low-level coding style rules, JSDoc formatting, etc.
- File-by-file refactor notes, changelogs, and temporary migration diaries.
- Sprint task checklists, implementation roadmaps, and step-by-step feature guides.
- Fleeting bug workarounds or transient environment hacks.

### 99.4 Update Protocol

- Update this document only when a change alters system invariants, introduces new packages, modifies communication transports, or changes core architectural boundaries.
- When an invariant or boundary changes, update` AGENTS.md` in the same session to prevent architectural documentation drift.
- If an instruction or invariant in `AGENTS.md` conflicts with the codebase, resolve the contradiction immediately rather than allowing drift to accumulate.
