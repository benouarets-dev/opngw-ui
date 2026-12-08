import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { CopyButton } from "@/components/site/copy-button"
import { Button } from "@/components/ui/button"
import { loadExample } from "@/lib/examples"
import { getItems, GITHUB_URL } from "@/lib/registry"

const ADD = "npx shadcn@latest add @opngw/metric-strip"

/** The items previewed on the home page; every item is listed under /docs/components. */
const FEATURED = [
  "metric-strip",
  "log-histogram",
  "time-series-card",
  "top-list",
  "data-table",
  "resource-grid",
  "status-badge",
  "empty-state",
]
/** Previews that take the full width. */
const WIDE = ["metric-strip", "log-histogram", "data-table", "resource-grid"]

/** Hero, a call to action and a live preview of every registry item. */
export default async function Home() {
  const all = getItems()
  const items = await Promise.all(
    all
      .filter((item) => FEATURED.includes(item.name))
      .map(async (item) => ({
        item,
        Demo: await loadExample(`${item.name}/demo`),
      }))
  )
  return (
    <main className="flex flex-col">
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden border-b"
      >
        <div
          aria-hidden
          className="bg-arch-grid mask-radial-fade pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="bg-hero-glow pointer-events-none absolute inset-0"
        />
        <div className="relative flex flex-col items-center gap-6 px-5 py-16 text-center sm:px-8 sm:py-24 lg:py-28">
          <Link
            href="/docs/components"
            className="inline-flex items-center gap-2 border bg-background/90 px-3 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-foreground/35 hover:text-foreground"
          >
            {all.length} components in the @opngw registry
            <ArrowRightIcon className="size-3" aria-hidden />
          </Link>
          <h1
            id="hero-title"
            className="max-w-4xl text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.048em] sm:text-6xl lg:text-7xl"
          >
            Chart and console components for opngw, as a shadcn registry
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            The metric strips, histograms and charts of the opngw consoles.
            Install them with the shadcn CLI and they become your code, styled
            by your theme tokens.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              className="h-11 px-5"
              nativeButton={false}
              render={<Link href="/docs/installation" />}
            >
              Get started
              <ArrowRightIcon />
            </Button>
            <Button
              size="lg"
              className="h-11 px-5"
              variant="outline"
              nativeButton={false}
              render={<Link href="/docs/components" />}
            >
              Browse components
            </Button>
          </div>
          <div className="flex max-w-full items-center gap-1 border bg-surface py-1 pr-1 pl-3 text-left font-mono text-sm">
            <span aria-hidden className="text-muted-foreground select-none">
              $
            </span>
            <code className="truncate">{ADD}</code>
            <CopyButton value={ADD} label="Copy command" />
          </div>
        </div>
      </section>
      <section
        aria-labelledby="previews-title"
        className="px-5 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <h2 id="previews-title" className="sr-only">
          Components
        </h2>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))]">
          {items.map(({ item, Demo }) => (
            <li
              key={item.name}
              className={
                WIDE.includes(item.name) ? "min-w-0 md:col-span-2" : "min-w-0"
              }
            >
              <article className="flex h-full min-w-0 flex-col overflow-hidden border bg-card">
                <div className="preview flex min-w-0 flex-1 items-center justify-center overflow-x-auto bg-surface p-4 sm:p-8 [&>*]:min-w-0">
                  {Demo && <Demo />}
                </div>
                <div className="flex items-start justify-between gap-4 border-t px-4 py-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h3 className="font-medium">
                      <Link
                        href={`/docs/components/${item.name}`}
                        className="outline-none hover:underline focus-visible:underline"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <code className="shrink-0 pt-0.5 font-mono text-xs text-muted-foreground max-sm:hidden">
                    @opngw/{item.name}
                  </code>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          Open source under the MIT license.{" "}
          <a
            href={GITHUB_URL}
            className="font-medium underline underline-offset-4"
          >
            View the source
          </a>
          .
        </p>
      </section>
    </main>
  )
}
