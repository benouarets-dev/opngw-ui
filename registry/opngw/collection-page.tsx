"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  LayoutGridIcon,
  Rows3Icon,
  SlidersHorizontalIcon,
  StarIcon,
  XIcon,
} from "lucide-react"

import {
  formatMoney,
  formatNumber,
  type MoneyFormat,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import {
  StorefrontProductCard,
  StorefrontProductGrid,
  type StorefrontProduct,
  type StorefrontProductCardLabels,
} from "@/components/opngw/storefront-product-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A value of a facet with its result count. */
export interface FacetOption {
  value: string
  label: string
  count?: number
  /** A CSS colour for swatch facets. */
  hex?: string
}

/**
 * A filter of the collection: `list` (check boxes), `swatch` (colour dots), `size` (buttons),
 * `rating` (n stars & up), `toggle` (a switch such as In stock) or `price` (a range in cents).
 */
export interface CollectionFacet {
  id: string
  label: string
  type: "list" | "swatch" | "size" | "rating" | "toggle" | "price"
  options?: FacetOption[]
  /** Bounds of a price facet, in cents. */
  min?: number
  max?: number
  /** Starts collapsed. */
  collapsed?: boolean
}

/** What the shopper asked for: chosen facet values, price range, sort and page. */
export interface CollectionQuery {
  /** facet id → chosen values (`["1"]` for a toggle, `["4"]` for 4 stars & up). */
  filters: Record<string, string[]>
  /** In cents; `null` for any price. */
  price: [number, number] | null
  sort: string
  /** 1-based. With `infinite` and `load-more` pagination it is the number of loaded pages. */
  page: number
}

/** The texts of the collection page; `{count}`, `{total}`, `{page}`, `{pages}`, `{stars}`. */
export interface CollectionPageLabels {
  filters: string
  filtersCount: string
  sort: string
  results: string
  /** `results` when the count is singular. */
  resultsOne?: string
  clearAll: string
  remove: string
  apply: string
  showResults: string
  /** `showResults` when the count is singular. */
  showResultsOne?: string
  priceFrom: string
  priceTo: string
  starsUp: string
  loadMore: string
  loading: string
  showing: string
  previous: string
  next: string
  page: string
  noResults: string
  noResultsHint: string
  gridView: string
  listView: string
}

export const COLLECTION_PAGE_LABELS: CollectionPageLabels = {
  filters: "Filters",
  filtersCount: "Filters ({count})",
  sort: "Sort by",
  results: "{count} products",
  resultsOne: "{count} product",
  clearAll: "Clear all",
  remove: "Remove filter {filter}",
  apply: "Apply",
  showResults: "Show {count} results",
  showResultsOne: "Show {count} result",
  priceFrom: "Min",
  priceTo: "Max",
  starsUp: "{stars} & up",
  loadMore: "Load more",
  loading: "Loading more products",
  showing: "Showing {count} of {total}",
  previous: "Previous page",
  next: "Next page",
  page: "Page {page} of {pages}",
  noResults: "No products match these filters",
  noResultsHint: "Try removing a filter or widening the price range.",
  gridView: "Grid",
  listView: "List",
}

/** The sort options of a typical shop. */
export const DEFAULT_SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "best-selling", label: "Best selling" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
]

/** An empty query. */
export const EMPTY_COLLECTION_QUERY: CollectionQuery = {
  filters: {},
  price: null,
  sort: "featured",
  page: 1,
}

/**
 * Filters, sorts and pages a product list in the browser (for small catalogues and demos).
 * `values(item, facetId)` returns the facet values of an item; ratings and toggles compare as
 * "at least". Returns the items of the requested pages, the total and the per-value counts.
 */
