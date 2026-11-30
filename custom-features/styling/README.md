# custom-features/styling/

## Why it exists?
- Keeps site-owned global styling separate from Quartz's core styles.

## Module Map
- `fonts.scss` — local font-face declarations, character ranges, fallback stacks, and heading font rules.
- `presentation.scss` — mode-specific background gradient and heading accents, plus the heading scale.
- `links.scss` — article and popover link styling: dashed internal links, solid external links, and tag/image exceptions.
- `siteFontPreloads.ts` — page-head preload hints for three frequently used local font files; registered in `quartz.ts`.

## Additional Info

### Entry Point
- `quartz/styles/custom.scss` imports the stylesheets into Quartz's SCSS pipeline. Font files and licensing are in `quartz/static/fonts/`.

### Decisions
- Font names are configured in `quartz.config.yaml`; the stylesheet connects them to the checked-in files and supplies the site's fallback stacks.
- Quartz's standard light and dark palette lives in `quartz.config.yaml`; the additional gradient and heading colors live in `presentation.scss` and follow Quartz's saved theme attribute.
- Heading rules retain the old site's serif stack and 400 weight. They also override the built-in Fonts feature's direct heading-family rules.
