// The hand-written docs pages; the body of each lives next to this file as <slug>.mdx. The
// component pages are not listed here: they come from registry.json.
export interface DocsPage {
  /** URL segment under /docs; "" is /docs itself. */
  slug: string
  title: string
  description: string
}

export const DOCS_PAGES: DocsPage[] = [
  {
    slug: "",
    title: "Introduction",
    description:
      "Chart and console components for opngw, as a shadcn registry you install into your own code.",
  },
  {
    slug: "installation",
    title: "Installation",
    description:
      "Register the @opngw namespace in components.json and add items with the shadcn CLI.",
  },
  {
    slug: "theming",
    title: "Theming",
    description:
      "The theme tokens and chart colours the items read, and how to adjust them.",
  },
]

/** The MDX file of a docs page. */
export function docsFile(slug: string) {
  return `content/docs/${slug || "introduction"}.mdx`
}
