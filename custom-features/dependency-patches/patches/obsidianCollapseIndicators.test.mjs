/** Checks that the Obsidian plugin does not generate vendored folding indicators. */
import assert from "node:assert/strict"
import test from "node:test"
import { ObsidianFlavoredMarkdown } from "@quartz-community/obsidian-flavored-markdown"
import { toHtml } from "hast-util-to-html"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { VFile } from "vfile"

/** Runs Markdown and HTML transformations through the installed Obsidian plugin. */
async function renderObsidian(markdown, options) {
  const plugin = ObsidianFlavoredMarkdown(options)
  const markdownProcessor = unified().use(remarkParse).use(plugin.markdownPlugins({}))
  const htmlProcessor = unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(plugin.htmlPlugins({}))
  const file = new VFile({ value: markdown })
  file.data.slug = "fold-indicator-test"
  const markdownTree = await markdownProcessor.run(markdownProcessor.parse(file), file)
  return toHtml(await htmlProcessor.run(markdownTree, file))
}

test("Obsidian headings and nested lists render without vendored collapse indicators", async () => {
  const markdown = "## Heading\n\nHeading content\n\n- Parent\n  - Child\n\n## Next heading\n"
  for (const options of [{}, { foldHeadings: true, foldLists: true }]) {
    const html = await renderObsidian(markdown, options)
    assert.match(html, /Heading content/)
    assert.match(html, /Next heading/)
    assert.match(html, /Parent/)
    assert.match(html, /Child/)
    assert.match(html, /<h2\b/)
    assert.match(html, /<ul\b/)
    assert.doesNotMatch(html, /heading-collapse-indicator|list-collapse-indicator/)
  }
})
