// Blocks are composed pages in blocks/<name>.tsx (default export, mock data from blocks/mock.tsx).
// They are found by file name; the title comes from the name, the description from the JSDoc of
// the default export.
import { readdirSync } from "node:fs"
import path from "node:path"

import { readSource } from "./registry"

export interface BlockInfo {
  name: string
  title: string
}

const TITLES: Record<string, string> = {
  "console-shell": "Console shell",
  "list-page": "List page",
  "detail-page": "Detail page",
  "create-flow": "Create flow",
  "log-explorer": "Log explorer",
  "app-overview": "Application overview",
  "storage-buckets": "Storage buckets",
  "storage-browser": "Bucket browser",
  "database-explorer": "Database explorer",
  "settings-members": "Members",
  "cli-device-approval": "CLI device approval",
  "shop-storefront": "Shop: storefront",
  "shop-checkout": "Shop: cart and checkout",
  "shop-order": "Shop: order status",
  "shop-admin": "Shop: admin",
  "ticket-request": "Help desk: request form",
  "ticket-inbox": "Help desk: inbox",
  "ticket-detail": "Help desk: ticket",
  "documents-browser": "Documents: library",
  "documents-detail": "Documents: document",
  "chat-room": "Chat: room",
}

/** Shared mock data, not blocks. */
const HELPERS = ["mock.tsx", "app-data.tsx"]

/** Order of the blocks; others follow by name. */
const ORDER = Object.keys(TITLES)

export function getBlocks(): BlockInfo[] {
  const names = readdirSync(path.join(process.cwd(), "blocks"))
    .filter((f) => f.endsWith(".tsx") && !HELPERS.includes(f))
    .map((f) => f.slice(0, -4))
  return names
    .sort((a, b) => {
      const ia = ORDER.indexOf(a)
      const ib = ORDER.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
    })
    .map((name) => ({
      name,
      title:
        TITLES[name] ??
        name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()),
    }))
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
