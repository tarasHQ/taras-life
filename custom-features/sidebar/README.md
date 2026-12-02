# custom-features/sidebar/

## Why it exists?
- Keeps the site's sidebar frame and mobile navigation outside Quartz core.

## Module map
- `SiteSidebarFrame.tsx` — renders the page slots, floating controls, and article-end boundary.
- `sidebar.scss` — sidebar styles, imported into the main stylesheet through `quartz/styles/custom.scss`.
- `SiteSidebarController.ts` — manages mobile panel state and navigation cleanup.
- `SiteMobileHeader.ts` — shows or hides the mobile header after scroll-direction thresholds, with keyboard-focus reveal.
- `siteSidebar.inline.ts` — connects both controllers on Quartz navigation.
- `siteSidebarResources.ts` — exposes the browser script to Quartz's resource collector.
- `SiteSidebarFrame.test.tsx`, `SiteSidebarController.test.mjs` — check frame placement and mobile interaction behavior.

## Decisions and nuances
- `quartz.ts` registers the frame and script resources; `quartz.config.yaml` selects the frame for content, Bases, and 404 pages. The frame includes the shared icon sprite from `custom-features/icons/`.
- Quartz's `header` slot supplies the single sidebar top; `left` supplies panel content. Article title and metadata remain in `beforeBody`. On mobile the header moves independently of the panel; full-screen interfaces should live outside its transformed region.
- Keep the 800px breakpoint aligned with Quartz's mobile layout and the sidebar controller. The backdrop is visual only. Escape leaves an active Search open; Search detection depends on its `.search-container.active` markup.
- The floating-controls feature supplies the mobile toggle even when the panel has no components. The sidebar controller owns its open state and `aria-expanded`; the toggle animates three catalog icon parts between menu and close shapes. On mobile, the panel starts hidden to avoid a layout shift, so navigation requires the sidebar script. Its color is deliberately more transparent than the old panel, with blur supplied by the backdrop.
