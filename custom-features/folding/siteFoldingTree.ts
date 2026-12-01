/** Adds independent heading and list folds to an expanded content tree. */
import type { Element, ElementContent, Root, RootContent } from "hast"
import { siteIconCatalog } from "../icons/siteIconCatalog"

// ============================================================================

const blockTags = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "div",
  "dl",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "ul",
])
const sectionContainers = new Set(["article", "aside", "blockquote", "div", "main", "section"])
const visibleWithoutChildren = new Set([
  "audio",
  "button",
  "canvas",
  "embed",
  "hr",
  "iframe",
  "img",
  "input",
  "math",
  "object",
  "progress",
  "svg",
  "textarea",
  "video",
])

// ============================================================================

/** Adds controls and regions after transclusions have been expanded. */
export function siteFoldingTree(root: Root): void {
  for (const child of root.children) {
    if (child.type === "element") walkElement(child, false)
  }
  if (root.children.every(isElementContent)) root.children = foldSections(root.children)
  removeMarkers(root)
}

// ============================================================================
// Local Functions
// ============================================================================

/** Distinguishes content fragments from a root containing a doctype. */
function isElementContent(node: RootContent): node is ElementContent {
  return node.type !== "doctype"
}

/** Returns the heading inside an Obsidian block wrapper, or the original node. */
function headingBlock(node: ElementContent): Element | undefined {
  if (node.type !== "element") return undefined
  if (/^h[1-6]$/.test(node.tagName)) return node
  if (node.tagName !== "div" || !hasClassMatching(node, /^el-h[1-6]$/)) return undefined
  const elements = node.children.filter((child) => child.type === "element")
  if (elements.length !== 1 || !/^h[1-6]$/.test(elements[0].tagName)) return undefined
  return elements[0]
}

/** Checks an element's class names against a pattern. */
function hasClassMatching(node: Element, pattern: RegExp): boolean {
  return (node.properties.className ?? []).some((value) => pattern.test(value))
}

/** Returns whether a node contributes content to a fold. */
function hasFoldContent(node: ElementContent): boolean {
  if (node.type === "comment") return false
  if (node.type === "text") return node.value.trim().length > 0
  if (node.type !== "element") return true
  if (node.tagName === "br" || isMarker(node)) return false
  return visibleWithoutChildren.has(node.tagName) || node.children.some(hasFoldContent)
}

/** Returns whether a node should be considered when locating a list label. */
function meaningful(node: ElementContent): boolean {
  if (
    node.type === "element" &&
    node.tagName === "span" &&
    node.children.length === 0 &&
    hasClassMatching(node, /^list-bullet$/)
  )
    return false
  return node.type !== "comment" && (node.type !== "text" || node.value.trim().length > 0)
}

/** Identifies the marker produced by the Obsidian comment transformer. */
function isMarker(node: ElementContent): boolean {
  return (
    node.type === "element" &&
    node.tagName === "span" &&
    (Object.hasOwn(node.properties, "dataFoldMarker") ||
      Object.hasOwn(node.properties, "data-fold-marker"))
  )
}

/** Finds the final meaningful label part through inline formatting. */
function lastLabelPart(nodes: ElementContent[]): "marker" | "other" | undefined {
  for (let index = nodes.length - 1; index >= 0; index--) {
    const node = nodes[index]
    if (isMarker(node)) return "marker"
    if (node.type === "comment") continue
    if (node.type === "text") {
      if (node.value.trim()) return "other"
      continue
    }
    if (node.type !== "element") return "other"
    if (node.tagName === "a" && node.properties.role === "anchor") continue
    const nested = lastLabelPart(node.children)
    if (nested) return nested
    if (visibleWithoutChildren.has(node.tagName) || node.tagName === "br") return "other"
  }
  return undefined
}

/** Excludes markers, checkbox-only labels, and heading decoration from real labels. */
function hasLabelContent(nodes: ElementContent[]): boolean {
  return nodes.some((node) => {
    if (isMarker(node) || node.type === "comment") return false
    if (node.type === "text") return node.value.trim().length > 0
    if (node.type !== "element") return true
    if (node.tagName === "a" && node.properties.role === "anchor") return false
    if (node.tagName === "input" && node.properties.type === "checkbox") return false
    return visibleWithoutChildren.has(node.tagName) || hasLabelContent(node.children)
  })
}

/** Builds a button referencing the site's shared chevron symbol. */
function foldButton(listItem: boolean, closed: boolean): Element {
  return {
    type: "element",
    tagName: "button",
    properties: {
      type: "button",
      className: listItem ? ["fold-toggle", "fold-toggle-list"] : ["fold-toggle"],
      ariaExpanded: closed ? "false" : "true",
      ariaLabel: closed ? "Expand section" : "Collapse section",
    },
    children: [
      {
        type: "element",
        tagName: "svg",
        properties: {
          viewBox: siteIconCatalog["fold-chevron"].viewBox,
          ariaHidden: "true",
          focusable: "false",
        },
        children: [
          {
            type: "element",
            tagName: "use",
            properties: { href: "#site-icon-fold-chevron" },
            children: [],
          },
        ],
      },
    ],
  }
}

