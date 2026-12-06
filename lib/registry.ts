// The registry: registry.json, bundled. What the pages need from its source files comes from
// lib/site-data.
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
