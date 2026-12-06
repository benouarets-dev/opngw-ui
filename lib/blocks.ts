// Blocks are composed pages in blocks/<name>.tsx (default export, mock data from blocks/mock.tsx).
// Their titles and order are in lib/block-titles, the description is the JSDoc of the default
// export.
import { readdirSync } from "node:fs"
import path from "node:path"

import {
  BLOCK_HELPERS,
  BLOCK_TITLES,
  type BlockInfo,
  listBlocks,
} from "./block-titles"
import { readSource } from "./registry"

export type { BlockInfo } from "./block-titles"

/**
 * The blocks in sidebar order. The site navigation lists them from lib/block-titles in the
 * browser, so a file in blocks/ without a title there (or a title without a file) fails the build.
 */
export function getBlocks(): BlockInfo[] {
  const files = readdirSync(path.join(process.cwd(), "blocks"))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.slice(0, -4))
    .filter((name) => !BLOCK_HELPERS.includes(name))
  const blocks = listBlocks()
  const untitled = files.filter((name) => !(name in BLOCK_TITLES))
  const orphaned = blocks.filter((b) => !files.includes(b.name))
  if (untitled.length || orphaned.length)
    throw new Error(
      `lib/block-titles.ts is out of step with blocks/: ${[
        ...untitled.map((n) => `${n} has no title`),
        ...orphaned.map((b) => `${b.name} has no file`),
      ].join(", ")}`
    )
  return blocks
}

export function blockFile(name: string) {
  return `blocks/${name}.tsx`
}

export async function blockDescription(name: string) {
  const code = await readSource(blockFile(name)).catch(() => "")
  const match = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default/.exec(code)
  return match?.[1]
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
}

export async function loadBlock(
  name: string
): Promise<React.ComponentType | undefined> {
  if (!/^[a-z0-9-]+$/.test(name)) return undefined
  try {
    const mod = await import(`@/blocks/${name}.tsx`)
    return mod.default
  } catch {
    return undefined
  }
}
