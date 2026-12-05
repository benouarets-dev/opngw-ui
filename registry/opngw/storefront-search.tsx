"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  ClockIcon,
  FileTextIcon,
  FolderIcon,
  SearchIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import type { StorefrontProduct } from "@/components/opngw/storefront-product-card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** The instant results for a query. */
export interface StorefrontSearchResults {
  /** Query completions ("linen shirt", "linen trousers"). */
  suggestions?: string[]
  products?: StorefrontProduct[]
  collections?: { id: string; title: string; href: string; count?: number }[]
  pages?: { id: string; title: string; href: string }[]
  /** All matching products, for "View all N results". */
  total?: number
}

/** The texts of the search; `{query}` and `{count}` are filled in. */
export interface StorefrontSearchLabels {
  placeholder: string
  search: string
  clear: string
  close: string
  suggestions: string
  products: string
  collections: string
  pages: string
  recent: string
  popular: string
  clearRecent: string
  viewAll: string
  /** `viewAll` for exactly one result. */
  viewAllOne?: string
  noResults: string
  noResultsHint: string
  loading: string
  results: string
}

export const STOREFRONT_SEARCH_LABELS: StorefrontSearchLabels = {
  placeholder: "Search products",
  search: "Search",
  clear: "Clear search",
  close: "Close search",
  suggestions: "Suggestions",
  products: "Products",
  collections: "Collections",
  pages: "Pages",
  recent: "Recent searches",
  popular: "Popular searches",
  clearRecent: "Clear",
  viewAll: "View all {count} results for “{query}”",
  viewAllOne: "View the result for “{query}”",
  noResults: "No results for “{query}”",
  noResultsHint: "Check the spelling or try a more general word.",
  loading: "Searching…",
  results: "{count} results",
}

type Option = {
  id: string
  kind: "query" | "product" | "link"
  value: string
  href?: string
}

/** Wraps the matched part of a text in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-foreground">
        {text.slice(i, i + query.length)}
      </mark>
      {text.slice(i + query.length)}
    </>
  )
}

/**
 * Search with instant results: as the shopper types, a panel shows query suggestions (with the
 * typed part highlighted), products with image and price, collections and pages; before typing,
 * recent and popular searches. Arrow keys move through the results (a combobox with
 * `aria-activedescendant`), Enter opens one or submits the query (`onSubmit`). `variant="inline"`
 * is a field with a dropdown (headers), `overlay` a full-width dialog (behind a search icon), and
 * `page` an always-open panel for a search page. The parent filters: it gets `onQueryChange`
 * and passes `results`.
 */
