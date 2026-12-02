# custom-features/darkmode/

## Why it exists?
- Owns the site's theme toggle and keeps browser color metadata aligned with the visible header.

## Module map
- `SiteDarkmode.tsx` — renders the toggle using shared site icons.
- `siteDarkmode.inline.ts` — initializes and changes the theme and synchronizes browser color metadata.
- `siteDarkmodeResources.ts` — registers the early browser script with Quartz.
- `darkmode.scss` — styles and animates the toggle and sets the native color scheme.

## Decisions and nuances
- `quartz.ts` registers the script and puts the toggle alongside the existing Search toolbar; the package toggle is disabled in `quartz.config.yaml`.
- The `theme` browser-storage value and Quartz's `saved-theme` attribute remain compatible with the former toggle. A device preference change overrides and saves the new theme, even after a manual choice.
- Browser `theme-color` is read from `--site-header-background` after the theme is applied. The script creates a persistent head tag so navigation does not replace it; it retries synchronization on Quartz navigation and render events. The browser decides whether to use this color.
- The sun and moon use the shared icon sprite. Their rotation, scale, and opacity transition is not a geometric path morph.
