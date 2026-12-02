---
ctime: 2026-11-29 23:42
isIntegrated: true
---

[← Project](../../../_project.md)

# P 006 - Quartz Site Migration
%%[Internal User Link to Template]([T]plan.md) LLMs should ignore both the link and the paths it hints on%%

## Description & Meaning
%%A few sentences about rough direction of the plan, just to get initial constraints on brainstorming. Goals and visions that will sustain meaning in the user through the whole process of planning and implementation%%

> [!summary]  
> ### Description
> Migrate taras.life from its older Quartz fork to a newer upstream Quartz baseline while preserving the site's intended identity, content behavior, navigation and folding. Keep site-owned features and dependency changes identifiable, retain upstream capabilities where practical, and establish the repository and development workflow for future upgrades.
>  
> ### Visions
> > [!success] 
> > You establish workflow when you can keep up with upstream that, although, can be a bit unstable, but also fixes a lot of things too. Which means you won't have to fix those yourself. Or manually go through hundreds of commits to selectively integrate important ones.
>
> > [!failure] 
> > You will use old packages. You will be forced to use old versions of plugins as well, because they sometimes depend on additional changes on quartz's side. It'll be much more work than you expected. 

## Documents
%%Dataview query for user. Renders list of documents from phase's inner folders. %%

```dataviewjs
const current = dv.current();
const base = current.file.folder;
const prefix = base ? base + "/" : "";

const sections = ["_reflections", "ideas", "artifacts"];

const files = dv.pages()
  .where(p =>
    p.file.path !== current.file.path &&
    p.file.path.startsWith(prefix)
  )
  .sort(p => p.file.name, "asc")
  .array();

const relativeLinks = (folder) =>
  files
    .filter(p => p.file.folder.startsWith(prefix + folder))
    .map(p => {
      const relative = p.file.path.slice(prefix.length);
      return `[${p.file.name}](${relative.split("/").map(encodeURIComponent).join("/")})`;
    })
    .join(", ");

const markdown = [
  "| Reflections | Ideas | Artifacts |",
  "| --- | --- | --- |",
  "| " + sections.map(relativeLinks).join(" | ") + " |"
].join("\n");

dv.paragraph(markdown);
```

---

## Persistent Storage
%%Bullet list only for important high-level things that MUST persists between steps. AS CONCISE AS POSSIBLE. %%
- 

## Exploration
%%Contains related exploratory knowledge to make initial exploration in the task more efficient.%%

- ### Links To Related files
  %%Format is a link inside inline codeblock [file-size-in-kb-from-explore-tool] - 1-2 sentence description of files contents and how it's related to the whole phase.%%
	- ##### Created Files
		- 
	- ##### Modified Files
		- 
	- ##### Deleted Files
		- 
	- ##### Context Files
		- `__obsidian__/docs/AGENTS.md` - entry point to the project for LLMs.
- ### Exploration Tips
  %%Free form. Concise. For more precise exploration. Goal is to avoid misleading/wrong/inefficient exploration. Optional. Should be really concise though %%
	- 

---
---
---

## Steps
%%Initial Planning records agreed high-level entries here: ○ heading + link to the future step file, with 1-4 paragraphs of scope/context. No step files created or READY labels yet. List steps descending between 99 and 00.%%
%%Only where naturally useful, add "### Parallel Implementation Groups" above the step list with columns: Group | Steps | Writing | Start after. One row per group (P1, P2, etc.), any number of member steps. Writing: Together = one writing task, then parallel implementation; Separately = separate writing tasks allowed. Start after = implemented prerequisites. Add [P1], etc. to member headings. Writing Steps verifies feasibility; don't reshape cohesive work just to create groups. Omit the table/tags when no groups are worthwhile.%%

### ◉ ~~[99 - End Of The Phase](./steps/99-end.md) - IMPLEMENTED~~

%%Reviewed closeout, documentation and ideas; updated phase and project records. The user will move the phase to its archive location.%%

### ◉ ~~[05 - Comments, Folding and Navigation](./steps/05-comments-folding-and-navigation.md) - IMPLEMENTED~~

%%Restored visible Obsidian comments, exact fold markers and site-owned heading/list folding, with post-transclusion processing, browser controls and a small marked fragment-scroll integration. Records the separate full-load scroll-flash guard and saved-position precedence.%%

### ◉ ~~[04 - Content Compatibility and Patches](./steps/04-content-compatibility-and-patches.md) - IMPLEMENTED~~

%%Preserved the selected content configuration and established site-owned post-install dependency patches for AVIF embeds and suppression of community folding indicators.%%

### ◉ ~~[03 - Explorer, Sidebar and Icons](./steps/03-explorer-sidebar-and-icons.md) - IMPLEMENTED~~

%%Restored the flat Explorer and responsive sidebar using a site-owned frame, shared icon sprite and existing Quartz layout slots.%%

### ◉ ~~[02 - Visual Identity and Assets](./steps/02-visual-identity-and-assets.md) - IMPLEMENTED~~

%%Restored local fonts, identity assets, site presentation and light/dark colors; retained the selected Quartz defaults and added site-owned 404 metadata and Cloudflare header integration.%%

### ◉ ~~[01 - Repository and Development Setup](./steps/01-repository-and-development-setup.md) - IMPLEMENTED~~

%%Established the site configuration, privacy exclusions, toolchain, commands, hooks, site CI, Workers configuration, editor preferences, dependency-update policy and setup documentation, including the Windows test-filter trade-off.%%

### ◉ ~~[00 - Start Of The Phase](./steps/00-start.md) - IMPLEMENTED~~

%%Established the phase plan and step structure; the original personal readiness checks were not recorded as completed.%%



%%
### Info On Steps
- `state` - state of the step's contents
	- `condensed` or `◉` - after implementation's completion flow, state was condensed to be token-efficient. 
	- `full` or `◎` - high level and implementation blocks are written and step is ready for implementation.
	- `high-level` or `○` - high-level scope is agreed, but low-level implementation is not written. A plan entry may exist before its step file is created.
	- `placeholder` - minimal file to just hold the place until there's time to do high-level/implementation blocks
- `status` - `ready/postponed/implemented/skipped` - self-explanatory statuses.
%%