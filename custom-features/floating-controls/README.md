# custom-features/floating-controls/

## Why it exists?
- Keeps persistent page scrolling controls and their shared mobile menu layout separate from the sidebar panel.

## Module map
- `SiteFloatingControls.tsx` — renders the two scrolling buttons and sidebar toggle.
- `SiteFloatingScroll.ts` and `siteFloatingControls.inline.ts` — manage scrolling and per-navigation cleanup.
- `siteFloatingControlsResources.ts` — exposes the browser script to Quartz.
- `floatingControls.scss` — positions and animates the controls.
- `SiteFloatingScroll.test.mjs` — checks scroll destinations and interruption behavior.

## Decisions and nuances
- The sidebar frame supplies the controls and marks the separator before `afterBody` as the article-end boundary. The separator's top margin is excluded from the target; later comments belong after that boundary.
- Down first reveals the article end, then goes to the page bottom when already at or past it, or when pressed again during its own article scroll. Manual input cancels the pending scroll state. Up always targets the page top.
- The sidebar owns menu state and the shared 800px breakpoint; it mirrors open state onto the independently positioned controls. On mobile an open panel hides the scroll buttons without moving the menu button. Layout transitions are suppressed during page setup and navigation, then enabled for breakpoint changes. Quartz navigation reconnects the scroll controls for each page.
