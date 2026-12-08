import { getPageOrder } from "@/lib/nav"
import type { TocEntry } from "@/lib/toc"

import { Pager } from "./pager"
import { TableOfContents } from "./toc"

/** The frame of every docs page: heading, body, prev/next and the table of contents. */
export function DocsPage({
  href,
  title,
  description,
  badges,
  toc,
  children,
}: {
  href: string
  title: string
  description?: string
  badges?: React.ReactNode
  toc: TocEntry[]
  children: React.ReactNode
}) {
  const links = getPageOrder()
  const i = links.findIndex((l) => l.href === href)
  return (
    <div className="flex min-w-0 flex-1 gap-8 px-5 py-8 sm:px-6 lg:px-8 lg:py-12">
      <article className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8">
        <header className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="text-base text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {badges}
        </header>
        <div className="docs flex flex-col gap-6">{children}</div>
        <Pager prev={i > 0 ? links[i - 1] : undefined} next={links[i + 1]} />
      </article>
      <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-40 shrink-0 self-start overflow-y-auto py-2 xl:block">
        <TableOfContents entries={toc} />
      </aside>
    </div>
  )
}
