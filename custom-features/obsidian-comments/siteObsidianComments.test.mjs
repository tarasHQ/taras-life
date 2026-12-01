/** Checks visible comments through the installed Obsidian Markdown and HTML plugins. */
import assert from "node:assert/strict"
import test from "node:test"
import { ObsidianFlavoredMarkdown } from "@quartz-community/obsidian-flavored-markdown"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { VFile } from "vfile"
import { siteObsidianComments } from "./siteObsidianComments.ts"

/** Processes a note through the Obsidian plugin and the site comment transformer. */
async function renderCommentNote(source) {
  const obsidian = ObsidianFlavoredMarkdown({ comments: true })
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

/** Finds HTML elements recursively. */
function elements(node, predicate) {
  return [
    ...(node.type === "element" && predicate(node) ? [node] : []),
    ...(node.children ?? []).flatMap((child) => elements(child, predicate)),
  ]
}

/** Returns visible comment wrappers in an HTML tree. */
function commentElements(tree) {
  return elements(tree, (node) => node.properties.className?.includes("obsidian-comment"))
}

test("inline comments retain their content and inline formatting", async () => {
  const tree = await renderCommentNote(
    "Before %% **bold** and [link](https://example.com) %% after",
  )
  const comments = commentElements(tree)
  assert.equal(comments.length, 1)
  assert.equal(comments[0].tagName, "span")
  assert.equal(elements(comments[0], (node) => node.tagName === "strong").length, 1)
  assert.equal(elements(comments[0], (node) => node.tagName === "a").length, 1)
  assert.doesNotMatch(JSON.stringify(comments[0]), /%%/)
})

test("standalone comments preserve multiline content interpreted by the parser", async () => {
  const tree = await renderCommentNote("%%\n## Heading in comment\n\n- Item in comment\n%%")
  const comments = commentElements(tree)
  assert.equal(comments.length, 1)
  assert.equal(comments[0].tagName, "div")
  const commentTree = JSON.stringify(comments[0])
  assert.match(commentTree, /## Heading in comment/)
  assert.match(commentTree, /- Item in comment/)
  assert.equal(elements(comments[0], (node) => node.tagName === "h2").length, 0)
  assert.equal(elements(comments[0], (node) => node.tagName === "ul").length, 0)
})

test("only the exact closed marker becomes a marker; code and near matches remain content", async () => {
  const tree = await renderCommentNote(
    "# Heading %% fold %%\n\n%%fold%% and %% fold  %%\n\n`%% fold %%`\n\n```text\n%% fold %%\n```",
  )
  const markers = elements(tree, (node) => Object.hasOwn(node.properties, "dataFoldMarker"))
  assert.equal(markers.length, 1)
  assert.deepEqual(markers[0].children, [])
  assert.equal(commentElements(tree).length, 2)
  assert.match(JSON.stringify(tree), /%% fold %%/)
})

test("an unclosed standalone comment preserves its parsed body", async () => {
  const tree = await renderCommentNote("%%\nUnclosed comment body")
  const comments = commentElements(tree)
  assert.equal(comments.length, 1)
  assert.match(JSON.stringify(comments[0]), /Unclosed comment body/)
})
