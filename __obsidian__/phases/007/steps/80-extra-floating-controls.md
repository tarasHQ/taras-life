---
status: implemented
state: condensed
---

[← PLAN](../_plan_007.md)

## Description

Extracted the mobile sidebar toggle into a separate site-owned floating-controls feature and added persistent up/down page controls. The goal was a compact, responsive corner layout that can be extended without making the sidebar responsible for scrolling.

## Design and behavior

### Layout and appearance

- **Desktop:** up and down form a vertical pair at the bottom-right; the menu toggle is hidden because the sidebar is already available.
- **Mobile (800px and below):** up remains above the right column, down moves left, and the menu occupies the bottom-right position. The layout changes when crossing the breakpoint, rather than animating on every width change.
- Opening the mobile menu hides both arrows and leaves the menu button in place as the close button. Arrows are otherwise visible regardless of scroll position; they are not disabled at either end.
- Buttons are circular, safe-area-aware, and use a translucent theme-colored background with backdrop blur where supported; the solid theme color is the fallback. The up/down icons are Lucide double chevrons registered in the shared icon catalog. The toggle animates three references to a line icon into a close shape.
- A horizontal pill was considered but the corner layout was chosen to avoid a more obstructive control and to keep the close button stationary.

### Scroll destinations

- **Up:** smoothly scrolls to the actual top of the page, not merely the top of the article or title.
- **Down, first stage:** smoothly scrolls to a position where the end of the article body is visible. It does not simply scroll to the bottom of the document: future comments or other content can live below the article.
- **Down, second stage:** if already at or past the article-end position—including when reached manually—or if pressed again during the button's first-stage scroll, it scrolls to the page bottom. A press from future comments therefore continues to the page bottom rather than returning to the article end.
- `SiteSidebarFrame.tsx` marks the separator after the page body and before `afterBody` with `data-article-end`. The scroll controller excludes the separator's top margin, aligns the boundary with the viewport bottom, and clamps the position to the available scroll range. Keep future comments after this boundary if they should remain outside the first-stage target.
- The controller remembers its own in-progress article jump instead of trying to infer intent from page movement alone. It clears that state on completion, timeout, navigation cleanup, scroll-up, or recognized manual input. The target is measured when pressed; late layout changes during the scroll can affect the final position.
- The feature deliberately no longer changes its animations or smooth scrolling in response to the device's reduced-motion preference. Unrelated features may have their own handling.

### Sidebar and navigation

- The floating-controls feature owns the button markup, shared layout, and scrolling; the sidebar controller owns opening/closing its panel and mirrors that state onto the controls. The menu button reports the panel's expanded state.
- Escape closes the menu unless Search is active; the backdrop is visual only. The mobile panel and controls share the 800px breakpoint with Quartz's mobile layout.
- Quartz reconnects both controllers on each `nav` and cleans up page-specific listeners. Layout transitions are disabled during initial setup and `prenav`, then enabled after two animation frames. This avoids replaying the menu entrance on links, Back, and Forward while retaining the desktop/mobile resize transition.
- The controls are rendered outside the sidebar element, avoiding dependence on sidebar overflow while still appearing above its mobile overlay. The frame supplies the shared icon sprite.

## Integration and context

- `custom-features/floating-controls/README.md` — feature entry point and module map.
- `custom-features/floating-controls/SiteFloatingControls.tsx`, `floatingControls.scss` — button markup, responsive layout, appearance, and transitions.
- `custom-features/floating-controls/SiteFloatingScroll.ts`, `siteFloatingControls.inline.ts`, `siteFloatingControlsResources.ts` — scrolling logic and Quartz navigation/resource integration.
- `custom-features/sidebar/SiteSidebarFrame.tsx`, `SiteSidebarController.ts`, `sidebar.scss` — page slots, article boundary, menu state, and overlay.
- `custom-features/icons/siteIconCatalog.tsx` — registered chevrons and toggle icon part.
- `quartz.ts`, `quartz.config.yaml`, `quartz/styles/custom.scss` — frame/resource registration, selected page types, and style imports. The site-sidebar frame is selected for content, Bases, and 404 pages.

## Tests and future changes

- `SiteFloatingScroll.test.mjs` covers the two destinations, repeated press during a pending jump, completion, wheel interruption, top scrolling, and cleanup. Sidebar controller and frame tests cover menu state, navigation/reset timing, and rendered placement.
- These are stubbed/controller and rendered-markup tests, not real-browser tests. When changing this feature, check actual scrolling and interruptions, mobile/desktop resizing, menu layering and hit areas, and navigation including Back/Forward. No test or browser-verification result is recorded here.
