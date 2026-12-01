/** Checks the shared icon catalog, sprite, and references. */
import assert from "node:assert/strict"
import test from "node:test"
import { render } from "preact-render-to-string"
import { SiteIcon } from "./SiteIcon"
import { SiteIconSprite } from "./SiteIconSprite"
import { isSiteIconName, siteIconCatalog } from "./siteIconCatalog"

// ============================================================================

test("the sprite defines each registered icon once with its own drawing styles", () => {
  const html = render(<SiteIconSprite />)
  for (const name of Object.keys(siteIconCatalog)) {
    assert.equal(html.split(`id="site-icon-${name}"`).length - 1, 1, name)
  }
  assert.match(
    html,
    /id="site-icon-stone"[^>]*><g fill="none" stroke="currentColor" stroke-width="2"/,
  )
  assert.match(
    html,
    /id="site-icon-sidebar-menu"[^>]*><g fill="none" stroke="currentColor" stroke-width="2"/,
  )
  assert.match(html, /M4 6h16M4 12h16M4 18h16/)
  assert.match(
    html,
    /id="site-icon-sidebar-toggle-line"[^>]*><path d="M4 12h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/,
  )
})

test("multiple references reuse one definition and metadata accepts only registered names", () => {
  const html = render(
    <>
      <SiteIconSprite />
      <SiteIcon name="house" />
      <SiteIcon name="house" />
    </>,
  )
  assert.equal(html.split('id="site-icon-house"').length - 1, 1)
  assert.equal(html.split('href="#site-icon-house"').length - 1, 2)
  assert.equal(isSiteIconName("house"), true)
  for (const invalid of ["missing", "toString", "__proto__", "", null, false]) {
    assert.equal(isSiteIconName(invalid), false)
  }
})
