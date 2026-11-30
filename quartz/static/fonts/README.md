# quartz/static/fonts/

## Why it exists?
- Keeps the site's font files and license in the repository, without relying on a font CDN.

## Module Map
- `*.woff2` — Atkinson Hyperlegible Next, Source Sans Pro Cyrillic, and JetBrains Mono subsets; weights 400 and 600, normal and italic.
- `OFL.txt` — copyright notices and SIL Open Font License 1.1.

## Additional Info

### Entry Point
- Quartz's Static emitter copies these files to the site's `static/fonts/` output. Declarations live in `custom-features/styling/fonts.scss`.

### Decisions
- Quartz's theme and built-in Fonts settings both use `local`; font families are configured in `quartz.config.yaml`.
- Source Sans Pro's Cyrillic subsets are registered under the Atkinson family for per-character fallback. JetBrains Mono supplies Latin, Latin-ext, and Cyrillic code text.

### Quirks & Nuances
- The available subsets do not cover every character; the font stacks include system fallbacks. There is no JetBrains Mono Cyrillic-ext subset.
