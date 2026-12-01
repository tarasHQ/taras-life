---
status: implemented
state: condensed
---

[← PLAN](../_plan_006.md)

## Description

Restore the site's flat Explorer and responsive navigation using site-owned components, a frame and a shared icon catalog rather than extending Quartz core with sidebar-specific regions.

## Implementation Summary

- **Frame and placement** — `custom-features/sidebar/` supplies `SiteSidebarFrame`; `quartz.ts` registers it and its browser resources, and `quartz.config.yaml` selects it for content, Bases and 404. Quartz's `header` slot becomes the sidebar top for page title, Search and the standard theme toggle; `left` becomes the navigation/widgets panel, while article title and metadata stay in `beforeBody`. This reuses existing slots but means a future independent article header may need a different convention.
- **Responsive behavior** — The desktop sidebar stays visible. On mobile, the sticky top and separate panel use a floating toggle and visual blurred backdrop; backdrop clicks are not required to close the panel. The panel resets on navigation and return to desktop; Escape leaves an active Search open. CSS and controller share the 800px breakpoint. Controls remain present for an empty panel, and the initially hidden mobile panel requires the sidebar script. Reduced-motion preferences suppress toggle animation.
- **Shared icons** — `custom-features/icons/` owns the registered Lucide/custom shapes and their drawing styles. The site-sidebar frame emits one sprite of the registered subset; `SiteIcon` and browser-rendered references use its symbols. Consumers own size, color and fallback policy. Any other frame using those references must provide the sprite; retain the Lucide and Feather license notices.
- **Flat Explorer** — `custom-features/explorer/` discovers root `index.md` and immediate-folder `_<folder>.md` entry pages case-insensitively. It uses processed titles with filename fallback, sorts section labels and puts Home last. Source folders determine the active section; published slugs determine destinations. Missing icon metadata uses `folder-closed`, while unregistered supplied names show no icon. The community nested Explorer remains disabled.
- **Wiring and limits** — `quartz.ts` appends Explorer to the configured shared left slot instead of rebuilding the slot; a page type that explicitly replaces its left slot must place Explorer deliberately. 404 links account for an arbitrarily deep missing URL. Watch-mode partial rebuilds can leave unchanged pages with stale entry metadata or destinations; a fresh build and reload updates them.

See the READMEs in `custom-features/sidebar/`, `custom-features/icons/` and `custom-features/explorer/` for current contracts and file maps.
