// Examples live in examples/<item>/<example>.tsx, each with a default export. They are found by
// file name, so a new example (or a new item's demo.tsx) shows up without a list to keep in sync.
import { readdir } from "node:fs/promises"
import path from "node:path"

import { readSource } from "./registry"

/** The example names of an item, `demo` first. */
export async function listExamples(item: string): Promise<string[]> {
  const files = await readdir(path.join(process.cwd(), "examples", item)).catch(
    () => [] as string[]
  )
  return files
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => f.slice(0, -4))
    .sort((a, b) => (a === "demo" ? -1 : b === "demo" ? 1 : a.localeCompare(b)))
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
  const code = await readSource(exampleFile(name)).catch(() => "")
  const match = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default/.exec(code)
  const description = match?.[1]
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
  return { title, description: description || undefined }
}
