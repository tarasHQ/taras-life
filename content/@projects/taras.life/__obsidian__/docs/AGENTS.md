## Overview

Personal blog built with **Quartz v5**, deployed to **Cloudflare Workers**.

> **Checkout note:** This document also describes the previous site setup. The current checkout is a Quartz 5.3.1 baseline, and some site-specific files and features mentioned below are not present yet. Check the actual files before relying on these details; deployment and external service settings have not been verified here.

- **Site generator**: Quartz v5; preserve compatibility with upstream and prefer supported extension points for site-specific changes.
- **Content**: Obsidian plugin syncs vault with repo's `content/`. Lives in: `content/`.
- **Config surface**: YAML plugin + layout configuration loaded by `quartz.ts`. The checkout currently has `quartz.config.default.yaml`; a site-specific `quartz.config.yaml` is not present.
- **Rendering**: Preact components, rendered to string at build time (no hydration). Shared page structure lives in `quartz/components/`; the Quartz loader connects configured plugins and layout components.
- **Content pipeline**: unified → remark (mdast) → rehype (hast) → JSX. Lives in: `quartz/processors/`.
- **Styling / bundling**: SCSS sources live in `quartz/styles/`; the build also uses Lightning CSS.
- **Theme**: the default Quartz configuration defines light and dark palettes. The previous site's local three-mode theme is not present in this checkout; the intended site theme still needs to be configured or implemented.
- **Hosting**: Cloudflare Workers, **assets-only** (no `main`, no bindings). Lives in: `wrangler.jsonc`.
- **Delivery**: Cloudflare **Workers Builds** on push → `npm run build` → `public/`. Lives in: `wrangler.jsonc`. NO PREVIEWS enabled.
- **CI**: The checked-in GitHub Actions workflows are upstream-oriented; `.github/workflows/ci.yaml` targets `v5` and runs checks, tests, and a Quartz docs build. Site-specific CI remains to be established.
- **Analytics**: Cloudflare Web Analytics, injected **at the edge** by a dashboard rule. Lives: ⚠️ outside this repo.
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
- ##### [DEV\_RULES.md](__obsidian__/docs/DEV_RULES.md)
  - to be read only before writing the code, there's no information that is helpful during planning phase.
- ##### [DEV\_COMMANDS.md](__obsidian__/docs/DEV_COMMANDS.md)
  - to be read only if LLM tinkers with tasks/commands/scripts

---

## 01. Tech Stack / Key Libraries, Plugins, Services

### 01.1. Overview

**Runtime & toolchain**

- **Runtime**: Node.js ^22.22.2, ^24.15.0, or ≥26, ESM (`"type": "module"`). Notes: declared in `engines`; Workers Builds must satisfy it.
- **Language**: TypeScript. Notes: typechecked by `tsc --noEmit`, but **never compiled by tsc** — esbuild emits JS.
- **Package manager**: npm ≥12.2.1 and <13, with npm 12.2.1 selected for builds; committed `package-lock.json` and native dependency patches. Notes: CI installs with `npm ci`; lockfile drift fails the build. For creating, updating, and verifying patches, read [dependency-patching.md](../artifacts/dependency-patching.md) (`__obsidian__/artifacts/dependency-patching.md` from repo root).
- **Bundler**: esbuild. Notes: bundles page JavaScript and other build resources.
- **CSS toolchain**: Quartz SCSS sources and Lightning CSS.
- **Quality gates**: Prettier, `tsx --test`, `tsc --noEmit`. Notes: `npm run check`, `npm test`.
- **Git hooks**: lefthook. Notes: `pre-push` runs types → format → tests → build fast-fail-first; `pre-commit` README-review ported but disabled (`skip: true` in `lefthook.yml`). Wired by root `prepare` → `lefthook install`; bypass with `LEFTHOOK=0`.

**Content & generation**

- **Authoring**: Markdown + YAML frontmatter, written in Obsidian. Notes: lives in `content/` (not vault).
- **Content Sync**: `Quartz Syncer` obsidian plugin selectively syncs vault with `content/`
- **Generator**: Quartz v5, with upstream compatibility as a goal.
- **Site config**: YAML plugin + layout config. The checkout has `quartz.config.default.yaml`; establish site-specific configuration before treating its defaults as the site's choices.
- **Content pipeline**: unified → `remark (mdast)` → `rehype (hast)` → JSX. Notes: all customisation enters as plugins/transformers.
- **SSR**: `Preact` + `preact-render-to-string`. Notes: output is static HTML — there is no hydration.
- **Client runtime**: `Preact` islands, SPA nav via `micromorph`. Notes: never re-render or call `window.location` manually.
- **Markdown dialect**: Obsidian-flavored + GitHub-flavored. Notes: `[wikilinks]()`, callouts, tags, block refs, Mermaid, GFM tables.
- **Code**: `Shiki (rehype-pretty-code)`. Notes: build time only; no math engine — the LaTeX plugin was removed.
- **Search**: `FlexSearch`. Notes: index built at compile time, queried in-browser.
- **Images**: `sharp`. Notes: resizing and OG image generation.
- **Fonts**: fully self-hosted woff2 in `quartz/static/fonts/`.

**Delivery**

- **Build trigger**: Cloudflare **Workers Builds** on push.
- **Build output**: `public/` static files. Notes: gitignored, disposable.
- **Hosting**: Cloudflare Workers **static assets** — no `main`, no bindings. Notes: nothing executes at the edge.
- **Edge / DNS / TLS**: Cloudflare, custom domain `taras.life`. Notes: cert and DNS record dashboard-managed.
- **Analytics**: Cloudflare Web Analytics was injected by a domain rule in the previous site setup; dashboard settings are outside this repo and have not been verified.

---

## 02. Codebase Exploration & Documentation Guidelines

### 02.1 Submodule Documentation (README.md)

- Every logical module and package submodule should maintain a concise local `README.md` file.
- Some modules may not have `README.md` - then LLM must inform the dev to create one.
- When researching, planning, or preparing to modify a module, always read its local `README.md` first before reading individual code files.
- Local `README.md` files provide high-level design rationale, submodule structure, domain quirks, future features and controversial decisions that are not immediately obvious from code alone.

### 02.2 Reference Materials & Vendor Docs (docs/)

- External library documentation and architectural guidelines (e.g. Quartz itself) reside in the `docs/` directory.
- Due to the size of documentation files under `docs/`, avoid reading them entirely into context with direct read tools.
- Always use the `explore` tool with focused queries to extract specific sections from `docs/` without bloating the context window.

---

## 99. Maintaining AGENTS.md

### 99.1 Purpose & Role

- AGENTS.md is the durable, high-level reference for Axon's architecture, philosophy, and system invariants.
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