export function applyCollectionQuery<T extends StorefrontProduct>(
  items: T[],
  facets: CollectionFacet[],
  query: CollectionQuery,
  values: (item: T, facetId: string) => string[],
  {
    pageSize = 12,
    cumulative = false,
    sorters = {},
  }: {
    pageSize?: number
    /** Returns pages 1..page (load more, infinite) instead of one page. */
    cumulative?: boolean
    sorters?: Record<string, (a: T, b: T) => number>
  } = {}
) {
  const matches = (item: T, skip?: string) =>
    facets.every((f) => {
      if (f.id === skip) return true
      if (f.type === "price") {
        return (
          !query.price ||
          (item.price >= query.price[0] && item.price <= query.price[1])
        )
      }
      const chosen = query.filters[f.id] ?? []
      if (chosen.length === 0) return true
      const have = values(item, f.id)
      if (f.type === "rating") return (item.rating ?? 0) >= Number(chosen[0])
      if (f.type === "toggle") return have.includes("1")
      return chosen.some((c) => have.includes(c))
    })
  const filtered = items.filter((i) => matches(i))
  const builtIn: Record<string, (a: T, b: T) => number> = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    ...sorters,
  }
  const sorted = builtIn[query.sort]
    ? [...filtered].sort(builtIn[query.sort])
    : filtered
  const counts: Record<string, Record<string, number>> = {}
  for (const f of facets) {
    if (f.type === "price") continue
    const pool = items.filter((i) => matches(i, f.id))
    counts[f.id] = Object.fromEntries(
      (f.options ?? []).map((o) => [
        o.value,
        pool.filter((i) =>
          f.type === "rating"
            ? (i.rating ?? 0) >= Number(o.value)
            : values(i, f.id).includes(o.value)
        ).length,
      ])
    )
  }
  const start = cumulative ? 0 : (query.page - 1) * pageSize
  return {
    items: sorted.slice(start, query.page * pageSize),
    total: sorted.length,
    counts,
  }
}

const toggleValue = (list: string[] = [], value: string, single = false) =>
  list.includes(value)
    ? list.filter((v) => v !== value)
    : single
      ? [value]
      : [...list, value]

/**
 * A collection (category) page in the style of a modern storefront: a title and description,
 * the facets in a `sidebar` (a drawer on phones) or always in a `drawer`, active filter chips with
 * Clear all, a result count, a sort menu, a grid/list toggle and the products, paged with
 * `paged` (numbered pages), `load-more` (a button) or `infinite` (loads when the end scrolls into
 * view). Fully controlled by `query`/`onQueryChange`; pass the products and total for the query
 * (`applyCollectionQuery` does it in the browser).
 */
