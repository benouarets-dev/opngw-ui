"use client"

import { RssIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One release or update in the changelog. */
export interface ChangelogEntry {
  /** Stable id of the entry. */
  id: string
  /** `YYYY-MM-DD`. */
  date: string
  /** Heading of the entry. */
  title: string
  /** Shown as `v<version>` next to the date. */
  version?: string
  /** What changed. */
  body: React.ReactNode
  /** e.g. "feature", "fix", "improvement", "breaking", or an area. */
  tags?: string[]
  /** A screenshot. */
  media?: React.ReactNode
  /** Link to the full post (rendered with `linkAs`). */
  href?: string
}

/** The texts of the changelog. */
export interface ChangelogLabels {
  /** The chip that clears the tag filter. */
  all: string
  /** Accessible name of the tag chips. */
  filter: string
  /** Placeholder and name of the search box. */
  search: string
  /** Shown when nothing matches. */
  empty: string
  /** The subscribe button (`subscribeHref`). */
  subscribe: string
  /** `{n}` entries shown. */
  count: string
  /** Display names of tags by id. */
  tags: Record<string, string>
  /** Accessible name of the loading placeholder. */
  loading?: string
}

export const CHANGELOG_LABELS: ChangelogLabels = {
  all: "All",
  filter: "Filter by tag",
  search: "Search updates",
  empty: "No updates match the filter.",
  subscribe: "Subscribe",
  count: "{n} updates",
  tags: {
    feature: "Feature",
    improvement: "Improvement",
    fix: "Fix",
    breaking: "Breaking",
  },
  loading: "Loading updates",
}

/** Colour of the well-known tags; others are neutral. */
const TAG_TONE: Record<string, string> = {
  feature: "bg-primary/10 text-primary border-primary/20",
  improvement: "bg-info/10 text-info border-info/20",
  fix: "bg-success/10 text-success border-success/20",
  breaking: "bg-destructive/10 text-destructive border-destructive/20",
}

/**
 * A changelog as a timeline: each entry with its date (and version) on the side, tags, title,
 * text and an optional picture, newest first. Tag chips above filter the entries (several tags
 * combine with OR), with a search box over titles and an optional subscribe link (RSS, email).
 * `variant="compact"` is a dense list for a side panel. The filter is controlled or internal;
 * `loading` shows placeholders while the entries load.
 */
export function Changelog({
  entries,
  tags: tagList,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  searchable = true,
  subscribeHref,
  variant = "timeline",
  locale = "en-US",
  loading = false,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** Newest first. */
  entries: ChangelogEntry[]
  /** Tags offered as filters; defaults to all tags of the entries. */
  tags?: string[]
  /** The selected tags (controlled). */
  selected?: string[]
  /** The selected tags when uncontrolled. */
  defaultSelected?: string[]
  /** Called with the new tag selection. */
  onSelectedChange?: (tags: string[]) => void
  /** Shows the search box over titles. */
  searchable?: boolean
  /** Adds a subscribe button (RSS feed, newsletter). */
  subscribeHref?: string
  /** A timeline with dates on the side, or a dense list. */
  variant?: "timeline" | "compact"
  /** BCP 47 locale for the dates. */
  locale?: string
  /** Shows placeholders instead of the entries. */
  loading?: boolean
  /** The link component, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `CHANGELOG_LABELS`. */
  labels?: Partial<ChangelogLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = {
    ...CHANGELOG_LABELS,
    ...custom,
    tags: { ...CHANGELOG_LABELS.tags, ...custom?.tags },
  }
  const [selectedState, setSelectedState] = React.useState(defaultSelected)
  const selected = selectedProp ?? selectedState
  const [query, setQuery] = React.useState("")
  const setSelected = (next: string[]) => {
    setSelectedState(next)
    onSelectedChange?.(next)
  }
  const tags = tagList ?? [...new Set(entries.flatMap((e) => e.tags ?? []))]
  const tagLabel = (t: string) => labels.tags[t] ?? t
  const date = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const q = query.trim().toLowerCase()
  const shown = entries.filter(
    (e) =>
      (selected.length === 0 || e.tags?.some((t) => selected.includes(t))) &&
      (!q || e.title.toLowerCase().includes(q))
  )
  const compact = variant === "compact"
  return (
    <div data-slot="changelog" className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={labels.filter}
          className="flex flex-wrap gap-1.5"
        >
          <Button
            size="xs"
            variant={selected.length === 0 ? "default" : "outline"}
            aria-pressed={selected.length === 0}
            onClick={() => setSelected([])}
          >
            {labels.all}
          </Button>
          {tags.map((t) => {
            const on = selected.includes(t)
            return (
              <Button
                key={t}
                size="xs"
                variant={on ? "default" : "outline"}
                aria-pressed={on}
                onClick={() =>
                  setSelected(
                    on ? selected.filter((s) => s !== t) : [...selected, t]
                  )
                }
              >
                {tagLabel(t)}
              </Button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          {searchable && (
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={labels.search}
                aria-label={labels.search}
                className="h-8 w-full pl-8 sm:w-52"
              />
            </div>
          )}
          {subscribeHref && (
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<LinkAs href={subscribeHref} />}
            >
              <RssIcon data-icon="inline-start" />
              {labels.subscribe}
            </Button>
          )}
        </div>
      </div>
      <p className="sr-only" role="status">
        {loading ? "" : labels.count.replace("{n}", String(shown.length))}
      </p>
      {loading ? (
        <div
          role="status"
          aria-busy
          aria-label={labels.loading}
          className={cn("flex flex-col", compact ? "gap-4" : "gap-10")}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "grid gap-2",
                !compact && "md:grid-cols-[10rem_1fr] md:gap-8"
              )}
            >
              <Skeleton className="h-4 w-24" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                {!compact && <Skeleton className="h-4 w-5/6" />}
              </div>
            </div>
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ol className={cn("flex flex-col", compact ? "gap-4" : "gap-10")}>
          {shown.map((e) => (
            <li
              key={e.id}
              className={cn(
                "grid gap-2",
                !compact && "md:grid-cols-[10rem_1fr] md:gap-8"
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-2 text-sm text-muted-foreground",
                  !compact && "md:flex-col md:items-start md:gap-1"
                )}
              >
                <time dateTime={e.date}>
                  {date.format(Date.parse(`${e.date}T00:00:00Z`))}
                </time>
                {e.version && (
                  <span className="rounded-md border px-1.5 font-mono text-xs">
                    v{e.version}
                  </span>
                )}
              </div>
              <article
                className={cn(
                  "relative flex flex-col gap-2",
                  !compact &&
                    "md:border-l md:pl-8 md:before:absolute md:before:top-1.5 md:before:-left-[5px] md:before:size-2.5 md:before:rounded-full md:before:bg-primary md:before:ring-4 md:before:ring-background"
                )}
              >
                {e.tags && e.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {e.tags.map((t) => (
                      <Badge
                        key={t}
                        variant="outline"
                        className={cn("font-normal", TAG_TONE[t])}
                      >
                        {tagLabel(t)}
                      </Badge>
                    ))}
                  </div>
                )}
                <h3
                  className={cn(
                    "font-semibold tracking-tight",
                    compact ? "text-sm" : "text-lg"
                  )}
                >
                  {e.href ? (
                    <LinkAs href={e.href} className="hover:underline">
                      {e.title}
                    </LinkAs>
                  ) : (
                    e.title
                  )}
                </h3>
                <div
                  className={cn(
                    "text-muted-foreground",
                    compact ? "line-clamp-2 text-xs" : "text-sm"
                  )}
                >
                  {e.body}
                </div>
                {e.media && !compact && (
                  <div className="mt-2 overflow-hidden rounded-lg border">
                    {e.media}
                  </div>
                )}
              </article>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
