/** Checks rendered Explorer links, shared icon references, and current-section highlighting. */
import assert from "node:assert/strict"
import test from "node:test"
import { fromHtml } from "hast-util-from-html"
import type { Element, Root } from "hast"
import { render } from "preact-render-to-string"
import type { QuartzComponentProps } from "../../quartz/components/types"
import type { QuartzPluginData } from "../../quartz/plugins/vfile"
import type { BuildCtx } from "../../quartz/util/ctx"
import { isFilePath, isFullSlug, resolveRelative, slugifyFilePath } from "../../quartz/util/path"
import { SiteExplorer } from "./SiteExplorer"

// ============================================================================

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

const files = [
  page("A/_A.md", "Alpha & <one>", undefined, "elsewhere/landing"),
  page("B/_B.md", "Beta"),
  page("C/_C.md", "Gamma", "stone"),
  page("D/_D.md", "Invalid", "bad"),
  page("index.md", "", "house"),
]

test("renders ordered published links and shared icons with Explorer-specific fallbacks", () => {
  const current = page("A/nested/note.md")
  const tree = output(current)
  const links = elements(tree, "a")
  assert.equal(elements(tree, "ul").length, 1)
  assert.deepEqual(links.map(text), ["Alpha & <one>", "Beta", "Gamma", "Invalid", "Home"])
  assert.ok(current.slug && files[0].slug && files[4].slug)
  assert.equal(links[0].properties.href, resolveRelative(current.slug, files[0].slug))
  assert.equal(links[4].properties.href, resolveRelative(current.slug, files[4].slug))
  assert.deepEqual(
    elements(tree, "use").map((node) => node.properties.href),
    [
      "#site-icon-folder-closed",
      "#site-icon-folder-closed",
      "#site-icon-stone",
      "#site-icon-house",
    ],
  )
  assert.equal(elements(links[3], "svg").length, 0)
  assert.equal(elements(tree, "symbol").length, 0)
})

test("highlights by source folder and identifies Home only by its root source path", () => {
  const cases: [QuartzPluginData, string][] = [
    [page("A/_A.md"), "Alpha & <one>"],
    [page("A/deep/note.md"), "Alpha & <one>"],
    [page("A/view.base"), "Alpha & <one>"],
    [page("a/note.md"), "Alpha & <one>"],
    [page("AB/note.md"), ""],
    [page("index.md"), "Home"],
    [page("other.md"), ""],
    [{ slug: files[0].slug }, ""],
  ]
  for (const [current, expected] of cases) {
    const active = elements(output(current), "li").filter((node) =>
      node.properties.className?.includes("is-current"),
    )
    assert.equal(active.length, expected ? 1 : 0)
    if (expected) assert.equal(text(active[0]), expected)
  }
})

test("404 links use the local root or configured production base path", () => {
  const slug = "404"
  assert.ok(isFullSlug(slug))
  const current = { slug }
  const serveLinks = elements(output(current, true), "a")
  const productionLinks = elements(output(current), "a")
  assert.equal(serveLinks[0].properties.href, "/elsewhere/landing")
  assert.equal(serveLinks[4].properties.href, "/")
  assert.equal(productionLinks[0].properties.href, "/blog/elsewhere/landing")
  assert.equal(productionLinks[4].properties.href, "/blog/")
  assert.equal(elements(output(current, false, "example.com"), "a")[4].properties.href, "/")
})

// ============================================================================
// Local Functions

/** Builds a processed-page fixture with validated source and published paths. */
function page(source: string, title = "", icon?: unknown, published?: string): QuartzPluginData {
  assert.ok(isFilePath(source))
  const slug = published ?? slugifyFilePath(source)
  assert.ok(isFullSlug(slug))
  return {
    relativePath: source,
    slug,
    frontmatter: { title, ...(icon === undefined ? {} : { icon }) },
  }
}

/** Renders an Explorer using the component data needed by the page renderer. */
function output(current: QuartzPluginData, serve = false, baseUrl = "example.com/blog"): Root {
  const ctx: BuildCtx = {
    buildId: "explorer-test",
    argv: {
      directory: "content",
      output: "public",
      verbose: false,
      serve,
      watch: false,
      port: 0,
      wsPort: 0,
    },
    cfg: {
      configuration: {
        pageTitle: "test",
        enableSPA: false,
        enablePopovers: false,
        analytics: null,
        ignorePatterns: [],
        locale: "en-US",
        baseUrl,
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
  const tree: Root = { type: "root", children: [] }
  const props: QuartzComponentProps = {
    ctx,
    cfg: ctx.cfg.configuration,
    externalResources: { css: [], js: [], additionalHead: [] },
    fileData: current,
    children: [],
    tree,
    allFiles: files,
  }
  return fromHtml(render(<SiteExplorer {...props} />), { fragment: true })
}

/** Finds descendant elements with a given tag. */
function elements(root: Root | Element, tag: string): Element[] {
  return root.children.flatMap((child) =>
    child.type === "element"
      ? [...(child.tagName === tag ? [child] : []), ...elements(child, tag)]
      : [],
  )
}

/** Collects text from an element and its descendants. */
function text(node: Root | Element): string {
  return node.children
    .map((child) =>
      child.type === "text" ? child.value : child.type === "element" ? text(child) : "",
    )
    .join("")
}
