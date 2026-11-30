/** Adds links to the site's Apple touch icon and web app manifest. */
import { h } from "preact"
import type { QuartzTransformerPluginInstance } from "../../quartz/plugins/types"
import { joinSegments, pathToRoot } from "../../quartz/util/path"
import type { FullSlug } from "../../quartz/util/path"

/** Resolves app metadata paths for ordinary pages and the site-wide 404 page. */
export function siteAppHeadLinkPaths(
  slug: FullSlug | undefined,
  baseUrl: string | undefined,
  serving: boolean,
): { appleTouchIcon: string; manifest: string } {
  const baseDir =
    slug === "404"
      ? serving
        ? "/"
        : new URL(`https://${baseUrl ?? "example.com"}`).pathname
      : slug === undefined
        ? "."
        : pathToRoot(slug)

  return {
    appleTouchIcon: joinSegments(baseDir, "static/apple-touch-icon.png"),
    manifest: joinSegments(baseDir, "static/site.webmanifest"),
  }
}

/** Supplies page-specific app metadata links through Quartz's head resource extension. */
export function siteAppHeadLinks(): QuartzTransformerPluginInstance {
  return {
    name: "SiteAppHeadLinks",
    externalResources(ctx) {
      const baseUrl = ctx.cfg.configuration.baseUrl
      const serving = ctx.argv.serve
      return {
        additionalHead: [
          (fileData) =>
            h("link", {
              rel: "apple-touch-icon",
              href: siteAppHeadLinkPaths(fileData.slug, baseUrl, serving).appleTouchIcon,
            }),
          (fileData) =>
            h("link", {
              rel: "manifest",
              href: siteAppHeadLinkPaths(fileData.slug, baseUrl, serving).manifest,
            }),
        ],
      }
    },
  }
}
