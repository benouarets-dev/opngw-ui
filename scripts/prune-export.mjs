// Runs after `next build` (package.json): removes what the static export writes but the site never
// requests, so the assets-only Worker (wrangler.jsonc) serves fewer and smaller files.
//
// __next._full.txt: Next writes the full RSC payload of every page twice, as <page>.txt (fetched
// on client navigations in output: "export" mode) and as <page>/__next._full.txt. The second copy
// is only read by the server-side client-resume script of Partial Prerendering, which a static
// export never emits; the router's segment prefetches use the other __next.*.txt files.
import { readdir, rm } from "node:fs/promises"
import path from "node:path"

const dir = process.env.SITE_DIR || "out"

let removed = 0
for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
  if (entry.isFile() && entry.name === "__next._full.txt") {
    await rm(path.join(entry.parentPath, entry.name))
    removed++
  }
}
console.log(`prune-export: removed ${removed} __next._full.txt from ${dir}/`)