export function CollectionPage({
  title,
  description,
  banner,
  products,
  total,
  facets,
  counts,
  query,
  onQueryChange,
  sortOptions = DEFAULT_SORT_OPTIONS,
  layout = "sidebar",
  pagination = "paged",
  pageSize = 12,
  loading = false,
  cardVariant = "quick-add",
  columns = 3,
  onAddToCart,
  wished,
  onToggleWishlist,
  locale,
  currency,
  linkAs,
  labels: custom,
  cardLabels,
  className,
}: MoneyFormat & {
  title: React.ReactNode
  description?: React.ReactNode
  /** A hero image or promo above the toolbar. */
  banner?: React.ReactNode
  /** Products of the current page (or all loaded pages for load-more and infinite). */
  products: StorefrontProduct[]
  total: number
  facets: CollectionFacet[]
  /** facet id → value → count for the current filters (overrides the options' counts). */
  counts?: Record<string, Record<string, number>>
  query: CollectionQuery
  onQueryChange: (query: CollectionQuery) => void
  sortOptions?: { value: string; label: string }[]
  layout?: "sidebar" | "drawer"
  pagination?: "paged" | "load-more" | "infinite"
  pageSize?: number
  /** The next page is on its way (load-more and infinite). */
  loading?: boolean
  cardVariant?: React.ComponentProps<typeof StorefrontProductCard>["variant"]
  columns?: 2 | 3 | 4
  onAddToCart?: (productId: string, size?: string) => void
  wished?: string[]
  onToggleWishlist?: (productId: string) => void
  linkAs?: React.ElementType
  labels?: Partial<CollectionPageLabels>
  cardLabels?: Partial<StorefrontProductCardLabels>
  className?: string
}) {
  const labels = { ...COLLECTION_PAGE_LABELS, ...custom }
  const [drawer, setDrawer] = React.useState(false)
  const [view, setView] = React.useState<"grid" | "list">("grid")
  const money = (c: number) =>
    formatMoney(c, { locale, currency }, { compact: true })
  const set = (next: Partial<CollectionQuery>) =>
    onQueryChange({ ...query, page: 1, ...next })
  const setFilter = (id: string, values: string[]) =>
    set({ filters: { ...query.filters, [id]: values } })

  const chips: { key: string; label: string; clear: () => void }[] = []
  for (const f of facets) {
    if (f.type === "price") {
      if (query.price)
        chips.push({
          key: f.id,
          label: `${money(query.price[0])}–${money(query.price[1])}`,
          clear: () => set({ price: null }),
        })
      continue
    }
    for (const v of query.filters[f.id] ?? []) {
      const o = f.options?.find((x) => x.value === v)
      chips.push({
        key: `${f.id}:${v}`,
        label:
          f.type === "rating"
            ? labels.starsUp.replace("{stars}", v)
            : f.type === "toggle"
              ? f.label
              : `${o?.label ?? v}`,
        clear: () =>
          setFilter(
            f.id,
            (query.filters[f.id] ?? []).filter((x) => x !== v)
          ),
      })
    }
  }
  const activeCount = chips.length

  const facetPanel = (
    <div className="flex flex-col divide-y">
      {facets.map((f) => (
        <FacetSection
          key={f.id}
          facet={f}
          counts={counts?.[f.id]}
          chosen={query.filters[f.id] ?? []}
          price={query.price}
          onChange={(values) => setFilter(f.id, values)}
          onPrice={(price) => set({ price })}
          locale={locale}
          currency={currency}
          labels={labels}
        />
      ))}
    </div>
  )
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const more = products.length < total

  return (
    <div
      data-slot="collection-page"
      className={cn("flex flex-col gap-6", className)}
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-muted-foreground">{description}</p>
        )}
      </header>
      {banner}
      <div
        className={cn(
          "grid grid-cols-1 gap-8",
          layout === "sidebar" && "lg:grid-cols-[15rem_minmax(0,1fr)]"
        )}
      >
        {layout === "sidebar" && (
          <aside aria-label={labels.filters} className="hidden lg:block">
            {facetPanel}
          </aside>
        )}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(layout === "sidebar" && "lg:hidden")}
              onClick={() => setDrawer(true)}
            >
              <SlidersHorizontalIcon />
              {activeCount
                ? labels.filtersCount.replace("{count}", String(activeCount))
                : labels.filters}
            </Button>
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {pluralLabel(
                total,
                labels.results,
                labels.resultsOne,
                locale
              ).replace("{count}", formatNumber(total, locale))}
            </p>
            <div className="ml-auto flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm">
                <span className="hidden text-muted-foreground sm:inline">
                  {labels.sort}
                </span>
                <select
                  aria-label={labels.sort}
                  value={query.sort}
                  onChange={(e) => set({ sort: e.target.value })}
                  className="h-8 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <div
                role="group"
                className="hidden rounded-lg border p-0.5 sm:flex"
              >
                {(["grid", "list"] as const).map((v) => {
                  const Icon = v === "grid" ? LayoutGridIcon : Rows3Icon
                  return (
                    <Button
                      key={v}
                      variant={view === v ? "secondary" : "ghost"}
                      size="icon-xs"
                      aria-pressed={view === v}
                      aria-label={
                        v === "grid" ? labels.gridView : labels.listView
                      }
                      onClick={() => setView(v)}
                    >
                      <Icon />
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>
          {chips.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <li key={c.key}>
                  <Badge
                    variant="secondary"
                    className="h-7 gap-1 pr-1 pl-2.5 text-sm font-normal"
                  >
                    {c.label}
                    <button
                      type="button"
                      onClick={c.clear}
                      aria-label={labels.remove.replace("{filter}", c.label)}
                      className="rounded-full p-0.5 hover:bg-background"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  </Badge>
                </li>
              ))}
              <li>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => set({ filters: {}, price: null })}
                >
                  {labels.clearAll}
                </Button>
              </li>
            </ul>
          )}
          {products.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
              <p className="font-medium">{labels.noResults}</p>
              <p className="text-sm text-muted-foreground">
                {labels.noResultsHint}
              </p>
              {activeCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => set({ filters: {}, price: null })}
                >
                  {labels.clearAll}
                </Button>
              )}
            </div>
          ) : view === "grid" ? (
            <StorefrontProductGrid columns={columns}>
              {products.map((p) => (
                <StorefrontProductCard
                  key={p.id}
                  product={p}
                  variant={cardVariant}
                  onAddToCart={onAddToCart}
                  wished={wished?.includes(p.id)}
                  onToggleWishlist={onToggleWishlist}
                  locale={locale}
                  currency={currency}
                  linkAs={linkAs}
                  labels={cardLabels}
                />
              ))}
            </StorefrontProductGrid>
          ) : (
            <div className="flex flex-col gap-2">
              {products.map((p) => (
                <StorefrontProductCard
                  key={p.id}
                  product={p}
                  variant="horizontal"
                  onAddToCart={onAddToCart}
                  locale={locale}
                  currency={currency}
                  linkAs={linkAs}
                  labels={cardLabels}
                />
              ))}
            </div>
          )}
          {pagination === "paged" && pages > 1 && (
            <nav
              aria-label={labels.page
                .replace("{page}", String(query.page))
                .replace("{pages}", String(pages))}
              className="flex items-center justify-center gap-1 pt-4"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={query.page <= 1}
                onClick={() =>
                  onQueryChange({ ...query, page: query.page - 1 })
                }
              >
                {labels.previous}
              </Button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Button
                  key={n}
                  variant={n === query.page ? "default" : "ghost"}
                  size="icon-sm"
                  aria-current={n === query.page ? "page" : undefined}
                  onClick={() => onQueryChange({ ...query, page: n })}
                >
                  {n}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={query.page >= pages}
                onClick={() =>
                  onQueryChange({ ...query, page: query.page + 1 })
                }
              >
                {labels.next}
              </Button>
            </nav>
          )}
          {pagination !== "paged" && (
            <div className="flex flex-col items-center gap-2 pt-4">
              <p className="text-sm text-muted-foreground">
                {labels.showing
                  .replace("{count}", String(products.length))
                  .replace("{total}", String(total))}
              </p>
              <div
                className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-muted"
                aria-hidden
              >
                <div
                  className="h-full bg-foreground/60"
                  style={{
                    width: `${(products.length / Math.max(1, total)) * 100}%`,
                  }}
                />
              </div>
              {loading ? (
                <span
                  role="status"
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Spinner /> {labels.loading}
                </span>
              ) : (
                more &&
                (pagination === "load-more" ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      onQueryChange({ ...query, page: query.page + 1 })
                    }
                  >
                    {labels.loadMore}
                  </Button>
                ) : (
                  <InfiniteSentinel
                    onVisible={() =>
                      onQueryChange({ ...query, page: query.page + 1 })
                    }
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="gap-0 p-0">
          <SheetHeader className="border-b">
            <SheetTitle>{labels.filters}</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4">{facetPanel}</div>
          <SheetFooter className="flex-row border-t">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => set({ filters: {}, price: null })}
            >
              {labels.clearAll}
            </Button>
            <Button className="flex-1" onClick={() => setDrawer(false)}>
              {pluralLabel(
                total,
                labels.showResults,
                labels.showResultsOne,
                locale
              ).replace("{count}", String(total))}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

/** Calls `onVisible` while it is in view (an IntersectionObserver in a ref callback). */
function InfiniteSentinel({ onVisible }: { onVisible: () => void }) {
  // A new callback per render re-observes with the current `onVisible`; the cleanup disconnects.
  return (
    <div
      aria-hidden
      className="h-8 w-full"
      ref={(el) => {
        if (!el) return
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) onVisible()
          },
          { rootMargin: "200px" }
        )
        observer.observe(el)
        return () => observer.disconnect()
      }}
    />
  )
}

