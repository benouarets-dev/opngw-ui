"use client"

import {
  ArrowRightIcon,
  BarcodeIcon,
  LoaderIcon,
  PackageIcon,
  SearchIcon,
  Trash2Icon,
  TruckIcon,
  WarehouseIcon,
} from "lucide-react"
import * as React from "react"

import { NumberInput } from "@/components/opngw/number-input"
import {
  fill,
  money,
  type TradesLineItem,
  uid,
  usePropState,
} from "@/components/opngw/trades"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

export type { TradesLineItem } from "@/components/opngw/trades"

/** Where a material comes from: the own warehouse (Lager) or an order (bestellt). */
export type MaterialSource = "warehouse" | "ordered"

/** A material used on a job. Prices in cents per unit. */
export interface Material {
  id: string
  articleId?: string
  articleNumber?: string
  name: string
  quantity: number
  unit: string
  purchasePrice: number
  salePrice: number
  source: MaterialSource
  /** VAT rate in percent; the adapter's default when missing. */
  vatRate?: number
}

/** An article the search or the barcode lookup returns. Prices in cents. */
export interface MaterialArticle {
  id: string
  number?: string
  name: string
  unit?: string
  purchasePrice?: number
  salePrice?: number
  ean?: string
  vatRate?: number
}

/** The texts of the material list. */
export interface MaterialListLabels {
  label: string
  search: string
  searching: string
  noResults: string
  scan: string
  /** `{code}` */
  notFound: string
  /** `{name}` */
  added: string
  article: string
  quantity: string
  unit: string
  purchase: string
  sale: string
  source: string
  sources: Record<MaterialSource, string>
  total: string
  remove: string
  empty: string
  purchaseTotal: string
  saleTotal: string
  margin: string
  /** `{n}` */
  warehouseCount: string
  /** `{n}` */
  orderedCount: string
  export: string
}

export const MATERIAL_LIST_LABELS: MaterialListLabels = {
  label: "Materials",
  search: "Search articles by name or number…",
  searching: "Searching…",
  noResults: "No articles found.",
  scan: "Scan or type a barcode, then Enter",
  notFound: "No article for code {code}.",
  added: "{name} added.",
  article: "Article",
  quantity: "Quantity",
  unit: "Unit",
  purchase: "Purchase",
  sale: "Sale",
  source: "Source",
  sources: { warehouse: "Warehouse", ordered: "Ordered" },
  total: "Total",
  remove: "Remove",
  empty: "No materials yet. Search an article or scan a barcode.",
  purchaseTotal: "Purchase",
  saleTotal: "Sale (net)",
  margin: "Margin",
  warehouseCount: "{n} from the warehouse",
  orderedCount: "{n} ordered",
  export: "Transfer to quote",
}

export const MATERIAL_UNITS = ["pcs", "m", "m²", "kg", "l", "set", "h"]

/**
 * Turns materials into positions of the quote builder (`@opngw/line-items-editor`): one article
 * line per material at its sale price.
 */
export function materialsToLineItems(
  materials: Material[],
  {
    vatRate = 19,
    withNumber = true,
  }: { vatRate?: number; withNumber?: boolean } = {}
): TradesLineItem[] {
  return materials
    .filter((m) => m.quantity > 0)
    .map((m) => ({
      id: uid("line"),
      kind: "item",
      articleId: m.articleId,
      description:
        withNumber && m.articleNumber
          ? `${m.name}\n${m.articleNumber}`
          : m.name,
      quantity: m.quantity,
      unit: m.unit,
      unitPrice: m.salePrice,
      discount: 0,
      vatRate: m.vatRate ?? vatRate,
    }))
}

/** Purchase and sale totals and the margin of materials, in cents. */
export function materialTotals(materials: Material[]) {
  let purchase = 0
  let sale = 0
  for (const m of materials) {
    purchase += Math.round(m.quantity * m.purchasePrice)
    sale += Math.round(m.quantity * m.salePrice)
  }
  return {
    purchase,
    sale,
    margin: sale - purchase,
    marginRate: sale ? (sale - purchase) / sale : 0,
  }
}

/** A cell's column name above it when the row is a card (below @3xl). */
const LABEL =
  "@max-3xl:before:mb-0.5 @max-3xl:before:block @max-3xl:before:text-left @max-3xl:before:text-xs @max-3xl:before:font-normal @max-3xl:before:text-muted-foreground @max-3xl:before:content-[attr(data-label)]"

/**
 * The materials used on a job (Materialerfassung): add articles through the search callback or a
 * barcode (a scanner that types and presses Enter, or a camera reader in the `scanner` slot),
 * edit quantity, unit, purchase and sale price, mark warehouse or ordered, and see the totals and
 * the margin. `onExport` hands the list over as quote builder line items
 * (`materialsToLineItems`).
 */
