// Blocks are composed pages in blocks/<name>.tsx (default export, mock data from blocks/mock.tsx).
// Their titles and order are in lib/block-titles, the description is the JSDoc of the default
// export (lib/site-data).
import { type BlockInfo, listBlocks } from "./block-titles"
import { siteData } from "./site-data"

export type { BlockInfo } from "./block-titles"

/**
 * The blocks in sidebar order. The site navigation lists them from lib/block-titles in the
 * browser, so scripts/site-data.mjs fails the build for a file in blocks/ without a title there
 * (or a title without a file).
 */
export function getBlocks(): BlockInfo[] {
  return listBlocks()
}

export function blockFile(name: string) {
  return `blocks/${name}.tsx`
}

export async function blockDescription(name: string) {
  return siteData.descriptions[blockFile(name)]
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