function FacetSection({
  facet,
  counts,
  chosen,
  price,
  onChange,
  onPrice,
  locale,
  currency,
  labels,
}: MoneyFormat & {
  facet: CollectionFacet
  counts?: Record<string, number>
  chosen: string[]
  price: [number, number] | null
  onChange: (values: string[]) => void
  onPrice: (price: [number, number] | null) => void
  labels: CollectionPageLabels
}) {
  const id = React.useId()
  const count = (o: FacetOption) => counts?.[o.value] ?? o.count
  const options = facet.options ?? []
  let body: React.ReactNode
  if (facet.type === "price") {
    const min = facet.min ?? 0
    const max = facet.max ?? 100000
    body = (
      <PriceRange
        min={min}
        max={max}
        value={price ?? [min, max]}
        onCommit={(v) => onPrice(v[0] <= min && v[1] >= max ? null : v)}
        locale={locale}
        currency={currency}
        labels={labels}
      />
    )
  } else if (facet.type === "toggle") {
    body = (
      <label className="flex items-center justify-between gap-2 text-sm">
        {options[0]?.label ?? facet.label}
        <Switch
          checked={chosen.includes("1")}
          onCheckedChange={(on) => onChange(on ? ["1"] : [])}
        />
      </label>
    )
  } else if (facet.type === "swatch") {
    body = (
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = chosen.includes(o.value)
          const n = count(o)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={n === 0 && !on}
              title={o.label}
              onClick={() => onChange(toggleValue(chosen, o.value))}
              className={cn(
                "flex items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1 text-xs transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40",
                on ? "border-foreground bg-muted" : "hover:border-foreground/40"
              )}
            >
              <span
                aria-hidden
                className="size-4 rounded-full border border-black/10"
                style={{ background: o.hex }}
              />
              {o.label}
              {n !== undefined && (
                <span className="text-muted-foreground tabular-nums">{n}</span>
              )}
            </button>
          )
        })}
      </div>
    )
  } else if (facet.type === "size") {
    body = (
      <div className="grid grid-cols-4 gap-1.5">
        {options.map((o) => {
          const on = chosen.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={count(o) === 0 && !on}
              onClick={() => onChange(toggleValue(chosen, o.value))}
              className={cn(
                "h-8 rounded-md border text-xs transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:line-through disabled:opacity-40",
                on
                  ? "border-foreground bg-foreground text-background"
                  : "hover:border-foreground/40"
              )}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    )
  } else {
    body = (
      <ul className="flex flex-col gap-2">
        {options.map((o) => {
          const on = chosen.includes(o.value)
          const n = count(o)
          return (
            <li key={o.value}>
              <label
                className={cn(
                  "flex items-center gap-2 text-sm",
                  n === 0 && !on && "opacity-50"
                )}
              >
                <Checkbox
                  checked={on}
                  disabled={n === 0 && !on}
                  onCheckedChange={() =>
                    onChange(
                      toggleValue(chosen, o.value, facet.type === "rating")
                    )
                  }
                />
                <span className="flex flex-1 items-center gap-1">
                  {facet.type === "rating" ? (
                    <>
                      <span className="flex" aria-hidden>
                        {Array.from({ length: 5 }, (_, i) => (
                          <StarIcon
                            key={i}
                            className={cn(
                              "size-3.5",
                              i < Number(o.value)
                                ? "fill-warning text-warning"
                                : "text-muted-foreground/30"
                            )}
                          />
                        ))}
                      </span>
                      {labels.starsUp.replace("{stars}", o.value)}
                    </>
                  ) : (
                    o.label
                  )}
                </span>
                {n !== undefined && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {n}
                  </span>
                )}
              </label>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <details open={!facet.collapsed} className="group/facet py-4 first:pt-0">
      <summary
        id={id}
        className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden"
      >
        {facet.label}
        <span className="flex items-center gap-2">
          {chosen.length > 0 && facet.type !== "price" && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {chosen.length}
            </Badge>
          )}
          <ChevronDownIcon
            aria-hidden
            className="size-4 transition group-open/facet:rotate-180"
          />
        </span>
      </summary>
      <div role="group" aria-labelledby={id} className="pt-3">
        {body}
      </div>
    </details>
  )
}

function PriceRange({
  min,
  max,
  value,
  onCommit,
  locale,
  currency,
  labels,
}: MoneyFormat & {
  min: number
  max: number
  value: [number, number]
  onCommit: (value: [number, number]) => void
  labels: CollectionPageLabels
}) {
  const [draft, setDraft] = React.useState<[number, number] | null>(null)
  const shown = draft ?? value
  const unit = 100
  const input = (i: 0 | 1, label: string) => (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <input
        inputMode="numeric"
        value={Math.round(shown[i] / unit)}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value.replace(/\D/g, ""), 10)
          if (!Number.isFinite(n)) return
          const next: [number, number] = [...shown]
          next[i] = Math.max(min, Math.min(max, n * unit))
          setDraft(next)
        }}
        onBlur={() => {
          if (draft)
            onCommit([Math.min(...draft), Math.max(...draft)] as [
              number,
              number,
            ])
          setDraft(null)
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-8 w-full min-w-0 rounded-lg border bg-background px-2 text-sm text-foreground tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
    </label>
  )
  return (
    <div className="flex flex-col gap-4">
      <Slider
        locale={locale ?? "en-US"}
        min={min}
        max={max}
        step={unit}
        value={shown}
        onValueChange={(v) => setDraft(v as [number, number])}
        onValueCommitted={(v) => {
          onCommit(v as [number, number])
          setDraft(null)
        }}
        aria-label={labels.filters}
      />
      <p className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          {formatMoney(shown[0], { locale, currency }, { compact: true })}
        </span>
        <span>
          {formatMoney(shown[1], { locale, currency }, { compact: true })}
        </span>
      </p>
      <div className="flex gap-2">
        {input(0, labels.priceFrom)}
        {input(1, labels.priceTo)}
      </div>
    </div>
  )
}