export function MaterialList({
  materials: materialsProp,
  onMaterialsChange,
  onSearch,
  onLookupCode,
  scanner,
  units = MATERIAL_UNITS,
  onExport,
  vatRate = 19,
  readOnly,
  locale = "de-DE",
  currency = "EUR",
  labels: custom,
  className,
}: {
  materials: Material[]
  onMaterialsChange?: (materials: Material[]) => void
  /** Finds articles for the search box. */
  onSearch?: (query: string) => Promise<MaterialArticle[]>
  /** Resolves a scanned code (EAN, article number) to an article. */
  onLookupCode?: (code: string) => Promise<MaterialArticle | null>
  /** Slot for a camera barcode reader; call `onCode` with each code read. */
  scanner?: (onCode: (code: string) => void) => React.ReactNode
  units?: string[]
  /** Shows Transfer to quote; gets the materials as line items. */
  onExport?: (lineItems: TradesLineItem[], materials: Material[]) => void
  vatRate?: number
  readOnly?: boolean
  locale?: string
  currency?: string
  labels?: Partial<MaterialListLabels>
  className?: string
}) {
  const labels = {
    ...MATERIAL_LIST_LABELS,
    ...custom,
    sources: { ...MATERIAL_LIST_LABELS.sources, ...custom?.sources },
  }
  const [materials, setMaterials] = usePropState(materialsProp)
  const [message, setMessage] = React.useState("")
  const totals = materialTotals(materials)
  const symbol =
    new Intl.NumberFormat(locale ?? "en-US", { style: "currency", currency })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? currency

  function update(next: Material[]) {
    setMaterials(next)
    onMaterialsChange?.(next)
  }

  function patch(id: string, change: Partial<Material>) {
    update(materials.map((m) => (m.id === id ? { ...m, ...change } : m)))
  }

  function addArticle(article: MaterialArticle) {
    const existing = materials.find((m) => m.articleId === article.id)
    if (existing) {
      patch(existing.id, { quantity: existing.quantity + 1 })
    } else {
      update([
        ...materials,
        {
          id: uid("mat"),
          articleId: article.id,
          articleNumber: article.number,
          name: article.name,
          quantity: 1,
          unit: article.unit ?? units[0] ?? "pcs",
          purchasePrice: article.purchasePrice ?? 0,
          salePrice: article.salePrice ?? article.purchasePrice ?? 0,
          source: "warehouse",
          vatRate: article.vatRate,
        },
      ])
    }
    setMessage(fill(labels.added, { name: article.name }))
  }

  async function lookup(code: string) {
    const trimmed = code.trim()
    if (!trimmed || !onLookupCode) return
    const article = await onLookupCode(trimmed)
    if (article) addArticle(article)
    else setMessage(fill(labels.notFound, { code: trimmed }))
  }

  const warehouse = materials.filter((m) => m.source === "warehouse").length

  return (
    <section
      aria-label={labels.label}
      className={cn("@container flex flex-col gap-3", className)}
    >
      {!readOnly && (
        <div className="grid gap-2 @xl:grid-cols-[1fr_16rem]">
          {onSearch && (
            <ArticleSearch
              onSearch={onSearch}
              onPick={addArticle}
              labels={labels}
              locale={locale}
              currency={currency}
            />
          )}
          {onLookupCode && (
            <div className="relative">
              <BarcodeIcon
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                aria-label={labels.scan}
                placeholder={labels.scan}
                className="pl-8 font-mono"
                autoCapitalize="characters"
                autoComplete="off"
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return
                  e.preventDefault()
                  const input = e.currentTarget
                  void lookup(input.value)
                  input.value = ""
                }}
              />
            </div>
          )}
          {scanner && (
            <div className="@xl:col-span-2">
              {scanner((code) => void lookup(code))}
            </div>
          )}
        </div>
      )}
      <p className="min-h-4 text-xs text-muted-foreground" aria-live="polite">
        {message}
      </p>

      <div className="overflow-x-auto rounded-xl border">
        {/* Below @3xl every material is a card with labelled fields (data-label). */}
        <table className="w-full text-sm @max-3xl:block @3xl:min-w-[52rem]">
          <thead className="bg-muted/60 text-xs text-muted-foreground @max-3xl:hidden">
            <tr>
              <th className="min-w-48 px-3 py-2 text-left font-medium">
                {labels.article}
              </th>
              <th className="w-36 px-2 py-2 text-left font-medium">
                {labels.quantity}
              </th>
              <th className="w-24 px-2 py-2 text-left font-medium">
                {labels.unit}
              </th>
              <th className="w-32 px-2 py-2 text-right font-medium">
                {labels.purchase}
              </th>
              <th className="w-32 px-2 py-2 text-right font-medium">
                {labels.sale}
              </th>
              <th className="w-36 px-2 py-2 text-left font-medium">
                {labels.source}
              </th>
              <th className="w-28 px-3 py-2 text-right font-medium">
                {labels.total}
              </th>
              {!readOnly && <th className="w-10" />}
            </tr>
          </thead>
          <tbody className="@max-3xl:block">
            {materials.map((m) => (
              <tr
                key={m.id}
                className="border-t align-middle first:border-t-0 @max-3xl:grid @max-3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @max-3xl:gap-x-2 @max-3xl:gap-y-2 @max-3xl:p-3 @max-3xl:*:block @max-3xl:*:p-0 @3xl:first:border-t"
              >
                <td className="px-3 py-2 @max-3xl:col-span-2 @max-3xl:row-start-1">
                  <div className="font-medium">{m.name}</div>
                  {m.articleNumber && (
                    <div className="font-mono text-xs text-muted-foreground">
                      {m.articleNumber}
                    </div>
                  )}
                </td>
                <td
                  data-label={labels.quantity}
                  className={cn("px-2 py-2 @max-3xl:col-start-1", LABEL)}
                >
                  {readOnly ? (
                    <span className="tabular-nums">
                      {m.quantity.toLocaleString(locale ?? "en-US")}
                    </span>
                  ) : (
                    <NumberInput
                      aria-label={`${labels.quantity}: ${m.name}`}
                      value={m.quantity}
                      onValueChange={(v) => patch(m.id, { quantity: v ?? 0 })}
                      min={0}
                      step={m.unit === "pcs" || m.unit === "set" ? 1 : 0.5}
                      locale={locale}
                      size="sm"
                    />
                  )}
                </td>
                <td
                  data-label={labels.unit}
                  className={cn("px-2 py-2 @max-3xl:col-start-2", LABEL)}
                >
                  {readOnly ? (
                    m.unit
                  ) : (
                    <NativeSelect
                      size="sm"
                      aria-label={`${labels.unit}: ${m.name}`}
                      value={m.unit}
                      onChange={(e) => patch(m.id, { unit: e.target.value })}
                    >
                      {[...new Set([...units, m.unit])].map((u) => (
                        <NativeSelectOption key={u} value={u}>
                          {u}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  )}
                </td>
                {(["purchasePrice", "salePrice"] as const).map((field) => (
                  <td
                    key={field}
                    data-label={
                      field === "purchasePrice" ? labels.purchase : labels.sale
                    }
                    className={cn(
                      "px-2 py-2 text-right @max-3xl:text-left",
                      field === "purchasePrice"
                        ? "@max-3xl:col-start-1"
                        : "@max-3xl:col-start-2",
                      LABEL
                    )}
                  >
                    {readOnly ? (
                      <span className="tabular-nums">
                        {money(m[field], locale, currency)}
                      </span>
                    ) : (
                      <NumberInput
                        aria-label={`${field === "purchasePrice" ? labels.purchase : labels.sale}: ${m.name}`}
                        value={m[field] / 100}
                        onValueChange={(v) =>
                          patch(m.id, { [field]: Math.round((v ?? 0) * 100) })
                        }
                        min={0}
                        step={0.01}
                        format={{
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }}
                        unit={symbol}
                        stepper={false}
                        locale={locale}
                        size="sm"
                      />
                    )}
                  </td>
                ))}
                <td
                  data-label={labels.source}
                  className={cn("px-2 py-2 @max-3xl:col-start-1", LABEL)}
                >
                  {readOnly ? (
                    <SourceTag source={m.source} labels={labels} />
                  ) : (
                    <NativeSelect
                      size="sm"
                      aria-label={`${labels.source}: ${m.name}`}
                      value={m.source}
                      onChange={(e) =>
                        patch(m.id, {
                          source: e.target.value as MaterialSource,
                        })
                      }
                    >
                      <NativeSelectOption value="warehouse">
                        {labels.sources.warehouse}
                      </NativeSelectOption>
                      <NativeSelectOption value="ordered">
                        {labels.sources.ordered}
                      </NativeSelectOption>
                    </NativeSelect>
                  )}
                </td>
                <td
                  data-label={labels.total}
                  className={cn(
                    "px-3 py-2 text-right font-medium tabular-nums @max-3xl:col-start-2 @max-3xl:self-end",
                    LABEL
                  )}
                >
                  {money(
                    Math.round(m.quantity * m.salePrice),
                    locale,
                    currency
                  )}
                </td>
                {!readOnly && (
                  <td className="pr-2 @max-3xl:col-start-3 @max-3xl:row-start-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`${labels.remove}: ${m.name}`}
                      onClick={() =>
                        update(materials.filter((x) => x.id !== m.id))
                      }
                    >
                      <Trash2Icon />
                    </Button>
                  </td>
                )}
              </tr>
            ))}
            {!materials.length && (
              <tr className="@max-3xl:block">
                <td
                  colSpan={8}
                  className="px-3 py-10 text-center text-muted-foreground @max-3xl:block"
                >
                  <PackageIcon className="mx-auto mb-2 size-5" aria-hidden />
                  {labels.empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <WarehouseIcon className="size-3.5" aria-hidden />
            {fill(labels.warehouseCount, { n: warehouse })}
          </span>
          <span className="inline-flex items-center gap-1">
            <TruckIcon className="size-3.5" aria-hidden />
            {fill(labels.orderedCount, { n: materials.length - warehouse })}
          </span>
        </div>
        <dl className="ml-auto grid grid-cols-3 gap-x-6 text-right text-sm">
          <dt className="text-xs text-muted-foreground">
            {labels.purchaseTotal}
          </dt>
          <dt className="text-xs text-muted-foreground">{labels.saleTotal}</dt>
          <dt className="text-xs text-muted-foreground">{labels.margin}</dt>
          <dd className="tabular-nums">
            {money(totals.purchase, locale, currency)}
          </dd>
          <dd className="font-semibold tabular-nums">
            {money(totals.sale, locale, currency)}
          </dd>
          <dd
            className={cn(
              "tabular-nums",
              totals.margin < 0 ? "text-destructive" : "text-success"
            )}
          >
            {money(totals.margin, locale, currency)}{" "}
            <span className="text-xs">
              ({Math.round(totals.marginRate * 100)} %)
            </span>
          </dd>
        </dl>
        {onExport && (
          <Button
            onClick={() =>
              onExport(materialsToLineItems(materials, { vatRate }), materials)
            }
            disabled={!materials.length}
          >
            {labels.export} <ArrowRightIcon />
          </Button>
        )}
      </div>
    </section>
  )
}

function SourceTag({
  source,
  labels,
}: {
  source: MaterialSource
  labels: MaterialListLabels
}) {
  const Icon = source === "warehouse" ? WarehouseIcon : TruckIcon
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <Icon className="size-3.5 text-muted-foreground" aria-hidden />
      {labels.sources[source]}
    </span>
  )
}

/** A combobox over `onSearch`: type, arrow through the results, Enter adds. */
function ArticleSearch({
  onSearch,
  onPick,
  labels,
  locale,
  currency,
}: {
  onSearch: (query: string) => Promise<MaterialArticle[]>
  onPick: (article: MaterialArticle) => void
  labels: MaterialListLabels
  locale: string
  currency: string
}) {
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<MaterialArticle[]>([])
  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const latest = React.useRef(0)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const listId = React.useId()

  function search(text: string) {
    setQuery(text)
    setOpen(true)
    clearTimeout(timer.current)
    const ticket = ++latest.current
    setLoading(true)
    timer.current = setTimeout(() => {
      void onSearch(text).then((found) => {
        if (ticket !== latest.current) return
        setResults(found)
        setActive(0)
        setLoading(false)
      })
    }, 200)
  }

  function pick(article: MaterialArticle) {
    onPick(article)
    setQuery("")
    setOpen(false)
    setResults([])
  }

  return (
    <div className="relative">
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && results[active] ? `${listId}-${active}` : undefined
        }
        aria-label={labels.search}
        placeholder={labels.search}
        className="pl-8"
        value={query}
        onChange={(e) => search(e.target.value)}
        onFocus={() => search(query)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
            setActive(Math.max(0, Math.min(active + 1, results.length - 1)))
          } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setActive(Math.max(active - 1, 0))
          } else if (e.key === "Enter" && open && results[active]) {
            e.preventDefault()
            pick(results[active])
          } else if (e.key === "Escape") setOpen(false)
        }}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.article}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {loading && !results.length && (
            <li className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground">
              <LoaderIcon className="size-3.5 animate-spin" aria-hidden />{" "}
              {labels.searching}
            </li>
          )}
          {!loading && !results.length && (
            <li className="px-2 py-2 text-xs text-muted-foreground">
              {labels.noResults}
            </li>
          )}
          {results.map((a, i) => (
            <li
              key={a.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                i === active && "bg-accent text-accent-foreground"
              )}
              onMouseDown={(e) => {
                e.preventDefault()
                pick(a)
              }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="w-20 shrink-0 font-mono text-xs text-muted-foreground">
                {a.number}
              </span>
              <span className="min-w-0 flex-1 truncate">{a.name}</span>
              {a.salePrice !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {money(a.salePrice, locale, currency)}/{a.unit}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
