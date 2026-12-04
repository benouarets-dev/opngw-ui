// Build-time access to the registry: registry.json and the source files it names. Server only
// (reads the file system), so every page that lists or shows items is generated from them.
import { readFile } from "node:fs/promises"
import path from "node:path"

import registry from "@/registry.json"

export const REGISTRY_URL = "https://ui.opngw.com/r/{name}.json"
export const NAMESPACE = "@opngw"
export const GITHUB_URL = "https://github.com/benouarets-dev/opngw-ui"

export interface RegistryFile {
  path: string
  type: string
  target?: string
}

export interface RegistryItem {
  name: string
  type: string
  title: string
  description: string
  registryDependencies?: string[]
  dependencies?: string[]
  files: RegistryFile[]
  categories?: string[]
  meta?: { viewport?: boolean }
  cssVars?: Record<string, Record<string, string>>
}

/** All items in the order of registry.json. */
export function getItems(): RegistryItem[] {
  return registry.items as RegistryItem[]
}

export function getItem(name: string): RegistryItem | undefined {
  return getItems().find((item) => item.name === name)
}

/** The neighbours of an item in the registry order, for prev/next links. */
export function getNeighbours(name: string) {
  const items = getItems()
  const i = items.findIndex((item) => item.name === name)
  return { prev: items[i - 1], next: items[i + 1] }
}

/** A repository file as text (registry sources, examples); paths are relative to the root. */
export async function readSource(file: string): Promise<string> {
  const root = process.cwd()
  const full = path.resolve(root, file)
  if (!full.startsWith(root + path.sep))
    throw new Error(`outside the repo: ${file}`)
  return readFile(full, "utf8")
}

/** The file name an item's file gets in a consuming project (`components/opngw/x.tsx`). */
export function targetName(file: RegistryFile): string {
  return (file.target ?? file.path).replace(/^@components\//, "components/")
}

/** `npx shadcn add @opngw/<name>` for each package manager. */
export function installCommands(name: string): Record<string, string> {
  const item = `${NAMESPACE}/${name}`
  return {
    pnpm: `pnpm dlx shadcn@latest add ${item}`,
    npm: `npx shadcn@latest add ${item}`,
    yarn: `yarn dlx shadcn@latest add ${item}`,
    bun: `bunx --bun shadcn@latest add ${item}`,
  }
}

/** Items previewed in an iframe with their own viewport: blocks, and items with `meta.viewport`. */
export function needsViewport(item: RegistryItem): boolean {
  return item.type === "registry:block" || item.meta?.viewport === true
}
