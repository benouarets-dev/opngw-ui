"use client"

import { useCallback, useState } from "react"

import type { TocEntry } from "@/lib/toc"
import { cn } from "@/lib/utils"

/** "On this page": links to the headings, the one in view highlighted. */
export function TableOfContents({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState<string | undefined>(undefined)

  // Watches the headings while the list is mounted (a ref callback with cleanup, no effect).
  const observe = useCallback(
    (node: HTMLElement | null) => {
      if (!node) return
      const observer = new IntersectionObserver(
        (records) => {
          const visible = records.find((r) => r.isIntersecting)
          if (visible) setActive(visible.target.id)
        },
        { rootMargin: "0% 0% -75% 0%" }
      )
      for (const entry of entries) {
        const heading = document.getElementById(entry.id)
        if (heading) observer.observe(heading)
      }
      return () => observer.disconnect()
    },
    [entries]
  )

  if (entries.length === 0) return null
  return (
    <nav
      ref={observe}
      aria-labelledby="toc-heading"
      className="flex flex-col gap-2 text-sm"
    >
      <h2
        id="toc-heading"
        className="font-mono text-xs font-medium tracking-wider uppercase"
      >
        On this page
      </h2>
      <ul className="flex flex-col gap-1.5">
        {entries.map((entry) => (
          <li key={entry.id} className={cn(entry.depth === 3 && "pl-3")}>
            <a
              href={`#${entry.id}`}
              aria-current={active === entry.id ? "location" : undefined}
              className={cn(
                "block text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:underline",
                active === entry.id && "text-foreground"
              )}
            >
              {entry.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
