---
status: implemented
state: condensed
---

[← PLAN](../_plan_007.md)

# 03 — Site-Owned Search Window

## Outcome and design

- The site-owned Search replaces the community Search control with one window containing separate **Pages** and **Content** groups. Pages use the matcher in Step 02; Content uses Pagefind to identify candidate pages. Content results show plain-text excerpts and open the page without claiming to locate, scroll to, or highlight a passage. In-page search/navigation and optional previews or a side panel remain later work.
- The trigger is in the header; the sidebar frame places the overlay outside the transformed mobile header. Search loads its page list and Pagefind on demand for trimmed queries of at least three characters. Below that threshold it clears the groups and shows the prompt. Search uses a 50 ms debounce, counts results, and displays batches of 30; further batches load by scrolling or keyboard, with Pagefind result details loaded as needed.
- Previous results remain visible while the next query runs; groups update independently and stale asynchronous responses are ignored. A failed group clears and exposes Retry; actual recovery from each failure mode, especially browser module-import failures, needs verification. Result text is rendered as text, and navigation uses links compatible with Quartz's SPA.
- Query state is retained in memory across closing and Quartz navigation. The button displays the trimmed query and reopening selects it. Ctrl/Cmd+K toggles Search; Escape, the close control, and outside click close it. The document is scroll-locked while open; result lists scroll independently.
- Arrow keys move through results and switch groups, retaining each group's last focused result until its results are replaced. Keyboard movement requests further batches, focuses without automatic page scrolling and adjusts the relevant list to reveal the target. Focus restoration on close uses `preventScroll`. The window grows up to available height, with a 30% Pages / 70% Content list-space split and no unused-space sharing; mobile behavior still needs checking.

## Verification and follow-up

- The user reported `npm run check`, `npm test`, and `npx quartz build` passing after the initial implementation, and said Search worked in a browser. The report did not establish which groups, links, keyboard interactions, mobile behavior, errors, or SPA cases were exercised. It does not verify later special-character, threshold, pagination, focus, sizing, or keyboard-scrolling changes.
- **User priority:** improve the overall visual styling through discussion and iteration, one issue at a time. This implemented/condensed record documents existing functionality, not approval of its appearance or completion of the wider Search stage.
- Browser-check both groups and their destinations; keyboard navigation and remembered positions; scrolling and keyboard across batch boundaries; counts; close/focus and page position; fast typing and stale responses; retry and independent failures; reopening and SPA navigation; mobile sizing, touch and independent scrolling. Root-relative Pagefind URLs were observed separately, but their destinations were not confirmed.
- Conduct a focused review of current code and tests for asynchronous races, retry/import failures, incremental loading, cleanup, safe rendering, focus, keyboard and URL/base-path handling. The Search README references a matcher test file not found at its documented path; current direct controller-test coverage is not established by the earlier reports.

## Related files

- `custom-features/search/README.md`, `SiteSearchButton.tsx`, `SiteSearchWindow.tsx`, `SiteSearchController.ts`, `siteSearch.inline.ts`, `siteSearch.scss` — Search module and integration.
- `custom-features/sidebar/README.md`, `SiteSidebarFrame.tsx`, `SiteSidebarController.ts` — overlay placement and sidebar interaction.
- `quartz.ts`, `quartz.config.yaml`, `quartz/styles/custom.scss`, `package.json`, `package-lock.json` — registration, configuration, styles and dependencies. Preserve user edits to the disabled community Search configuration.
