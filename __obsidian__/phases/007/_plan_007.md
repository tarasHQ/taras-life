---
ctime: 2026-12-02 00:52
isIntegrated: false
---

[← Project](../../_project.md)

# P 007 - NAME_OF_THE_PLAN
%%[Internal User Link to Template]([T]plan.md) LLMs should ignore both the link and the paths it hints on%%

## Description & Meaning
%%A few sentences about rough direction of the plan, just to get initial constraints on brainstorming. Goals and visions that will sustain meaning in the user through the whole process of planning and implementation%%

> [!summary]  
> ### Description
> 
> 
>  
> ### Visions
> > [!success] 
> > Vision on success. What about implementing these goals pulls you into enthusiasm? 
>
> > [!failure] 
> > Vision on failure. What if you fail to implement this? Is there something negative that pushes you into action?

## Documents
%%Dataview query for user. Renders list of documents from phase's inner folders. %%

```dataview
TABLE WITHOUT ID
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/_reflections")), (f) => f.link) AS "Reflections",
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/ideas")), (f) => f.link) AS "Ideas",
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/artifacts")), (f) => f.link) AS "Artifacts"
FROM ""
WHERE startswith(file.folder, this.file.folder + "/") AND file.path != this.file.path
SORT file.name ASC
GROUP BY true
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

### ◎ [99 - End Of The Phase](./steps/99-end.md) 
**READY**
Finalize the phase — meta-reflection on what worked, long-term knowledge extracted so plan info can safely die-off, frontmatter set, phase archived.

### ◉ 81 - EXTRA - Instant Page Scroll Reset
**IMPLEMENTED**
%%Changed Quartz's new-page scroll reset to be instant, preventing a visible upward scroll when navigating from a scrolled page. Back/Forward restoration, heading links, and search's scroll-to-match remain separate.%%

### ◉ [80 - EXTRA - Floating Controls](./steps/80-extra-floating-controls.md)
**IMPLEMENTED**
%%Separated the floating controls from the sidebar and added responsive menu, scroll-to-top, and two-stage article-end/page-bottom buttons.%%

=== INSERT STEPS HERE ===

### ◎ [00 - Start Of The Phase](./steps/00-start.md) 
**READY**
The flow is to start the planning in the right state of mind and with the properly prepared phase



%%
### Info On Steps
- `state` - state of the step's contents
	- `condensed` or `◉` - after implementation's completion flow, state was condensed to be token-efficient. 
	- `full` or `◎` - high level and implementation blocks are written and step is ready for implementation.
	- `high-level` or `○` - high-level scope is agreed, but low-level implementation is not written. A plan entry may exist before its step file is created.
	- `placeholder` - minimal file to just hold the place until there's time to do high-level/implementation blocks
- `status` - `ready/postponed/implemented/skipped` - self-explanatory statuses.
%%

---
---
---

## Meta-Plan Reflection
%%Plan structure, navigation, planning workflows, exploration, execution. Meta stuff. To improve meta plan%%
### User-issues
- 
### LLM-issues
- Where LLM had troubles with this "system of projects"? (if it had any)
	- 