/** Builds a foldable region with its authored initial state. */
function foldContent(children: ElementContent[], closed: boolean, listItem = false): Element {
  return {
    type: "element",
    tagName: "div",
    properties: {
      className: listItem ? ["fold-content", "fold-list-content"] : ["fold-content"],
      ...(closed ? { hidden: "until-found" } : {}),
    },
    children,
  }
}

/** Finds the start of content following a tight or loose list label. */
function listBodyStart(children: ElementContent[]): number {
  let hasLabel = false
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    if (!meaningful(child)) continue
    if (
      child.type === "element" &&
      child.tagName === "input" &&
      child.properties.type === "checkbox" &&
      !hasLabel
    )
      continue
    if (child.type === "element" && blockTags.has(child.tagName)) {
      if (hasLabel) return index
      hasLabel = true
      if (child.tagName === "p" || /^h[1-6]$/.test(child.tagName)) {
        for (let next = index + 1; next < children.length; next++) {
          if (meaningful(children[next])) return next
        }
        return children.length
      }
      continue
    }
    hasLabel = true
  }
  return children.length
}

/** Adds a list-item control without crossing the item's boundaries. */
function foldListItem(item: Element): void {
  const start = listBodyStart(item.children)
  const remainder = item.children.slice(start)
  if (!remainder.some(hasFoldContent)) return
  const labelNodes = item.children.slice(0, start)
  const unsupported = labelNodes.some(
    (node) =>
      node.type === "element" &&
      blockTags.has(node.tagName) &&
      node.tagName !== "p" &&
      !/^h[1-6]$/.test(node.tagName),
  )
  const closed =
    !unsupported && hasLabelContent(labelNodes) && lastLabelPart(labelNodes) === "marker"
  const body = foldContent(remainder, closed, true)
  body.children.unshift({
    type: "element",
    tagName: "span",
    properties: { className: ["fold-list-guide"], ariaHidden: "true" },
    children: [],
  })
  const label = labelNodes.find(
    (node) =>
      meaningful(node) &&
      !(node.type === "element" && node.tagName === "input" && node.properties.type === "checkbox"),
  )
  const classes = [...(item.properties.className ?? [])]
  classes.push("fold-list-item")
  item.properties.className = classes
  item.children.splice(start, item.children.length - start, body)
  const button = foldButton(true, closed)
  if (label?.type === "element" && (label.tagName === "p" || /^h[1-6]$/.test(label.tagName))) {
    label.children.unshift(button)
  } else {
    if (label?.type === "element" && blockTags.has(label.tagName))
      classes.push("fold-list-item-block")
    item.children.unshift(button)
  }
}

/** Groups sibling sections, recognizing both wrapped and plain headings. */
function foldSections(children: ElementContent[]): ElementContent[] {
  const result: ElementContent[] = []
  for (let index = 0; index < children.length; index++) {
    const current = children[index]
    const heading = headingBlock(current)
    if (!heading) {
      result.push(current)
      continue
    }
    const level = Number(heading.tagName[1])
    let end = index + 1
    while (end < children.length) {
      const next = headingBlock(children[end])
      if (next && Number(next.tagName[1]) <= level) break
      end++
    }
    const section = children.slice(index + 1, end)
    if (section.some(hasFoldContent)) {
      const closed =
        hasLabelContent(heading.children) && lastLabelPart(heading.children) === "marker"
      heading.children.unshift(foldButton(false, closed))
      result.push(current, foldContent(foldSections(section), closed))
    } else {
      result.push(current, ...section)
    }
    index = end - 1
  }
  return result
}

/** Walks nested containers before constructing their folds. */
function walkElement(parent: Element, inList: boolean): void {
  if (
    parent.tagName === "svg" ||
    parent.tagName === "math" ||
    parent.tagName === "pre" ||
    parent.tagName === "code"
  )
    return
  const insideList = inList || parent.tagName === "ul" || parent.tagName === "ol"
  if (parent.tagName === "ul") {
    const classes = [...(parent.properties.className ?? [])]
    classes.push("fold-content-list")
    parent.properties.className = classes
    parent.properties.role ??= "list"
  }
  for (const child of parent.children) {
    if (child.type === "element") walkElement(child, insideList)
  }
  if (parent.tagName === "li") foldListItem(parent)
  if (
    !insideList &&
    sectionContainers.has(parent.tagName) &&
    !hasClassMatching(parent, /^el-h[1-6]$/)
  ) {
    parent.children = foldSections(parent.children)
  }
}

/** Removes all prepared markers, including markers outside eligible labels. */
function removeMarkers(parent: Root | Element): void {
  for (let index = parent.children.length - 1; index >= 0; index--) {
    const child = parent.children[index]
    if (child.type === "doctype") continue
    if (isMarker(child)) parent.children.splice(index, 1)
    else if (child.type === "element") removeMarkers(child)
  }
}
