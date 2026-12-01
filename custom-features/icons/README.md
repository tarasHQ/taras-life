# custom-features/icons/

## Why it exists?
- Keeps registered icon shapes and their drawing styles in one site-owned catalog, shared by independent features.

## Module map
- `siteIconCatalog.tsx` — registered Lucide and custom icons, plus validation of names from external data.
- `SiteIconSprite.tsx` — renders each registered shape once in the page.
- `SiteIcon.tsx` — renders a decorative reference to a registered shape.
- `SiteIcon.test.tsx` — checks the catalog, sprite, references, and drawing styles.

## Decisions and nuances
- The site-sidebar frame inserts one sprite containing the complete registered subset, even when a page uses only some icons. Other frames must insert a sprite themselves.
- Register a Lucide icon or a custom definition in the catalog before using its site name. Custom definitions include their own viewBox and drawing attributes; Lucide definitions use Lucide's outline defaults. Features control dimensions, spacing, and inherited color. The `sidebar-toggle-line` entry is an icon part used three times to animate the sidebar toggle.
- `SiteIcon` is for decorative build-time icons. Consumers validate metadata with `isSiteIconName` and choose their own fallback policy. Browser scripts cannot directly use this Preact component; they must reference a registered `site-icon-<name>` symbol and handle navigation lifecycle appropriately.
- Avoid duplicate `site-icon-` IDs in page content. Changes to Lucide can affect icon appearance; retain its license notices when distributing copies.
