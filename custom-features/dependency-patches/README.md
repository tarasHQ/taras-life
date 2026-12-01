# custom-features/dependency-patches

## Why it exists?
- Keeps small dependency changes in site-owned code without maintaining a separate patch for each package version.

## What it does?
- Defines exact text replacements for installed dependency entry points. 
- Rejects unexpected, duplicate, or partially patched snippets instead of guessing how to modify changed code.

## Module Map
- `dependencyPatches.mjs` — patch registry and shared application logic.
- `runDependencyPatches.mjs` — executable runner for registered patches.
- `dependencyPatches.test.mjs` — checks safe application and failure cases for registered patches.
- `patches/` — individual patch definitions and their adjacent behavior tests.

## Patches
- AVIF support for quartz's obsidian flavored markdown plugin (simply adds .avif extension in to places). Also needs an obsidian's quartz syncer plugin to adopt the same minor changes to include avif extension.
- Disable generation of the Obsidian plugin's heading and list collapse indicators, including their repeated inline SVGs. This applies even if the plugin's folding options are enabled.

## Additional Info

### Entry Point
- `runDependencyPatches.mjs` applies the registered patches; add each patch and its behavior test under `patches/`, then register it in `dependencyPatches.mjs`.

### Decisions
- Exact snippets allow a patch to work across package versions when the relevant code is unchanged, while requiring review when it changes.
- Each registered patch's replacements are checked before writing its dependency file. A completely applied patch can be run again safely. Separate patches for the same dependency can be applied independently.

### Quirks & Nuances
- Patches modify installed files, which are replaced by a clean dependency installation. The runner must execute after installation.
- Matching text does not prove rendering or asset publication; maintain separate behavior tests for patched features.

### Terms
- A patch is a named set of exact original and replacement snippets for one installed dependency entry point.
