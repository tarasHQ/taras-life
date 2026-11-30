/** Adds preload hints for the site's frequently used local font files. */
import { h } from "preact"
import type { QuartzTransformerPluginInstance } from "../../quartz/plugins/types"
import { joinSegments, pathToRoot } from "../../quartz/util/path"
import type { FullSlug } from "../../quartz/util/path"

const fontFiles = [
  "atkinson-hyperlegible-next-latin-400-normal.woff2",
  "atkinson-hyperlegible-next-latin-600-normal.woff2",
  "jetbrains-mono-latin-400-normal.woff2",
]

/** Resolves font preload paths for normal pages and the site-wide 404 page. */
export function siteFontPreloadPaths(
  slug: FullSlug | undefined,
  baseUrl: string | undefined,
  serving: boolean,
): string[] {
  const baseDir =
    slug === "404"
      ? serving
        ? "/"
        : new URL(`https://${baseUrl ?? "example.com"}`).pathname
      : slug === undefined
        ? "."
        : pathToRoot(slug)

  return fontFiles.map((file) => joinSegments(baseDir, "static/fonts", file))
}

/** Supplies per-page font preload hints through Quartz's head resource extension. */
export function siteFontPreloads(): QuartzTransformerPluginInstance {
  return {
    name: "SiteFontPreloads",
    externalResources(ctx) {
      const baseUrl = ctx.cfg.configuration.baseUrl
      const serving = ctx.argv.serve
      return {
        additionalHead: fontFiles.map(
          (_, index) => (fileData) =>
            h("link", {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              crossOrigin: "anonymous",
              href: siteFontPreloadPaths(fileData.slug, baseUrl, serving)[index],
            }),
        ),
      }
    },
  }
}
