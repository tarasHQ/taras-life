/** Checks app metadata links and manifest URLs across site paths. */
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import test from "node:test"
import { render } from "preact-render-to-string"
import type { BuildCtx } from "../../quartz/util/ctx"
import { isFullSlug } from "../../quartz/util/path"
import { siteAppHeadLinks } from "./siteAppHeadLinks"

const colors = {
  light: "",
  lightgray: "",
  gray: "",
  darkgray: "",
  dark: "",
  secondary: "",
  tertiary: "",
  highlight: "",
  textHighlight: "",
}

/** Creates the build context needed by the app metadata provider. */
function appMetadataContext(serving: boolean): BuildCtx {
  return {
    buildId: "test",
    argv: {
      directory: "content",
      verbose: false,
      output: "public",
      serve: serving,
      watch: false,
      port: 8080,
      wsPort: 3001,
    },
    cfg: {
      configuration: {
        pageTitle: "test",
        enableSPA: true,
        enablePopovers: true,
        analytics: null,
        ignorePatterns: [],
        baseUrl: "example.com/site",
        locale: "en-US",
        theme: {
          typography: { header: "", body: "", code: "" },
          cdnCaching: false,
          colors: { lightMode: colors, darkMode: colors },
          fontOrigin: "local",
        },
      },
      plugins: { transformers: [], filters: [], emitters: [] },
    },
    allSlugs: [],
    allFiles: [],
    incremental: false,
    virtualPages: [],
  }
}

test("app metadata provider emits links for root, nested, and 404 pages", () => {
  const resources = siteAppHeadLinks().externalResources?.(appMetadataContext(false))
  assert.ok(resources?.additionalHead)
  assert.equal(resources.additionalHead.length, 2)

  for (const [slug, pageUrl] of [
    ["index", "https://example.com/site/"],
    ["notes/example", "https://example.com/site/notes/example"],
    ["404", "https://example.com/site/missing/deep"],
  ]) {
    assert.ok(isFullSlug(slug))
    const links = resources.additionalHead.map((resource) => {
      assert.ok(typeof resource === "function")
      return render(resource({ slug }))
    })
    const apple = /<link rel="apple-touch-icon" href="([^"]+)"\s*\/?\s*>/.exec(links[0])
    const manifest = /<link rel="manifest" href="([^"]+)"\s*\/?\s*>/.exec(links[1])
    assert.ok(apple)
    assert.ok(manifest)
    assert.equal(new URL(apple[1], pageUrl).pathname, "/site/static/apple-touch-icon.png")
    assert.equal(new URL(manifest[1], pageUrl).pathname, "/site/static/site.webmanifest")
  }

  const serveResources = siteAppHeadLinks().externalResources?.(appMetadataContext(true))
  assert.ok(serveResources?.additionalHead)
  const slug = "404"
  assert.ok(isFullSlug(slug))
  for (const resource of serveResources.additionalHead) {
    assert.ok(typeof resource === "function")
    assert.match(render(resource({ slug })), /href="\/static\//)
  }
  assert.ok(existsSync("quartz/static/apple-touch-icon.png"))
})

test("manifest launches at the site root and references existing local icons", () => {
  const manifest: unknown = JSON.parse(readFileSync("quartz/static/site.webmanifest", "utf8"))
  assert.ok(manifest && typeof manifest === "object")
  assert.ok("start_url" in manifest && typeof manifest.start_url === "string")
  assert.ok("scope" in manifest && typeof manifest.scope === "string")
  assert.ok("icons" in manifest && Array.isArray(manifest.icons) && manifest.icons.length > 0)

  const manifestUrl = "https://example.com/site/static/site.webmanifest"
  for (const path of [manifest.start_url, manifest.scope]) {
    assert.equal(new URL(path, manifestUrl).pathname, "/site/")
  }
  for (const icon of manifest.icons) {
    const entry: unknown = icon
    assert.ok(entry && typeof entry === "object" && "src" in entry)
    assert.ok(typeof entry.src === "string")
    const iconUrl = new URL(entry.src, manifestUrl)
    assert.equal(iconUrl.origin, "https://example.com")
    assert.ok(iconUrl.pathname.startsWith("/site/static/"))
    assert.ok(existsSync(`quartz${decodeURIComponent(iconUrl.pathname.slice("/site".length))}`))
  }
})
