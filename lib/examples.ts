// Examples live in examples/<item>/<example>.tsx, each with a default export. They are found by
// file name (scripts/site-data.mjs), so a new example (or a new item's demo.tsx) shows up without
// a list to keep in sync.
import { siteData } from "./site-data"

/** The example names of an item, `demo` first. */
export async function listExamples(item: string): Promise<string[]> {
  return siteData.examples[item] ?? []
}

export function exampleFile(name: string) {
  return `examples/${name}.tsx`
}

/** The component of `<item>/<example>`. */
export async function loadExample(
  name: string
): Promise<React.ComponentType | undefined> {
  const [item, example] = name.split("/")
  if (!item || !example) return undefined
  try {
    const mod = await import(`@/examples/${item}/${example}.tsx`)
    return mod.default
  } catch {
    return undefined
  }
}

/** Title and description of an example: its file name and the JSDoc of its default export. */
export async function exampleDoc(name: string) {
  const example = name.split("/")[1] ?? name
  const title = example
    .split("-")
    .map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ")
  return { title, description: siteData.descriptions[exampleFile(name)] }
}
