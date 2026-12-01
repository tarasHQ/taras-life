---
status: implemented
state: condensed
---

[← PLAN](../_plan_006.md)

## Description

Carry forward the site's content behavior on the newer Quartz baseline and establish a maintainable site-owned dependency patching mechanism, including AVIF embeds.

## Implementation Summary

- **Content configuration** — The site retains relative Markdown link resolution. Alias redirects are inherited from the Quartz default configuration; the site enables the sitemap and disables RSS. Content input and privacy choices were handled with the repository foundation in step 01. Keep Git exclusions distinct from the build's publication exclusions: one does not enforce the other.
- **Post-install patching** — `custom-features/dependency-patches/` owns exact-text dependency patches, registered in `dependencyPatches.mjs` and applied by `runDependencyPatches.mjs` through npm `postinstall`. Each patch checks its expected replacements before writing: missing, duplicate or partially applied snippets fail for review; a fully applied patch can run again safely. Separate registrations allow independent changes to the same installed dependency. Clean installation replaces installed files, so the runner must execute afterward.
- **AVIF** — The Obsidian-flavored Markdown patch adds `.avif` to both image and attachment extension lists; behavior coverage is kept beside its patch. The site patch changes Quartz's installed Markdown plugin, not Obsidian Quartz Syncer; the Syncer also needs corresponding AVIF support. Avoid carrying the old version-specific native npm patch forward blindly.
- **Collapse indicators** — A separate patch disables the Obsidian plugin's HTML `collapseIndicators` option, preventing repeated heading/list indicator spans and inline SVGs from being generated. Disabling the plugin's folding options alone does not suppress this markup. The patch remains effective even if those options are later enabled, so that choice must be revisited before adopting the community folding implementation. Its wider surrounding match deliberately requires review if the relevant plugin code changes.
- **Documentation boundary** — `custom-features/dependency-patches/README.md` describes the current mechanism. The older `__obsidian__/artifacts/dependency-patching.md` describes the previous native npm approach and was intentionally left alone as a temporary artifact.

Remark42 and any replacement reader-comment system were discarded or deferred separately; they are not part of content migration.
