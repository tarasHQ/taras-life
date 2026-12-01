/** Checks fold boundaries and integration with Markdown and Quartz transclusions. */
import assert from "node:assert/strict"
import test from "node:test"
import { ObsidianFlavoredMarkdown } from "@quartz-community/obsidian-flavored-markdown"
import { fromHtml } from "hast-util-from-html"
import { toHtml } from "hast-util-to-html"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { VFile } from "vfile"
import { transformPageContent } from "../../quartz/components/renderPage.tsx"
import { siteObsidianComments } from "../obsidian-comments/siteObsidianComments.ts"
import { siteFolding } from "./siteFolding.ts"
import { siteFoldingTree } from "./siteFoldingTree.ts"

/** Finds descendant elements matching a predicate. */
function elements(node, predicate) {
  return [
    ...(node.type === "element" && predicate(node) ? [node] : []),
    ...(node.children ?? []).flatMap((child) => elements(child, predicate)),
  ]
}

/** Finds descendants with a given CSS class. */
function byClass(node, name) {
  return elements(node, (element) => element.properties.className?.includes(name))
}

/** Parses a fragment and adds folding. */
function fold(html) {
  const root = fromHtml(html, { fragment: true })
  siteFoldingTree(root)
  return root
}

/** Runs the actual Obsidian and site-comment processing stages. */
async function renderNote(source) {
  const obsidian = ObsidianFlavoredMarkdown({
    comments: true,
    foldHeadings: false,
    foldLists: false,
  })
  const comments = siteObsidianComments()
  const context = { allSlugs: ["test"] }
  const file = new VFile({ value: source })
  file.data.slug = "test"
  const markdown = unified()
    .use(remarkParse)
    .use(obsidian.markdownPlugins(context))
    .use(comments.markdownPlugins(context))
  const tree = await markdown.run(markdown.parse(file), file)
  return unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(obsidian.htmlPlugins(context))
    .run(tree, file)
}

/** Makes a Quartz page transclusion, optionally selecting a section or block. */
function embed(target, block) {
  return {
    type: "element",
    tagName: "blockquote",
    properties: { className: ["transclude"], ...(block ? { dataBlock: block } : {}) },
    children: [
      {
        type: "element",
        tagName: "a",
        properties: { href: `./${target}`, "data-slug": target, className: ["transclude-inner"] },
        children: [{ type: "text", value: target }],
      },
    ],
  }
}

test("groups wrapped and unwrapped headings at their proper boundaries", () => {
  const root = fold(
    '<div class="el-h2"><h2>Parent<span data-fold-marker></span></h2></div><div class="el-p"><p>Intro</p></div><h3>Child</h3><p>Nested</p><div class="el-h2"><h2>Next</h2></div><p>Next body</p>',
  )
  const [parentWrapper, parentBody, nextWrapper, nextBody] = root.children.filter(
    (node) => node.type === "element",
  )
  const parent = elements(parentWrapper, (node) => node.tagName === "h2")[0]
  assert.equal(byClass(parent, "fold-toggle")[0].properties.ariaExpanded, "false")
  assert.equal(parentBody.properties.hidden, "until-found")
  assert.equal(byClass(parentBody, "fold-toggle")[0].properties.ariaExpanded, "true")
  assert.match(toHtml(parentBody), /Nested/)
  assert.doesNotMatch(toHtml(parentBody), /Next body/)
  assert.match(toHtml(nextWrapper), /Next/)
  assert.match(toHtml(nextBody), /Next body/)
  assert.equal(elements(root, (node) => Object.hasOwn(node.properties, "dataFoldMarker")).length, 0)
  assert.match(toHtml(parent), /href="#site-icon-fold-chevron"/)
})

test("list folds retain nested independent state and support task and heading labels", () => {
  const root = fold(
    '<ul><li>Parent<strong><span data-fold-marker></span></strong><ul><li>Child<ul><li>Leaf</li></ul></li></ul></li><li><p><input type="checkbox">Task<span data-fold-marker></span></p><p>More</p></li><li><h4>Heading</h4><p>Body</p></li><li>Alone</li></ul>',
  )
  const items = elements(root, (node) => node.tagName === "li")
  const [parent, child, , task, heading, alone] = items
  assert.equal(byClass(parent, "fold-toggle-list")[0].properties.ariaExpanded, "false")
  assert.equal(byClass(child, "fold-toggle-list")[0].properties.ariaExpanded, "true")
  assert.equal(byClass(task, "fold-list-content")[0].properties.hidden, "until-found")
  assert.equal(byClass(heading, "fold-toggle").length, 1)
  assert.equal(byClass(alone, "fold-toggle").length, 0)
  assert.equal(byClass(parent, "fold-list-guide").length, 2)
})

