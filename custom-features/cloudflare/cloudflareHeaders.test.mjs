/** Checks copying the Cloudflare headers file into the selected output root. */
import assert from "node:assert/strict"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { cloudflareHeaders } from "./cloudflareHeaders.ts"

test("copies the headers file verbatim into the output root", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "cloudflare-headers-"))
  try {
    const source = path.join(dir, "source-headers")
    const output = path.join(dir, "output")
    const content = "/static/fonts/*\n  Cache-Control: public, max-age=604800\n"
    await writeFile(source, content)

    const files = await cloudflareHeaders(source).emit({ argv: { output } }, [], {})
    assert.equal(files.length, 1)
    assert.equal(path.resolve(files[0]), path.resolve(output, "_headers"))
    assert.equal(await readFile(path.join(output, "_headers"), "utf8"), content)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test("reports a missing headers source", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "cloudflare-headers-"))
  try {
    const source = path.join(dir, "missing-headers")
    await assert.rejects(
      cloudflareHeaders(source).emit({ argv: { output: dir } }, [], {}),
      /Cannot read Cloudflare headers file/,
    )
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
