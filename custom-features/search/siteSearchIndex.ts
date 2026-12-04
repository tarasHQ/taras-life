/** Builds the site's Pagefind content index and separate page metadata during Quartz emission. */
import { mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fromHtml } from "hast-util-from-html"
import { toHtml } from "hast-util-to-html"
import { visit } from "unist-util-visit"
import * as pagefind from "pagefind"
import { joinSegments } from "@quartz-community/types"
import { simplifySlug } from "@quartz-community/utils"
import type { QuartzEmitterPluginInstance } from "../../quartz/plugins/types"

/** Registers search-index generation after Quartz renders its pages. */
export function siteSearchIndex(): QuartzEmitterPluginInstance {
  return {
    name: "SiteSearchIndex",
    async emit(ctx) {
      if (!ctx.contentIndex) throw new Error("Quartz did not prepare its content index")

      const output = path.resolve(ctx.argv.output)
      const staticDirectory = path.join(output, "static")
      const destination = path.join(staticDirectory, "pagefind")
      await mkdir(staticDirectory, { recursive: true })
      const temporary = await mkdtemp(path.join(staticDirectory, ".search-index-"))
      const stagedBundle = path.join(temporary, "pagefind")
      const backup = path.join(temporary, "previous")
      const pages = []
      let previousMoved = false
      let installed = false
      let indexedPages = 0
      let index: pagefind.PagefindIndex | undefined

      try {
        const created = await pagefind.createIndex({
          maxFragments: 100,
          includeCharacters: "<>%$#@&()[]+",
        })
        checkPagefindErrors("initialize", created.errors)
        if (!created.index) throw new Error("Pagefind did not create an index")
        index = created.index

        for (const [slug, entry] of ctx.contentIndex) {
          const htmlPath = path.resolve(output, `${slug}.html`)
          const relative = path.relative(output, htmlPath)
          if (!relative || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
            throw new Error(`Invalid rendered page path for ${JSON.stringify(slug)}`)
          }

          let html: string
          try {
            html = await readFile(htmlPath, "utf8")
          } catch (error) {
            if (isMissingFile(error)) {
              console.warn(`[SiteSearchIndex] No rendered page for ${slug}; skipping it`)
              continue
            }
            throw new Error(`Cannot read rendered page ${htmlPath}`, { cause: error })
          }

          const document = fromHtml(html)
          let articles = 0
          visit(document, "element", (element) => {
            if (
              element.tagName === "article" &&
              element.properties.dataQuartzComponent === "ContentPage"
            ) {
              element.properties.dataPagefindBody = ""
              articles++
            }
          })

          // Other Quartz page types may have metadata but do not use ContentPage's article.
          pages.push({ slug, filePath: entry.filePath, title: entry.title })
          if (articles === 0) continue
          if (articles !== 1) throw new Error(`Expected one ContentPage article in ${htmlPath}`)

          const simpleSlug = simplifySlug(slug)
          const url =
            simpleSlug === "/" ? "/" : `/${simpleSlug.split("/").map(encodeURIComponent).join("/")}`
          const result = await index.addHTMLFile({ url, content: toHtml(document) })
          checkPagefindErrors(`index ${slug}`, result.errors)
          indexedPages++
        }
        if (indexedPages === 0)
          throw new Error("No ContentPage articles were available for Pagefind")

        const written = await index.writeFiles({ outputPath: stagedBundle })
        checkPagefindErrors("write bundle", written.errors)
        await writeFile(path.join(stagedBundle, "search-pages.json"), JSON.stringify(pages))
        const files = await collectFiles(stagedBundle)
        const emittedFiles = files.map((file) =>
          joinSegments(destination.split(path.sep).join("/"), file.split(path.sep).join("/")),
        )

        try {
          await rename(destination, backup)
          previousMoved = true
        } catch (error) {
          if (!isMissingFile(error)) throw error
        }
        try {
          await rename(stagedBundle, destination)
          installed = true
        } catch (error) {
          if (previousMoved) {
            try {
              await rename(backup, destination)
              previousMoved = false
            } catch (restoreError) {
              throw new Error(
                `Could not restore the previous search bundle; it remains at ${backup}`,
                {
                  cause: restoreError,
                },
              )
            }
          }
          throw error
        }

        console.log(
          `[SiteSearchIndex] Built ${indexedPages} content pages and ${pages.length} page records`,
        )
        return emittedFiles
      } finally {
        try {
          if (index) await index.deleteIndex()
        } finally {
          try {
            await pagefind.close()
          } finally {
            // Preserve the backup if rollback itself failed, so it can be recovered manually.
            if (!previousMoved || installed) await rm(temporary, { recursive: true, force: true })
          }
        }
      }
    },
  }
}

/** Reject Pagefind errors instead of treating incomplete output as successful. */
function checkPagefindErrors(operation: string, errors: string[]): void {
  if (errors.length > 0) throw new Error(`Pagefind failed to ${operation}: ${errors.join("; ")}`)
}

/** Identify a missing filesystem entry without hiding other I/O failures. */
function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT"
}

/** Collect generated bundle paths relative to their staging directory. */
async function collectFiles(directory: string, prefix = ""): Promise<string[]> {
  const entries = await readdir(path.join(directory, prefix), { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const relative = path.join(prefix, entry.name)
    if (entry.isDirectory()) files.push(...(await collectFiles(directory, relative)))
    else if (entry.isFile()) files.push(relative)
    else throw new Error(`Unexpected search bundle entry: ${relative}`)
  }
  return files
}
