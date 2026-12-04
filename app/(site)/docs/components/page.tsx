import type { Metadata } from "next"
import Link from "next/link"

import { DocsPage } from "@/components/site/docs-page"
import { getItems } from "@/lib/registry"

export const metadata: Metadata = {
  title: "Components",
  description: "Every item of the @opngw registry.",
}

export default function ComponentsPage() {
  const items = getItems()
  return (
    <DocsPage
      href="/docs/components"
      title="Components"
      description={`${items.length} items in the @opngw registry. Each one installs as a single file into components/opngw/.`}
      toc={[]}
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.name}>
            <Link
              href={`/docs/components/${item.name}`}
              className="flex h-full flex-col gap-1.5 rounded-xl border p-4 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="font-medium">{item.title}</span>
              <span className="line-clamp-3 text-sm text-muted-foreground">
                {item.description}
              </span>
              <code className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
                @opngw/{item.name}
              </code>
            </Link>
          </li>
        ))}
      </ul>
    </DocsPage>
  )
}
