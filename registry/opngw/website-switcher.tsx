"use client"

import {
  CheckIcon,
  ChevronsUpDownIcon,
  GlobeIcon,
  PlusIcon,
} from "lucide-react"
import * as React from "react"

import { fillLabel } from "@/components/opngw/analytics-format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A tracked website. */
export interface AnalyticsSite {
  id: string
  /** Display name; the domain by default. */
  name?: string
  domain: string
  /** Visitors right now. */
  live?: number
}

/** The texts of the website switcher. */
export interface WebsiteSwitcherLabels {
  label: string
  search: string
  noResults: string
  add: string
  /** `{count}` current visitors. */
  live: string
}

export const WEBSITE_SWITCHER_LABELS: WebsiteSwitcherLabels = {
  label: "Website",
  search: "Find a website…",
  noResults: "No website found",
  add: "Add website",
  live: "{count} current visitors",
}

/** The favicon of a domain, or a globe when there is none or it fails to load. */
function SiteIcon({
  domain,
  favicon,
}: {
  domain: string
  favicon?: (domain: string) => string | undefined
}) {
  const [failed, setFailed] = React.useState(false)
  const src = favicon?.(domain)
  return src && !failed ? (
    // eslint-disable-next-line @next/next/no-img-element -- a remote favicon of any size
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      onError={() => setFailed(true)}
      className="size-4 shrink-0 rounded-sm"
    />
  ) : (
    <GlobeIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
  )
}

/** A green dot with the number of current visitors. */
function LiveCount({ count, label }: { count: number; label: string }) {
  return (
    <span
      title={label}
      className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums"
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          count > 0 ? "bg-success" : "bg-muted-foreground/40"
        )}
      />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/**
 * Switches the website of a web-analytics dashboard: a trigger with the current site's favicon
 * and a popover listing all sites with favicon, domain and current visitors, a search field for
 * long lists and an optional "Add website" action. Favicons come from `favicon` (your own proxy;
 * nothing is fetched by default).
 */
export function WebsiteSwitcher({
  sites,
  value,
  onValueChange,
  favicon,
  onAdd,
  labels: custom,
  className,
}: {
  sites: AnalyticsSite[]
  value: string
  onValueChange: (id: string) => void
  favicon?: (domain: string) => string | undefined
  onAdd?: () => void
  labels?: Partial<WebsiteSwitcherLabels>
  className?: string
}) {
  const labels = { ...WEBSITE_SWITCHER_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const current = sites.find((s) => s.id === value)
  const q = query.trim().toLowerCase()
  const shown = sites.filter(
    (s) =>
      !q ||
      s.domain.toLowerCase().includes(q) ||
      s.name?.toLowerCase().includes(q)
  )
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setQuery("")
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            aria-label={`${labels.label}: ${current?.name ?? current?.domain ?? ""}`}
            className={cn("max-w-72 justify-start gap-2", className)}
          />
        }
      >
        {current && <SiteIcon domain={current.domain} favicon={favicon} />}
        <span className="truncate font-medium">
          {current?.name ?? current?.domain ?? labels.label}
        </span>
        {current?.live !== undefined && (
          <LiveCount
            count={current.live}
            label={fillLabel(labels.live, { count: current.live })}
          />
        )}
        <ChevronsUpDownIcon className="ml-1 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-1.5 p-1.5">
        {sites.length > 6 && (
          <Input
            type="search"
            value={query}
            aria-label={labels.search}
            placeholder={labels.search}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8"
          />
        )}
        <ul
          role="listbox"
          aria-label={labels.label}
          className="grid max-h-72 gap-0.5 overflow-y-auto"
        >
          {shown.length === 0 && (
            <li className="px-2 py-3 text-center text-sm text-muted-foreground">
              {labels.noResults}
            </li>
          )}
          {shown.map((s) => {
            const on = s.id === value
            return (
              <li
                key={s.id}
                role="option"
                aria-selected={on}
                tabIndex={0}
                onClick={() => {
                  onValueChange(s.id)
                  setOpen(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onValueChange(s.id)
                    setOpen(false)
                  }
                }}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <SiteIcon domain={s.domain} favicon={favicon} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">
                    {s.name ?? s.domain}
                  </span>
                  {s.name && (
                    <span className="truncate text-xs text-muted-foreground">
                      {s.domain}
                    </span>
                  )}
                </span>
                {s.live !== undefined && (
                  <LiveCount
                    count={s.live}
                    label={fillLabel(labels.live, { count: s.live })}
                  />
                )}
                <CheckIcon
                  aria-hidden
                  className={cn("size-4 shrink-0", !on && "invisible")}
                />
              </li>
            )
          })}
        </ul>
        {onAdd && (
          <Button
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={() => {
              setOpen(false)
              onAdd()
            }}
          >
            <PlusIcon />
            {labels.add}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
