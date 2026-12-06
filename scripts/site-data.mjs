#!/usr/bin/env node
// Reads the repository before `next build` and `next dev`, because the site renders on demand in
// workerd (OpenNext, wrangler.jsonc), where the repository's files do not exist:
//
//   lib/generated/site-data.json  what the pages read from the files: the source files a code tab
//                                 may show, the examples of every item, the JSDoc descriptions of
//                                 examples and blocks, the props and exports of the registry files
//                                 (parsed with the TypeScript compiler, which stays out of the
//                                 worker) and the headings of the MDX bodies in content/
//   public/src/<path>.txt         each of those source files once as plain text, a static asset
//                                 the code tabs fetch (components/site/source-block); not the
//                                 registry files, whose content the tabs take from public/r
//
// Both are generated and ignored by git. `--watch` regenerates on every change below the read
// directories (for `pnpm dev`); arguments after `--` run as a child process (the dev server), and
// the watcher ends with it.
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { BLOCK_HELPERS, BLOCK_TITLES, listBlocks } from "../lib/block-titles.ts"
import { NATIVE_COMPONENTS, nativeFiles } from "../lib/native.ts"
import { componentDocs, exportedNames } from "../lib/props.ts"
import { tocOf } from "../lib/toc.ts"

const ROOT = path.resolve(import.meta.dirname, "..")
const OUT = path.join(ROOT, "lib", "generated", "site-data.json")
const SRC = path.join(ROOT, "public", "src")

const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8")
const exists = (file) => fs.existsSync(path.join(ROOT, file))
const isDir = (file) => exists(file) && fs.statSync(path.join(ROOT, file)).isDirectory()
const list = (dir) => (isDir(dir) ? fs.readdirSync(path.join(ROOT, dir)) : [])

function walk(dir) {
  return list(dir).flatMap((name) => {
    const rel = `${dir}/${name}`
    if (isDir(rel)) return walk(rel)
    return name.endsWith(".tsx") ? [rel] : []
  })
}

/** The JSDoc of a file's default export, on one line. */
function defaultExportDoc(code) {
  const match = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default/.exec(code)
  const text = match?.[1]
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
  return text || undefined
}

function snapshot() {
  const items = JSON.parse(read("registry.json")).items

  // Every file in blocks/ has a title in lib/block-titles and the other way round (the site
  // navigation lists the blocks from there, in the browser).
  const files = list("blocks")
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.slice(0, -4))
    .filter((name) => !BLOCK_HELPERS.includes(name))
  const blocks = listBlocks()
  const problems = [
    ...files.filter((n) => !(n in BLOCK_TITLES)).map((n) => `${n} has no title`),
    ...blocks.filter((b) => !files.includes(b.name)).map((b) => `${b.name} has no file`),
  ]
  if (problems.length)
    throw new Error(`lib/block-titles.ts is out of step with blocks/: ${problems.join(", ")}`)

  // The examples of every item: examples/<item>/<example>.tsx, `demo` first.
  const examples = {}
  for (const item of list("examples")) {
    const names = list(`examples/${item}`)
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => f.slice(0, -4))
      .sort((a, b) => (a === "demo" ? -1 : b === "demo" ? 1 : a.localeCompare(b)))
    if (names.length) examples[item] = names
  }

  const sources = [
    ...new Set([
      ...items.flatMap((item) => item.files.map((f) => f.path)),
      ...walk("examples"),
      ...blocks.map((b) => `blocks/${b.name}.tsx`),
      ...BLOCK_HELPERS.map((name) => `blocks/${name}.tsx`),
      ...NATIVE_COMPONENTS.flatMap((c) => nativeFiles(c.name).map((f) => f.path)),
    ]),
  ].filter(exists)

  const descriptions = {}
  for (const file of [...walk("examples"), ...blocks.map((b) => `blocks/${b.name}.tsx`)]) {
    const doc = exists(file) ? defaultExportDoc(read(file)) : undefined
    if (doc) descriptions[file] = doc
  }

  const docs = {}
  const exports = {}
  for (const file of new Set(items.flatMap((item) => item.files.map((f) => f.path)))) {
    if (!exists(file)) continue
    const code = read(file)
    docs[file] = componentDocs(code, file)
    exports[file] = exportedNames(code, file)
  }

  const toc = {}
  for (const dir of ["docs", "components"]) {
    for (const name of list(`content/${dir}`).filter((f) => f.endsWith(".mdx"))) {
      const file = `content/${dir}/${name}`
      toc[file] = tocOf(read(file))
    }
  }

  return { sources, examples, descriptions, docs, exports, toc }
}

/** Writes a file only when its content changed, so a dev server reloads only what changed. */
function write(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === text) return false
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
  return true
}

function generate() {
  const data = snapshot()
  write(OUT, JSON.stringify(data))
  const shipped = new Set(
    JSON.parse(read("registry.json")).items.flatMap((item) => item.files.map((f) => f.path))
  )
  const plain = data.sources.filter((file) => !shipped.has(file))
  const wanted = new Set(plain.map((file) => path.join(SRC, `${file}.txt`)))
  for (const file of plain) write(path.join(SRC, `${file}.txt`), read(file))
  // Files of sources that are gone.
  if (fs.existsSync(SRC)) {
    for (const entry of fs.readdirSync(SRC, { recursive: true, withFileTypes: true })) {
      const file = path.join(entry.parentPath, entry.name)
      if (entry.isFile() && !wanted.has(file)) fs.rmSync(file)
    }
    const prune = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true }))
        if (entry.isDirectory()) prune(path.join(dir, entry.name))
      if (dir !== SRC && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
    }
    prune(SRC)
  }
  return data
}

const data = generate()
console.log(
  `site-data: ${data.sources.length} sources, ${Object.keys(data.examples).length} items with examples, ${Object.keys(data.toc).length} MDX bodies`
)

if (process.argv.includes("--watch")) {
  let timer
  const regenerate = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try {
        generate()
      } catch (error) {
        console.error(`site-data: ${error.message}`)
      }
    }, 150)
  }
  const watchers = ["registry", "examples", "blocks", "content", "native/src"]
    .filter(exists)
    .map((dir) => fs.watch(path.join(ROOT, dir), { recursive: true }, regenerate))
  watchers.push(fs.watch(path.join(ROOT, "registry.json"), regenerate))
  const dash = process.argv.indexOf("--")
  if (dash !== -1 && process.argv.length > dash + 1) {
    const [command, ...args] = process.argv.slice(dash + 1)
    const child = spawn(command, args, { stdio: "inherit", shell: process.platform === "win32" })
    const stop = (signal) => child.kill(signal)
    process.on("SIGINT", stop)
    process.on("SIGTERM", stop)
    child.on("exit", (code, signal) => {
      for (const w of watchers) w.close()
      process.exit(code ?? (signal ? 1 : 0))
    })
  }
}
