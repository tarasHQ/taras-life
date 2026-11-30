/** Checks font preload destinations for ordinary pages and 404 responses. */
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import test from "node:test"
import { isFullSlug } from "../../quartz/util/path"
import { siteFontPreloadPaths } from "./siteFontPreloads"

test("font preloads resolve to the checked-in fonts on root and nested pages", () => {
  const files = [
    "atkinson-hyperlegible-next-latin-400-normal.woff2",
    "atkinson-hyperlegible-next-latin-600-normal.woff2",
    "jetbrains-mono-latin-400-normal.woff2",
  ]
  for (const file of files) assert.ok(existsSync(`quartz/static/fonts/${file}`), file)

  for (const [slug, pageUrl] of [
    ["index", "https://example.com/site/"],
    ["notes/example", "https://example.com/site/notes/example"],
  ]) {
    assert.ok(isFullSlug(slug))
    const urls = siteFontPreloadPaths(slug, "example.com/site", false).map(
      (path) => new URL(path, pageUrl).pathname,
    )
    assert.deepEqual(
      urls,
      files.map((file) => `/site/static/fonts/${file}`),
    )
  }
})

test("404 font preloads use the configured site path", () => {
  const slug = "404"
  assert.ok(isFullSlug(slug))
  const paths = siteFontPreloadPaths(slug, "example.com/site", false)
  assert.equal(paths.length, 3)
  for (const path of paths) {
    assert.ok(path.startsWith("/site/static/fonts/"), path)
  }
  for (const path of siteFontPreloadPaths(slug, undefined, false)) {
    assert.ok(path.startsWith("/static/fonts/"), path)
  }
  for (const path of siteFontPreloadPaths(slug, "example.com/site", true)) {
    assert.ok(path.startsWith("/static/fonts/"), path)
  }
})
