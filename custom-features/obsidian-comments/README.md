# custom-features/obsidian-comments

## Why it exists?
- Keeps Obsidian comments visible without modifying the Obsidian dependency.

## What it does?
- Exposes recognized comment contents with subdued styling and without delimiters.
- Preserves the exact `%% fold %%` comment as a text-free marker for a later folding transform.

## Module Map
- `siteObsidianComments.ts` — Markdown transformer for comments and fold markers.
- `obsidianComments.scss` — visible comment styling.
- `siteObsidianComments.test.mjs` — checks comment handling through the installed Obsidian plugin.

## Additional Info

### Entry Point
- `quartz.ts` inserts the transformer immediately after the Obsidian plugin; `quartz/styles/custom.scss` imports the styles.

### Decisions
- Comment bodies retain the installed parser's interpretation; this module does not reparse them.
- Fold markers remain in the HTML tree for later processing; this module does not implement folding.

### Quirks & Nuances
- The transformer depends on the Obsidian plugin retaining comments and their parsed children. It fails if a recognized comment lacks those children rather than silently discarding its contents.
- Unclosed comments follow the installed parser's recognition rules.
