# custom-features/fix-scroll-restoration/

## Why it exists?
- Avoids briefly showing the top of a page before Quartz restores a saved scroll position on a full load.

## Module map
- `FixScrollRestoration.ts` — temporarily hides the page and restores visibility on Quartz's initial navigation event or a safety timeout.
- `fixScrollRestoration.inline.ts` — starts the guard in Quartz's early browser script.
- `fixScrollRestorationResources.ts` — registers the early script as a Quartz component resource.
- `FixScrollRestoration.test.mjs` — checks saved-position detection and both reveal paths.

## Additional info

### Entry point
- `quartz.ts` registers the resource component. Quartz's early script runs on a full page load, not on in-site navigation.

### Decisions and nuances
- Quartz remains responsible for saving and restoring scroll positions. The guard reads its `history.state.scrollY` and hides only when the saved position is positive.
- The page is revealed after the initial `nav` event or after 1.5 seconds, whichever comes first. The timeout prevents a failed or slow router from leaving a blank page, but may allow the flash on slow loads.
- The guard relies on Quartz's history state and initial `nav` event; changes to that upstream behavior may require revisiting it. Late-loading content can still shift the restored position.
