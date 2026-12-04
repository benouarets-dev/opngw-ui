// Loads MDX bodies from content/ by name; the raw text gives the table of contents.
import { access } from "node:fs/promises"
import path from "node:path"

import { readSource } from "./registry"
import { tocOf } from "./toc"

async function exists(file: string) {
  return access(path.join(process.cwd(), file)).then(
    () => true,
    () => false
  )
}

/** The MDX component and headings of content/<dir>/<name>.mdx, or nothing if there is none. */
export async function loadContent(dir: "docs" | "components", name: string) {
  const file = `content/${dir}/${name}.mdx`
  if (!(await exists(file))) return undefined
  const [mod, source] = await Promise.all([
    import(`@/content/${dir}/${name}.mdx`) as Promise<{
      default: React.ComponentType
    }>,
    readSource(file),
  ])
  return { Body: mod.default, toc: tocOf(source) }
}
