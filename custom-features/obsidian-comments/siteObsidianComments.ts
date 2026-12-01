/** Exposes parsed Obsidian comments and preserves exact fold markers for later rendering. */
import type { QuartzTransformerPluginInstance } from "@quartz-community/types"
import type { Node, Parent } from "unist"
import { visit } from "unist-util-visit"

/** Makes recognized Obsidian comments visible before later Markdown transforms run. */
export function siteObsidianComments(): QuartzTransformerPluginInstance {
  return {
    name: "SiteObsidianComments",
    markdownPlugins() {
      return [exposeObsidianComments]
    },
  }
}

// =============================================================================
// Local Functions
// =============================================================================

/** Replaces the dependency's empty HTML rendering hint with visible content or a fold marker. */
function exposeObsidianComments() {
  return (tree: Parent, file: { value: unknown }): void => {
    const source = String(file.value)
    visit(tree, (node, _index, parent) => {
      if (node.type !== "comment") return
      if (!isParsedComment(node)) {
        throw new Error(
          "Obsidian comment is missing its parsed content; check the Obsidian plugin configuration",
        )
      }

      const start = node.position?.start.offset
      const end = node.position?.end.offset
      const exactMarker =
        node.value === " fold " &&
        start !== undefined &&
        end !== undefined &&
        source.slice(start, end) === "%% fold %%"

      if (exactMarker) {
        node.value = ""
        node.children = []
        node.data = { hName: "span", hProperties: { dataFoldMarker: "" }, hChildren: [] }
        return
      }

      const block =
        parent?.type === "root" ||
        parent?.type === "blockquote" ||
        parent?.type === "listItem" ||
        parent?.type === "footnoteDefinition" ||
        parent?.type === "callout"
      node.data = {
        hName: block ? "div" : "span",
        hProperties: { className: ["obsidian-comment"] },
      }
    })
  }
}

/** Checks that a comment still has the body and children provided by the Obsidian parser. */
function isParsedComment(node: Node): node is Node & { value: string; children: Node[] } {
  return (
    "value" in node &&
    typeof node.value === "string" &&
    "children" in node &&
    Array.isArray(node.children)
  )
}

// =============================================================================
// Local Types
// =============================================================================
