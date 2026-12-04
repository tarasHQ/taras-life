/** Renders the Search window outside the moving mobile header. */
import type { JSX } from "preact"

// ============================================================================

/** Provides the Search input, result groups, and retryable error state. */
export function SiteSearchWindow(): JSX.Element {
  return (
    <div class="site-search-overlay" hidden>
      <section class="site-search-window" aria-label="Search">
        <div class="site-search-input-row">
          <input
            class="site-search-input"
            type="search"
            placeholder="Search titles, paths and content"
            aria-label="Search titles, paths and content"
            autocomplete="off"
          />
          <button type="button" class="site-search-close" aria-label="Close Search">
            ×
          </button>
        </div>
        <p class="site-search-prompt">Enter at least 3 characters to search.</p>
        <div class="site-search-errors" hidden>
          <p class="site-search-error-message" />
          <button type="button" class="site-search-retry">
            Retry
          </button>
        </div>
        <div class="site-search-groups" hidden>
          <section class="site-search-group" data-group="pages">
            <h2>
              Pages
              <span class="site-search-count" />
            </h2>
            <div class="site-search-results" />
          </section>
          <section class="site-search-group" data-group="content">
            <h2>
              Content
              <span class="site-search-count" />
            </h2>
            <div class="site-search-results" />
          </section>
        </div>
        <p class="site-search-hints">↑↓ navigate · ←→ switch groups · Enter open · Esc close</p>
      </section>
    </div>
  )
}
