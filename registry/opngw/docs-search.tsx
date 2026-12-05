"use client"

import { FileTextIcon, HashIcon, SearchIcon } from "lucide-react"
import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

/** A searchable page or heading of the docs. */
export interface DocsSearchEntry {
  /** The page's title. */
  title: string
  /** The page's URL, with `#fragment` for a heading. */
  href: string
  /** The area or sidebar section, used to group the results. */
  section?: string
  /** A heading of the page; the entry then stands for that part of the page. */
  heading?: string
  description?: string
  /** More words that should find the entry (synonyms, product names). */
  keywords?: string[]
}

/** The texts of the docs search. */
export interface DocsSearchLabels {
  /** The trigger button's text. */
  button: string
  /** Accessible name of the button and title of the dialog. */
  label: string
  description: string
  placeholder: string
  empty: string
  /** Group of results without a section. */
  results: string
}

export const DOCS_SEARCH_LABELS: DocsSearchLabels = {
  button: "Search docs…",
  label: "Search documentation",
  description: "Search page titles, headings and descriptions.",
  placeholder: "Search docs…",
  empty: "No results.",
  results: "Results",
}

/**
 * The built-in search: every word of the query must appear in the title, heading, description,
 * section or keywords; matches in the title count most, then headings, then words that start with
 * the query. Good for a few hundred entries; pass `search` for a full-text index.
 */
export function searchDocs(
  query: string,
  index: DocsSearchEntry[]
): DocsSearchEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []
  const scored: { entry: DocsSearchEntry; score: number }[] = []
  for (const entry of index) {
    const title = entry.title.toLowerCase()
    const heading = entry.heading?.toLowerCase() ?? ""
    const rest = [entry.description, entry.section, ...(entry.keywords ?? [])]
      .join(" ")
      .toLowerCase()
    let score = 0
    for (const term of terms) {
      const word = new RegExp(`(^|[^a-z0-9])${escape(term)}`)
      const s =
        (title.includes(term) ? 6 : 0) +
        (heading.includes(term) ? 4 : 0) +
        (rest.includes(term) ? 1 : 0)
      if (s === 0) {
        score = 0
        break
      }
      score +=
        s +
        (word.test(title) ? 3 : 0) +
        (word.test(heading) ? 2 : 0) +
        (title === term ? 5 : 0)
    }
    if (score > 0)
      scored.push({ entry, score: score - (entry.heading ? 1 : 0) })
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.entry)
}

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  )
}

/**
 * ⌘K / Ctrl+K (and `/`) search over a docs index passed as data: a button in the header that
 * opens a command palette. Results are pages and headings, grouped by section, with the heading's
 * page as context. The built-in `searchDocs` ranks by title, heading and description; `search`
 * plugs in another engine (MiniSearch, Pagefind, a server call returning entries). With an empty
 * query, `suggestions` (e.g. the most visited pages) are listed. `onNavigate` takes the router
 * (e.g. `router.push`); by default the page is loaded.
 */
export function DocsSearch({
  index,
  search = searchDocs,
  suggestions = [],
  limit = 20,
  onNavigate,
  labels: custom,
  className,
}: {
  index: DocsSearchEntry[]
  search?: (query: string, index: DocsSearchEntry[]) => DocsSearchEntry[]
  suggestions?: DocsSearchEntry[]
  limit?: number
  onNavigate?: (href: string) => void
  labels?: Partial<DocsSearchLabels>
  className?: string
}) {
  const labels = { ...DOCS_SEARCH_LABELS, ...custom }
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  // The shortcuts are bound while the trigger is mounted (ref callback with cleanup, no effect).
  const bindShortcut = useCallback((node: HTMLButtonElement | null) => {
    if (!node) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      } else if (event.key === "/" && !isTyping(event.target)) {
        event.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  const results = query.trim()
    ? search(query, index).slice(0, limit)
    : suggestions.slice(0, limit)
  const groups = new Map<string, DocsSearchEntry[]>()
  for (const r of results) {
    const key = r.section ?? labels.results
    groups.set(key, [...(groups.get(key) ?? []), r])
  }

  return (
    <>
      <Button
        ref={bindShortcut}
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label={labels.label}
        aria-keyshortcuts="Meta+K Control+K /"
        data-slot="docs-search"
        className={cn(
          "h-8 w-8 justify-start gap-2 px-0 font-normal text-muted-foreground max-sm:justify-center sm:w-52 sm:px-2.5 lg:w-64",
          className
        )}
      >
        <SearchIcon />
        <span className="hidden sm:inline">{labels.button}</span>
        <KbdGroup className="ml-auto hidden sm:flex">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={labels.label}
        description={labels.description}
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={labels.placeholder}
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-96">
            {query.trim() && <CommandEmpty>{labels.empty}</CommandEmpty>}
            {[...groups].map(([section, entries]) => (
              <CommandGroup key={section} heading={section}>
                {entries.map((entry) => (
                  <CommandItem
                    key={entry.href}
                    value={entry.href}
                    onSelect={() => {
                      setOpen(false)
                      if (onNavigate) onNavigate(entry.href)
                      else window.location.assign(entry.href)
                    }}
                    className="items-start"
                  >
                    {entry.heading ? (
                      <HashIcon className="mt-0.5 text-muted-foreground" />
                    ) : (
                      <FileTextIcon className="mt-0.5 text-muted-foreground" />
                    )}
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">
                        {entry.heading ?? entry.title}
                      </span>
                      {(entry.heading || entry.description) && (
                        <span className="truncate text-xs text-muted-foreground">
                          {entry.heading ? entry.title : entry.description}
                        </span>
                      )}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
