// The source files the docs pages show in their code tabs. They are served once each as plain
// text under /src/<path>.txt (app/src) and highlighted in the browser when a code tab opens, so
// the highlighted source is not baked into the HTML and the RSC payloads of every page.
import { access, readdir } from "node:fs/promises"
import path from "node:path"

import { BLOCK_HELPERS } from "./block-titles"
import { getBlocks } from "./blocks"
import { NATIVE_COMPONENTS, nativeFiles } from "./native"
import { getItems } from "./registry"

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(path.join(process.cwd(), dir), {
    withFileTypes: true,
  }).catch(() => [])
  const nested = await Promise.all(
    entries.map((e) =>
      e.isDirectory()
        ? walk(`${dir}/${e.name}`)
        : Promise.resolve(e.name.endsWith(".tsx") ? [`${dir}/${e.name}`] : [])
    )
  )
  return nested.flat()
}

function exists(file: string) {
  return access(path.join(process.cwd(), file)).then(
    () => true,
    () => false
  )
}

let files: Promise<string[]> | undefined

/** Every file a code tab may load: registry files, examples, blocks and the native kit. */
export function sourceFiles(): Promise<string[]> {
  files ??= listSourceFiles()
  return files
}

async function listSourceFiles(): Promise<string[]> {
  const native = NATIVE_COMPONENTS.flatMap((c) =>
    nativeFiles(c.name).map((f) => f.path)
  )
  const files = [
    ...getItems().flatMap((item) => item.files.map((f) => f.path)),
    ...(await walk("examples")),
    ...getBlocks().map((b) => `blocks/${b.name}.tsx`),
    ...BLOCK_HELPERS.map((name) => `blocks/${name}.tsx`),
    ...native,
  ]
  const unique = [...new Set(files)]
  const present = await Promise.all(unique.map(exists))
  return unique.filter((_, i) => present[i])
}
