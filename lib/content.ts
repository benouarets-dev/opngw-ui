// Loads MDX bodies from content/ by name; their headings (lib/site-data) give the table of
// contents.
import { siteData } from "./site-data"

/** The MDX component and headings of content/<dir>/<name>.mdx, or nothing if there is none. */
export async function loadContent(dir: "docs" | "components", name: string) {
  const toc = siteData.toc[`content/${dir}/${name}.mdx`]
  if (!toc) return undefined
  const mod = (await import(`@/content/${dir}/${name}.mdx`)) as {
    default: React.ComponentType
  }
  return { Body: mod.default, toc }
}
