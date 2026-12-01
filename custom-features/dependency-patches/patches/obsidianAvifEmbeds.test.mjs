/** Checks Obsidian image embeds through the installed Markdown transformer. */
import assert from "node:assert/strict"
import test from "node:test"
import { ObsidianFlavoredMarkdown } from "@quartz-community/obsidian-flavored-markdown"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { VFile } from "vfile"

/** Runs an embed through the plugin's Markdown transformations. */
async function transformEmbed(markdown) {
  const plugin = ObsidianFlavoredMarkdown({ wikilinks: true })
  const processor = unified().use(remarkParse).use(plugin.markdownPlugins({}))
  const file = new VFile({ value: markdown })
  file.data.slug = "embed-test"
  return processor.run(processor.parse(file), file)
}

/** Collects nodes of a given type from a Markdown tree. */
function findNodes(node, type) {
  return [
    ...(node.type === type ? [node] : []),
    ...(node.children ?? []).flatMap((child) => findNodes(child, type)),
  ]
}

test("Obsidian image embeds support AVIF, uppercase AVIF, PNG, and dimensions", async () => {
  for (const source of ["![[image.avif]]", "![[image.AVIF]]", "![[image.png]]"]) {
    const images = findNodes(await transformEmbed(source), "image")
    assert.equal(images.length, 1, `${source} should produce one image`)
  }

  const images = findNodes(await transformEmbed("![[image.avif|Cover 320x200]]"), "image")
  assert.equal(images.length, 1)
  assert.equal(images[0].data?.hProperties?.alt, "Cover")
  assert.equal(String(images[0].data?.hProperties?.width), "320")
  assert.equal(String(images[0].data?.hProperties?.height), "200")
})

test("Obsidian note embeds remain transclusions", async () => {
  const tree = await transformEmbed("![[another-note]]")
  assert.equal(findNodes(tree, "image").length, 0)
  assert.match(JSON.stringify(tree), /transclude/)
})
