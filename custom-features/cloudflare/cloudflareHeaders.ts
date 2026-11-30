/** Copies the site's Cloudflare headers configuration to the build output root. */
import { readFile } from "node:fs/promises"
import type { QuartzEmitterPluginInstance } from "../../quartz/plugins/types"
import { write } from "../../quartz/plugins/emitters/helpers"
import { isFullSlug } from "../../quartz/util/path"

const defaultHeadersPath = "custom-features/cloudflare/_headers"
const outputName = "_headers"

/** Registers a root-level Cloudflare headers file with Quartz. */
export function cloudflareHeaders(sourcePath = defaultHeadersPath): QuartzEmitterPluginInstance {
  return {
    name: "CloudflareHeaders",
    async emit(ctx) {
      if (!isFullSlug(outputName)) {
        throw new Error(`Invalid Cloudflare output filename: ${outputName}`)
      }

      let content: Buffer
      try {
        content = await readFile(sourcePath)
      } catch (error) {
        throw new Error(`Cannot read Cloudflare headers file: ${sourcePath}`, { cause: error })
      }

      const destination = await write({ ctx, slug: outputName, ext: "", content })
      return [destination]
    },
  }
}
