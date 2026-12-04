import type { Metadata } from "next"
import Link from "next/link"

import { DocsPage } from "@/components/site/docs-page"
import { blockDescription, getBlocks } from "@/lib/blocks"

export const metadata: Metadata = {
  title: "Blocks",
  description:
    "Whole pages of the opngw consoles, composed from the registry items.",
}

/** Every block as a scaled-down live preview. */
export default async function BlocksPage() {
  const blocks = await Promise.all(
    getBlocks().map(async (b) => ({
      ...b,
      description: await blockDescription(b.name),
    }))
  )
  return (
    <DocsPage
      href="/blocks"
      title="Blocks"
      description="Whole pages of the opngw consoles, composed from the registry items with mock data. Each one also renders alone under /blocks/<name>/embed."
      toc={[]}
    >
      <ul className="grid gap-6 sm:grid-cols-2">
        {blocks.map((block) => (
          <li key={block.name}>
            <Link
              href={`/blocks/${block.name}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <div
                aria-hidden
                className="relative aspect-[16/10] overflow-hidden border-b bg-background"
              >
                <iframe
                  src={`/blocks/${block.name}/embed`}
                  title=""
                  tabIndex={-1}
                  loading="lazy"
                  className="pointer-events-none absolute top-0 left-0 h-[250%] w-[250%] origin-top-left scale-[0.4]"
                />
              </div>
              <div className="flex flex-col gap-1 p-4">
                <span className="font-medium">{block.title}</span>
                {block.description && (
                  <span className="line-clamp-2 text-sm text-muted-foreground">
                    {block.description}
                  </span>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </DocsPage>
  )
}
