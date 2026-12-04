// "On this page": the headings of an MDX file, with the same ids the MDX headings render with.

export interface TocEntry {
  id: string
  title: string
  depth: 2 | 3
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** The plain text of React children (strings, numbers and nested elements). */
export function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (node && typeof node === "object" && "props" in node) {
    return textOf((node.props as { children?: React.ReactNode }).children)
  }
  return ""
}

/** `##` and `###` headings of MDX source, outside code fences. */
export function tocOf(source: string): TocEntry[] {
  const entries: TocEntry[] = []
  let fenced = false
  for (const line of source.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced
    if (fenced) continue
    const match = /^(##|###) (.+)$/.exec(line)
    if (!match) continue
    const title = match[2].replace(/`/g, "").trim()
    entries.push({
      id: slugify(title),
      title,
      depth: match[1].length as 2 | 3,
    })
  }
  return entries
}
