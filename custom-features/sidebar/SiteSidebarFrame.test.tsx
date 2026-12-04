/** Checks the site frame's placement of Quartz page slots. */
import assert from "node:assert/strict"
import test from "node:test"
import type { Root } from "hast"
import { render } from "preact-render-to-string"
import type { QuartzComponentProps } from "../../quartz/components/types"
import type { BuildCtx } from "../../quartz/util/ctx"
import { SiteSidebarFrame } from "./SiteSidebarFrame"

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

/** Creates the component data required to render sample frame slots. */
function sidebarFrameComponentData(): QuartzComponentProps {
  const ctx: BuildCtx = {
    buildId: "test",
    argv: {
      directory: "content",
      verbose: false,
      output: "public",
      serve: false,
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
  const tree: Root = { type: "root", children: [] }
  return {
    ctx,
    cfg: ctx.cfg.configuration,
    externalResources: { css: [], js: [], additionalHead: [] },
    fileData: {},
    children: [],
    tree,
    allFiles: [],
  }
}

test("site frame keeps sidebar regions separate and renders the remaining page slots", () => {
  const html = render(
    SiteSidebarFrame.render({
      componentData: sidebarFrameComponentData(),
      head: () => null,
      header: [() => <span>Top control</span>],
      left: [() => <span>Panel navigation</span>],
      beforeBody: [() => <span>Article title</span>],
      pageBody: () => <article>Article body</article>,
      afterBody: [() => <span>After article</span>],
      right: [() => <span>Right widget</span>],
      footer: [() => <footer>Footer content</footer>],
      sidebars: { left: "static", right: "scroll" },
    }),
  )

  assert.match(html, /class="left sidebar" data-sidebar-mode="static"/)
  assert.match(html, /class="left-sidebar-top"><span>Top control<\/span><\/div>/)
  assert.match(
    html,
    /class="left-sidebar-panel" id="site-sidebar-panel"><span>Panel navigation<\/span><\/div>/,
  )
  assert.match(html, /class="left-sidebar-backdrop"/)
  assert.match(
    html,
    /class="site-floating-button left-sidebar-toggle" aria-label="Toggle navigation"/,
  )
  assert.match(html, /<\/aside>.*class="site-search-overlay" hidden/)
  assert.equal((html.match(/class="site-search-overlay"/g) ?? []).length, 1)
  assert.equal((html.match(/id="site-icon-sidebar-menu"/g) ?? []).length, 1)
  assert.equal((html.match(/id="site-icon-sidebar-close"/g) ?? []).length, 1)
  assert.equal((html.match(/href="#site-icon-sidebar-toggle-line"/g) ?? []).length, 3)
  assert.match(html, /class="left-sidebar-toggle-line top"/)
  assert.match(html, /class="left-sidebar-toggle-line middle"/)
  assert.match(html, /class="left-sidebar-toggle-line bottom"/)
  assert.match(html, /class="popover-hint"><span>Article title<\/span><\/div>/)
  assert.match(html, /<article>Article body<\/article><hr data-article-end/)
  assert.match(html, /href="#site-icon-scroll-up"/)
  assert.match(html, /href="#site-icon-scroll-down"/)
  assert.match(html, /class="page-footer"><span>After article<\/span><\/div>/)
  assert.match(html, /class="right sidebar" data-sidebar-mode="scroll"><span>Right widget/)
  assert.match(html, /<footer>Footer content<\/footer>/)
})

test("site frame provides mobile controls even when the panel has no components", () => {
  const html = render(
    SiteSidebarFrame.render({
      componentData: sidebarFrameComponentData(),
      head: () => null,
      header: [],
      left: [],
      beforeBody: [],
      pageBody: () => <article>Article body</article>,
      afterBody: [],
      right: [],
      footer: [],
    }),
  )

  assert.match(html, /class="left-sidebar-panel"/)
  assert.match(html, /class="left-sidebar-backdrop"/)
  assert.match(
    html,
    /class="site-floating-button left-sidebar-toggle" aria-label="Toggle navigation"/,
  )
})