export function StorefrontSearch({
  query,
  onQueryChange,
  results,
  loading = false,
  recent = [],
  onClearRecent,
  popular = [],
  onSubmit,
  onNavigate,
  variant = "inline",
  open: openProp,
  onOpenChange,
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  query: string
  onQueryChange: (query: string) => void
  results?: StorefrontSearchResults
  loading?: boolean
  recent?: string[]
  onClearRecent?: () => void
  popular?: string[]
  /** Enter on the query or "View all". */
  onSubmit?: (query: string) => void
  /** A product, collection or page was chosen. */
  onNavigate?: (href: string) => void
  variant?: "inline" | "overlay" | "page"
  /** The overlay's dialog. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  labels?: Partial<StorefrontSearchLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_SEARCH_LABELS, ...custom }
  // A custom plural without its singular keeps the custom text for every count.
  if (custom?.viewAll && !custom.viewAllOne) labels.viewAllOne = undefined
  const id = React.useId()
  const [focused, setFocused] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const [overlayOpen, setOverlayOpen] = React.useState(false)
  const open = openProp ?? overlayOpen
  const setOpen = (o: boolean) => {
    setOverlayOpen(o)
    onOpenChange?.(o)
  }
  const q = query.trim()
  const r = results ?? {}

  const options: Option[] = []
  if (!q) {
    recent.forEach((s) =>
      options.push({ id: `r-${s}`, kind: "query", value: s })
    )
    popular.forEach((s) =>
      options.push({ id: `p-${s}`, kind: "query", value: s })
    )
  } else {
    r.suggestions?.forEach((s) =>
      options.push({ id: `s-${s}`, kind: "query", value: s })
    )
    r.products?.forEach((p) =>
      options.push({
        id: `pr-${p.id}`,
        kind: "product",
        value: p.name,
        href: p.href,
      })
    )
    r.collections?.forEach((c) =>
      options.push({
        id: `c-${c.id}`,
        kind: "link",
        value: c.title,
        href: c.href,
      })
    )
    r.pages?.forEach((pg) =>
      options.push({
        id: `pg-${pg.id}`,
        kind: "link",
        value: pg.title,
        href: pg.href,
      })
    )
  }
  const optionId = (o: Option) => `${id}-${o.id.replace(/\W/g, "_")}`
  const choose = (o: Option) => {
    if (o.kind === "query") {
      onQueryChange(o.value)
      onSubmit?.(o.value)
    } else if (o.href) onNavigate?.(o.href)
    setActive(-1)
  }
  const empty = !!q && !loading && options.length === 0
  const showPanel =
    variant === "page" || (variant === "overlay" ? true : focused)

  const input = (
    <div className="relative flex items-center">
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
      />
      <input
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={
          active >= 0 && options[active] ? optionId(options[active]) : undefined
        }
        aria-label={labels.search}
        autoFocus={variant === "overlay"}
        type="search"
        value={query}
        placeholder={labels.placeholder}
        onChange={(e) => {
          onQueryChange(e.target.value)
          setActive(-1)
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setActive((a) => Math.min(options.length - 1, a + 1))
          } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setActive((a) => Math.max(-1, a - 1))
          } else if (e.key === "Enter") {
            e.preventDefault()
            const o = options[active]
            if (o) choose(o)
            else if (q) onSubmit?.(q)
          } else if (e.key === "Escape" && variant === "inline") {
            e.currentTarget.blur()
          }
        }}
        className={cn(
          "w-full rounded-lg border bg-background pr-9 pl-9 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden",
          variant === "overlay" ? "h-12 text-base" : "h-9 text-sm"
        )}
      />
      {loading ? (
        <Spinner className="absolute right-3 text-muted-foreground" />
      ) : (
        query && (
          <button
            type="button"
            aria-label={labels.clear}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onQueryChange("")}
            className="absolute right-2 rounded-full p-1 text-muted-foreground hover:bg-muted"
          >
            <XIcon className="size-3.5" />
          </button>
        )
      )}
    </div>
  )

  let index = -1
  const row = (o: Option, children: React.ReactNode, className?: string) => {
    index += 1
    const i = index
    return (
      <li
        key={o.id}
        id={optionId(o)}
        role="option"
        aria-selected={i === active}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => choose(o)}
        onMouseEnter={() => setActive(i)}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm",
          i === active && "bg-muted",
          className
        )}
      >
        {children}
      </li>
    )
  }
  const group = (
    title: string,
    items: React.ReactNode[],
    action?: React.ReactNode
  ) =>
    items.length > 0 && (
      <div role="presentation" className="flex flex-col gap-1">
        <div className="flex items-center justify-between px-2 pt-2 text-xs font-medium text-muted-foreground">
          <span>{title}</span>
          {action}
        </div>
        <ul role="presentation" className="flex flex-col">
          {items}
        </ul>
      </div>
    )
  const byKind = (prefix: string) =>
    options.filter((o) => o.id.startsWith(prefix))

  const panel = (
    <div
      id={`${id}-list`}
      role="listbox"
      aria-label={labels.search}
      className={cn(
        "flex flex-col gap-2",
        variant === "inline" &&
          "absolute inset-x-0 top-full z-50 mt-1 max-h-[70svh] overflow-y-auto rounded-xl border bg-popover p-2 shadow-lg",
        variant === "page" && "rounded-xl border p-2"
      )}
    >
      {loading && !options.length && (
        <p role="status" className="p-3 text-sm text-muted-foreground">
          {labels.loading}
        </p>
      )}
      {empty && (
        <div className="p-6 text-center">
          <p className="text-sm font-medium">
            {labels.noResults.replace("{query}", q)}
          </p>
          <p className="text-xs text-muted-foreground">
            {labels.noResultsHint}
          </p>
        </div>
      )}
      {!q && (
        <>
          {group(
            labels.recent,
            byKind("r-").map((o) =>
              row(
                o,
                <>
                  <ClockIcon
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                  {o.value}
                </>
              )
            ),
            onClearRecent && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onClearRecent}
                className="hover:text-foreground"
              >
                {labels.clearRecent}
              </button>
            )
          )}
          {group(
            labels.popular,
            byKind("p-").map((o) =>
              row(
                o,
                <>
                  <TrendingUpIcon
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                  {o.value}
                </>
              )
            )
          )}
        </>
      )}
      {q && (
        <div
          className={cn(
            "grid gap-2",
            variant !== "inline" && "md:grid-cols-[14rem_1fr]"
          )}
        >
          <div className="flex flex-col gap-2">
            {group(
              labels.suggestions,
              byKind("s-").map((o) =>
                row(
                  o,
                  <>
                    <SearchIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    <span>
                      <Highlight text={o.value} query={q} />
                    </span>
                  </>
                )
              )
            )}
            {group(
              labels.collections,
              byKind("c-").map((o) => {
                const c = r.collections?.find((x) => `c-${x.id}` === o.id)
                return row(
                  o,
                  <>
                    <FolderIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    <span className="flex-1">
                      <Highlight text={o.value} query={q} />
                    </span>
                    {c?.count !== undefined && (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {c.count}
                      </span>
                    )}
                  </>
                )
              })
            )}
            {group(
              labels.pages,
              byKind("pg-").map((o) =>
                row(
                  o,
                  <>
                    <FileTextIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    <Highlight text={o.value} query={q} />
                  </>
                )
              )
            )}
          </div>
          {group(
            labels.products,
            byKind("pr-").map((o) => {
              const p = r.products!.find((x) => `pr-${x.id}` === o.id)!
              return row(
                o,
                <>
                  <span className="size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]}
                      alt=""
                      className="size-full object-cover"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">
                      <Highlight text={p.name} query={q} />
                    </span>
                    {p.vendor && (
                      <span className="text-xs text-muted-foreground">
                        {p.vendor}
                      </span>
                    )}
                  </span>
                  <span className="text-sm font-medium tabular-nums">
                    {formatMoney(p.price, { locale, currency })}
                  </span>
                </>
              )
            })
          )}
        </div>
      )}
      {q && (r.total ?? 0) > 0 && onSubmit && (
        <Button
          variant="ghost"
          className="justify-between"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSubmit(q)}
        >
          {pluralLabel(r.total ?? 0, labels.viewAll, labels.viewAllOne, locale)
            .replace("{count}", String(r.total))
            .replace("{query}", q)}
          <ArrowRightIcon />
        </Button>
      )}
    </div>
  )

  if (variant === "overlay") {
    return (
      <>
        <Button
          variant="ghost"
          size="icon"
          aria-label={labels.search}
          className={className}
          onClick={() => setOpen(true)}
        >
          <SearchIcon />
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="top-4 max-h-[calc(100svh-2rem)] translate-y-0 gap-3 overflow-y-auto sm:max-w-3xl">
            <DialogTitle className="sr-only">{labels.search}</DialogTitle>
            {input}
            {panel}
          </DialogContent>
        </Dialog>
      </>
    )
  }
  return (
    <div
      data-slot="storefront-search"
      className={cn("relative flex flex-col gap-2", className)}
    >
      {input}
      {showPanel && (q || options.length > 0) && panel}
    </div>
  )
}
