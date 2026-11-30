# custom-features/site-metadata/

## Why it exists?
Keeps site-specific page-head metadata separate from Quartz's Head component.

## What it does?
Adds links to the Apple touch icon and web app manifest on each page.

## Module Map
- `siteAppHeadLinks.ts` — supplies the links and resolves their paths.
- `siteAppHeadLinks.test.ts` — checks the links and the manifest's launch, scope, and local icon paths.

## Additional Info

### Entry Point
`quartz.ts` registers the provider. The manifest and images are in `quartz/static/`; Quartz copies them to the output's `static/` directory.

### Decisions
- The provider uses Quartz's `additionalHead` extension instead of modifying its Head component.
- The manifest requests standalone display and uses the site root as its launch URL and scope. It does not add offline support.
- Quartz's existing favicon link and favicon generator remain separate from this module.

### Quirks & Nuances
- Regular pages use page-relative links. The 404 page uses the configured site path, or the local root in serve mode, because a missing URL can be arbitrarily deep.
- Manifest paths resolve relative to the manifest in `static/`: the icons are alongside it, while `../` points to the site root.