test("ignores ineligible markers, preserves ordinary content, and retains non-text list controls", () => {
  const root = fold(
    '<h2>Title<span data-fold-marker></span> later</h2><p>Body</p><ul><li><input type="checkbox"><span data-fold-marker></span><ul><li>Child</li></ul></li><li><blockquote>Quote<span data-fold-marker></span></blockquote><p>More</p></li></ul>',
  )
  const controls = byClass(root, "fold-toggle")
  assert.equal(controls.length, 3)
  assert.ok(controls.every((button) => button.properties.ariaExpanded === "true"))
  assert.equal(byClass(root, "fold-list-item-block").length, 1)
  assert.doesNotMatch(toHtml(root), /data-fold-marker/)
  assert.match(toHtml(root), /Quote/)
})

test("actual comment markers drive folds while code and visible comments remain content", async () => {
  const root = await renderNote(
    "# Parent **%% fold %%**\n\nText %% ordinary %%\n\n- List %% fold %%\n  - Child\n\n## Open %% fold %% later\n\n`%% fold %%`\n",
  )
  siteFoldingTree(root)
  const headings = elements(root, (node) => /^h[1-6]$/.test(node.tagName))
  assert.equal(byClass(headings[0], "fold-toggle")[0].properties.ariaExpanded, "false")
  assert.equal(byClass(headings[1], "fold-toggle")[0].properties.ariaExpanded, "true")
  const list = elements(root, (node) => node.tagName === "li")[0]
  assert.equal(byClass(list, "fold-toggle-list")[0].properties.ariaExpanded, "false")
  assert.equal(byClass(root, "obsidian-comment").length, 1)
  assert.match(toHtml(root), /%% fold %%/)
  assert.equal(elements(root, (node) => Object.hasOwn(node.properties, "dataFoldMarker")).length, 0)
})

test("Obsidian bullet decorations do not hide list heading labels or their fold markers", async () => {
  const root = await renderNote(
    "- ### Polishing\n  - #### IDEAS\n    - ###### SEO - Worth to research %% fold %%\n      - Just placeholder\n- ### Doing Now\n  - Why? %% fold %%\n    - Explanation\n",
  )
  siteFoldingTree(root)

  const headings = elements(root, (node) => /^h[1-6]$/.test(node.tagName))
  const [polishing, ideas, seo, doingNow] = headings
  for (const heading of [polishing, ideas, seo, doingNow]) {
    const item = elements(root, (node) => node.tagName === "li").find((node) =>
      node.children.includes(heading),
    )
    assert.ok(item, "the heading must remain a direct child of its list item")
    assert.ok(
      item.children.some(
        (node) =>
          node.type === "element" &&
          node.tagName === "span" &&
          node.properties.className?.includes("list-bullet"),
      ),
    )
    assert.equal(byClass(heading, "fold-toggle-list").length, 1)
    const body = item.children.find(
      (node) => node.type === "element" && node.properties.className?.includes("fold-list-content"),
    )
    assert.ok(body)
    assert.equal(elements(body, (node) => node === heading).length, 0)
    assert.equal(body.properties.hidden, heading === seo ? "until-found" : undefined)
    assert.equal(
      byClass(heading, "fold-toggle-list")[0].properties.ariaExpanded,
      heading === seo ? "false" : "true",
    )
  }
  const ordinary = elements(root, (node) => node.tagName === "li").find((node) =>
    node.children.some((child) => child.type === "text" && child.value.includes("Why?")),
  )
  assert.ok(ordinary)
  assert.equal(byClass(ordinary, "fold-list-content")[0].properties.hidden, "until-found")
  assert.doesNotMatch(toHtml(root), /data-fold-marker/)
})

test("Quartz applies folding after repeated and section transclusions without changing source trees", () => {
  const target = fromHtml(
    '<div class="el-h2"><h2 id="intro">Intro<span data-fold-marker></span></h2></div><div class="el-p"><p>Body</p></div><div class="el-h2"><h2 id="next">Next</h2></div><div class="el-p"><p>Other</p></div>',
    { fragment: true },
  )
  const source = {
    type: "root",
    children: [embed("target"), embed("target"), embed("target", "#intro")],
  }
  const beforeTarget = structuredClone(target)
  const beforeSource = structuredClone(source)
  const cfg = { locale: "en-US" }
  const data = {
    tree: source,
    cfg,
    allFiles: [{ slug: "target", htmlAst: target, frontmatter: { title: "Target", tags: [] } }],
  }
  const after = siteFolding().renderTransforms({}).after
  const result = transformPageContent(cfg, "current", data, {
    before: [],
    treeTransforms: [],
    after,
  })
  const views = byClass(result, "markdown-preview-view")
  assert.equal(views.length, 3)
  for (const view of views) {
    const heading = elements(view, (node) => node.tagName === "h2")[0]
    assert.equal(byClass(heading, "fold-toggle")[0].properties.ariaExpanded, "false")
    assert.equal(byClass(view, "fold-content")[0].properties.hidden, "until-found")
  }
  const ids = views.map((view) => elements(view, (node) => node.tagName === "h2")[0].properties.id)
  assert.equal(new Set(ids).size, 3)
  assert.doesNotMatch(toHtml(views[2]), /Other/)
  assert.deepEqual(target, beforeTarget)
  assert.deepEqual(source, beforeSource)
})
