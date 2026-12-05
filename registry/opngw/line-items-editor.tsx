"use client"

import {
  BookOpenIcon,
  CopyIcon,
  GripVerticalIcon,
  HeadingIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SigmaIcon,
  TextIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

import {
  type ArticleLine,
  computeTotals,
  DEFAULT_VAT_RATES,
  type DocumentTotals,
  EMPTY_LINE_ITEMS,
  formatMoney,
  type LineItem,
  lineId,
  type LineItemsValue,
  newArticleLine,
  type TextLine,
} from "@/components/opngw/business-document"
import { NumberInput } from "@/components/opngw/number-input"
import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export {
  computeTotals,
  DEFAULT_VAT_RATES,
  formatMoney,
  lineTotal,
} from "@/components/opngw/business-document"
export type {
  ArticleLine,
  DocumentTotals,
  LineItem,
  LineItemsValue,
  PriceMode,
  SubtotalLine,
  TextLine,
  VatGroup,
} from "@/components/opngw/business-document"

/** An article the article search returns; `unitPrice` in cents. */
export interface Article {
  id: string
  name: string
  /** Article number, shown in the search. */
  number?: string
  description?: string
  unit?: string
  unitPrice?: number
  vatRate?: number
}

/** A unit of the unit select. */
export interface UnitOption {
  value: string
  label: string
}

export const DEFAULT_UNITS: UnitOption[] = [
  { value: "pcs", label: "pcs" },
  { value: "h", label: "h" },
  { value: "day", label: "day" },
  { value: "flat", label: "flat" },
  { value: "km", label: "km" },
  { value: "week", label: "week" },
  { value: "year", label: "year" },
  { value: "month", label: "month" },
  { value: "m", label: "m" },
  { value: "m²", label: "m²" },
  { value: "kg", label: "kg" },
  { value: "l", label: "l" },
]

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the line items editor. `{n}`, `{total}`, `{rate}` and `{percent}` are filled in. */
export interface LineItemsEditorLabels {
  caption: string
  position: string
  description: string
  descriptionPlaceholder: string
  quantity: string
  unit: string
  unitPrice: string
  unitPriceNet: string
  unitPriceGross: string
  discount: string
  vat: string
  total: string
  actions: string
  customRate: string
  searchArticles: string
  noArticles: string
  move: string
  moved: string
  rowActions: string
  moveUp: string
  moveDown: string
  duplicate: string
  remove: string
  makeHeading: string
  makeNote: string
  heading: string
  note: string
  headingPlaceholder: string
  notePlaceholder: string
  subtotal: string
  addItem: string
  addText: string
  addSubtotal: string
  catalogue: string
  catalogueTitle: string
  catalogueSearch: string
  articleNumber: string
  article: string
  add: string
  shortcuts: string
  priceEntry: string
  net: string
  gross: string
  documentDiscount: string
  smallBusiness: string
  smallBusinessNote: string
  itemsTotal: string
  discountLine: string
  netAtRate: string
  vatAtRate: string
  totalNet: string
  totalVat: string
  totalGross: string
  totals: string
  empty: string
}

export const LINE_ITEMS_EDITOR_LABELS: LineItemsEditorLabels = {
  caption: "Positions",
  position: "Pos.",
  description: "Article / description",
  descriptionPlaceholder: "Description (more lines become details)",
  quantity: "Quantity",
  unit: "Unit",
  unitPrice: "Unit price",
  unitPriceNet: "Unit price (net)",
  unitPriceGross: "Unit price (gross)",
  discount: "Disc. %",
  vat: "VAT",
  total: "Total",
  actions: "Actions",
  customRate: "Custom…",
  searchArticles: "Pick an article…",
  noArticles: "No articles found.",
  move: "Move position {n} (drag, or use the arrow keys)",
  moved: "Moved to row {n}.",
  rowActions: "Actions of row {n}",
  moveUp: "Move up",
  moveDown: "Move down",
  duplicate: "Duplicate",
  remove: "Delete",
  makeHeading: "Show as heading",
  makeNote: "Show as note",
  heading: "Heading",
  note: "Note",
  headingPlaceholder: "Heading",
  notePlaceholder: "Note text",
  subtotal: "Subtotal",
  addItem: "Position",
  addText: "Text",
  addSubtotal: "Subtotal",
  catalogue: "Catalogue",
  catalogueTitle: "Article catalogue",
  catalogueSearch: "Search by name or number…",
  articleNumber: "No.",
  article: "Article",
  add: "Add",
  shortcuts: "Enter: new row · ⌘D: duplicate · ⌘↑ ↓: move",
  priceEntry: "Prices",
  net: "Net",
  gross: "Gross",
  documentDiscount: "Discount on total (%)",
  smallBusiness: "Small business (§19 UStG)",
  smallBusinessNote:
    "No VAT is charged under §19 UStG (small business regulation).",
  itemsTotal: "Positions total",
  discountLine: "Discount {percent} %",
  netAtRate: "Net at {rate} %",
  vatAtRate: "VAT {rate} %",
  totalNet: "Total net",
  totalVat: "Total VAT",
  totalGross: "Total gross",
  totals: "Totals",
  empty: "No positions yet.",
}

/* ------------------------------------------------------------------------------------------------
 * Editor
 * ---------------------------------------------------------------------------------------------- */

export interface LineItemsEditorProps {
  /** Rows and settings. Leave undefined for an uncontrolled editor. */
  value?: LineItemsValue
  defaultValue?: Partial<LineItemsValue>
  onValueChange?: (value: LineItemsValue) => void
  /**
   * Posts the rows as JSON under this name (and the settings as JSON under `<name>.options`)
   * inside a form.
   */
  name?: string
  /** Formatting of numbers and money. */
  locale?: string
  /** ISO 4217 code; amounts are cents of it. */
  currency?: string
  units?: UnitOption[]
  /** The rates of the VAT select; any other rate can be typed after “Custom…”. */
  vatRates?: number[]
  /** The rate of new positions. */
  defaultVatRate?: number
  /** The unit of new positions. */
  defaultUnit?: string
  /** Turns on the article search above each description. */
  onSearchArticles?: (query: string) => Promise<Article[]>
  /** The net/gross toggle, the document discount and the small business switch. */
  settings?: boolean
  /** The “Subtotal” row type. */
  subtotals?: boolean
  labels?: Partial<LineItemsEditorLabels>
  className?: string
}

/** Grid placement of the cells when a row is a card (below @3xl). */
const AT = {
  grip: "@max-3xl:col-start-1 @max-3xl:row-start-1",
  menu: "@max-3xl:col-start-4 @max-3xl:row-start-1 @max-3xl:justify-self-end",
  label:
    "@max-3xl:before:mb-0.5 @max-3xl:before:block @max-3xl:before:text-left @max-3xl:before:text-xs @max-3xl:before:font-normal @max-3xl:before:text-muted-foreground @max-3xl:before:content-[attr(data-label)]",
}

/**
 * The positions table of a quote or invoice: number, article or description (several lines),
 * quantity, unit, unit price, discount, VAT rate and line total per row. Rows reorder by drag and
 * drop on the grip or with the arrow keys on it, can be duplicated and deleted; text rows
 * (headings, notes) and subtotal rows sit between them. Under the table: net or gross entry, a
 * discount on the total, the small business option (§19 UStG) and the totals per VAT rate. Money
 * is integer cents throughout (see `computeTotals`). Inside a form the rows are posted as JSON under
 * `name`.
 */
export function LineItemsEditor({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  locale = "de-DE",
  currency = "EUR",
  units = DEFAULT_UNITS,
  vatRates = DEFAULT_VAT_RATES,
  defaultVatRate = vatRates[0] ?? 19,
  defaultUnit = units[0]?.value ?? "pcs",
  onSearchArticles,
  settings = true,
  subtotals = true,
  labels: custom,
  className,
}: LineItemsEditorProps) {
  const labels = { ...LINE_ITEMS_EDITOR_LABELS, ...custom }
  const [inner, setInner] = React.useState<LineItemsValue>(() => ({
    ...EMPTY_LINE_ITEMS,
    ...defaultValue,
  }))
  const value = valueProp ?? inner
  const { items } = value
  const totals = computeTotals(items, value)
  const money = (cents: number) => formatMoney(cents, locale, currency)
  const percent = (n: number) =>
    new Intl.NumberFormat(locale ?? "en-US", {
      maximumFractionDigits: 2,
    }).format(n)

  const table = React.useRef<HTMLTableElement>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [customRates, setCustomRates] = React.useState<Set<string>>(
    () => new Set()
  )
  const [armed, setArmed] = React.useState<string>()
  const [dragging, setDragging] = React.useState<string>()
  const [drop, setDrop] = React.useState<{
    id: string
    after: boolean
  }>()
  const articles = React.useRef(new Map<string, Article>())

  function commit(next: Partial<LineItemsValue>) {
    const merged = { ...value, ...next }
    if (valueProp === undefined) setInner(merged)
    onValueChange?.(merged)
  }

  function setItems(next: LineItem[]) {
    commit({ items: next })
  }

  function patch(
    id: string,
    changes: Partial<ArticleLine> | Partial<TextLine>
  ) {
    setItems(
      items.map((item) =>
        item.id === id ? ({ ...item, ...changes } as LineItem) : item
      )
    )
  }

  /** Inserts `row` after `after` (or at the end) and moves focus into it. */
  function insert(row: LineItem, after?: string) {
    const index = after ? items.findIndex((i) => i.id === after) : -1
    const next = [...items]
    next.splice(index < 0 ? next.length : index + 1, 0, row)
    flushSync(() => setItems(next))
    const created = table.current?.querySelector<HTMLElement>(
      `[data-row="${CSS.escape(row.id)}"]`
    )
    ;(
      created?.querySelector<HTMLElement>("textarea") ??
      created?.querySelector<HTMLElement>("[data-grip]")
    )?.focus()
  }

  function add(
    kind: LineItem["kind"],
    after?: string,
    defaults?: Partial<ArticleLine>
  ) {
    const row: LineItem =
      kind === "item"
        ? newArticleLine({
            unit: defaultUnit,
            vatRate: defaultVatRate,
            ...defaults,
          })
        : kind === "text"
          ? { id: lineId(), kind: "text", text: "", style: "heading" }
          : { id: lineId(), kind: "subtotal" }
    insert(row, after)
  }

  function duplicate(id: string) {
    const row = items.find((i) => i.id === id)
    if (row) insert({ ...row, id: lineId() }, id)
  }

  /**
   * Row shortcuts: Enter (outside the description) or ⌘/Ctrl+Enter adds a position below,
   * ⌘/Ctrl+D duplicates the row, ⌘/Ctrl+↑ and ↓ move it.
   */
  function rowKeyDown(event: React.KeyboardEvent, id: string, index: number) {
    const mod = event.metaKey || event.ctrlKey
    const target = event.target as HTMLElement
    if (target.closest("[role=menu], [role=listbox]")) return
    if (!mod && target.closest("[data-grip]")) return
    if (event.key === "Enter" && !event.shiftKey && !event.altKey) {
      if (target instanceof HTMLTextAreaElement && !mod) return
      if (target instanceof HTMLButtonElement) return
      event.preventDefault()
      add("item", id)
    } else if (mod && event.key.toLowerCase() === "d") {
      event.preventDefault()
      duplicate(id)
    } else if (mod && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault()
      move(id, index + (event.key === "ArrowUp" ? -1 : 1))
      requestAnimationFrame(() => target.focus())
    }
  }

  function addArticle(article: Article) {
    add("item", undefined, articleFields(article))
  }

  function articleFields(article: Article): Partial<ArticleLine> {
    return {
      articleId: article.id,
      articleNumber: article.number,
      description: [article.name, article.description]
        .filter(Boolean)
        .join("\n"),
      ...(article.unit ? { unit: article.unit } : {}),
      ...(article.unitPrice !== undefined
        ? { unitPrice: article.unitPrice }
        : {}),
      ...(article.vatRate !== undefined ? { vatRate: article.vatRate } : {}),
    }
  }

  function remove(id: string) {
    setItems(items.filter((i) => i.id !== id))
  }

  /** Moves row `id` to `to` (an index in the list without it) and keeps focus on its grip. */
  function move(id: string, to: number, focus = false) {
    const from = items.findIndex((i) => i.id === id)
    if (from < 0) return
    const rest = items.filter((i) => i.id !== id)
    const target = Math.max(0, Math.min(rest.length, to))
    if (target === from) return
    rest.splice(target, 0, items[from])
    flushSync(() => {
      setItems(rest)
      setAnnouncement(labels.moved.replace("{n}", String(target + 1)))
    })
    if (focus) {
      table.current
        ?.querySelector<HTMLElement>(`[data-grip="${CSS.escape(id)}"]`)
        ?.focus()
    }
  }

  function gripKeyDown(event: React.KeyboardEvent, id: string, index: number) {
    const keys: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: items.length - 1,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    move(id, keys[event.key], true)
  }

  function dragOver(event: React.DragEvent<HTMLTableRowElement>, id: string) {
    if (!dragging) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    const box = event.currentTarget.getBoundingClientRect()
    const after = event.clientY > box.top + box.height / 2
    if (drop?.id !== id || drop.after !== after) setDrop({ id, after })
  }

  function dropRow(event: React.DragEvent) {
    event.preventDefault()
    if (dragging && drop && drop.id !== dragging) {
      const rest = items.filter((i) => i.id !== dragging)
      const index = rest.findIndex((i) => i.id === drop.id)
      move(dragging, index + (drop.after ? 1 : 0))
    }
    endDrag()
  }

  function endDrag() {
    setDragging(undefined)
    setArmed(undefined)
    setDrop(undefined)
  }

  async function searchArticles(query: string): Promise<SelectOption[]> {
    const found = (await onSearchArticles?.(query)) ?? []
    for (const article of found) articles.current.set(article.id, article)
    return found.map((article) => ({
      value: article.id,
      label: article.name,
      description: [
        article.number,
        article.unitPrice === undefined
          ? undefined
          : `${money(article.unitPrice)}${article.unit ? ` / ${article.unit}` : ""}`,
      ]
        .filter(Boolean)
        .join(" · "),
    }))
  }

  function pickArticle(id: string, articleId: string | null) {
    const article = articleId ? articles.current.get(articleId) : undefined
    if (!article) return
    patch(id, articleFields(article))
  }

  const symbol =
    new Intl.NumberFormat(locale ?? "en-US", { style: "currency", currency })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? currency
  const columns = 9
  let position = 0

  return (
    <div className={cn("@container flex min-w-0 flex-col gap-4", className)}>
      {name && (
        <>
          <input type="hidden" name={name} value={JSON.stringify(items)} />
          <input
            type="hidden"
            name={`${name}.options`}
            value={JSON.stringify({
              priceMode: value.priceMode,
              discount: value.discount,
              smallBusiness: value.smallBusiness,
            })}
          />
        </>
      )}
      <div className="relative overflow-x-auto rounded-lg border">
        <table
          ref={table}
          // Below @3xl every row becomes a card: the cells flow into a grid with their column
          // name above them (data-label), so nothing scrolls sideways on phones.
          className="w-full border-collapse text-sm @max-3xl:block @3xl:min-w-[56rem]"
          onDragOver={(event) => dragging && event.preventDefault()}
          onDrop={dropRow}
        >
          <caption className="sr-only">{labels.caption}</caption>
          <thead className="bg-muted/50 text-xs text-muted-foreground @max-3xl:hidden">
            <tr className="border-b">
              <th scope="col" className="w-16 px-2 py-2 text-left font-medium">
                {labels.position}
              </th>
              <th
                scope="col"
                className="min-w-60 px-2 py-2 text-left font-medium"
              >
                {labels.description}
              </th>
              <th scope="col" className="w-20 px-2 py-2 text-right font-medium">
                {labels.quantity}
              </th>
              <th scope="col" className="w-22 px-2 py-2 text-left font-medium">
                {labels.unit}
              </th>
              <th scope="col" className="w-28 px-2 py-2 text-right font-medium">
                {value.priceMode === "gross"
                  ? labels.unitPriceGross
                  : labels.unitPriceNet}
              </th>
              <th scope="col" className="w-16 px-2 py-2 text-right font-medium">
                {labels.discount}
              </th>
              <th scope="col" className="w-24 px-2 py-2 text-left font-medium">
                {labels.vat}
              </th>
              <th scope="col" className="w-28 px-2 py-2 text-right font-medium">
                {labels.total}
              </th>
              <th scope="col" className="w-10 px-1 py-2">
                <span className="sr-only">{labels.actions}</span>
              </th>
            </tr>
          </thead>
          <tbody
            className="@max-3xl:block"
            onKeyDown={(event) => {
              const row = (event.target as HTMLElement).closest<HTMLElement>(
                "[data-row]"
              )
              const rowId = row?.dataset.row
              const index = items.findIndex((i) => i.id === rowId)
              if (rowId && index >= 0) rowKeyDown(event, rowId, index)
            }}
          >
            {items.length === 0 && (
              <tr className="@max-3xl:block">
                <td
                  colSpan={columns}
                  className="px-3 py-8 text-center text-muted-foreground @max-3xl:block"
                >
                  {labels.empty}
                </td>
              </tr>
            )}
            {items.map((item, index) => {
              const number = item.kind === "item" ? ++position : undefined
              const rowName =
                number !== undefined ? String(number) : `${index + 1}`
              const fill = (text: string) => text.replace("{n}", rowName)
              const indicator =
                drop?.id === item.id && dragging && dragging !== item.id
                  ? drop.after
                    ? "shadow-[inset_0_-2px_0_var(--color-primary)]"
                    : "shadow-[inset_0_2px_0_var(--color-primary)]"
                  : undefined
              const grip = (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-grip={item.id}
                    aria-label={fill(labels.move)}
                    className="flex h-7 w-5 cursor-grab items-center justify-center rounded text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                    onPointerDown={() => setArmed(item.id)}
                    onPointerUp={() => !dragging && setArmed(undefined)}
                    onKeyDown={(event) => gripKeyDown(event, item.id, index)}
                  >
                    <GripVerticalIcon className="size-4" />
                  </button>
                  {number !== undefined && (
                    <span className="min-w-5 text-xs text-muted-foreground tabular-nums">
                      {number}
                    </span>
                  )}
                </div>
              )
              const menu = (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={fill(labels.rowActions)}
                      />
                    }
                  >
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-44">
                    <DropdownMenuItem
                      disabled={index === 0}
                      onClick={() => move(item.id, index - 1)}
                    >
                      {labels.moveUp}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={index === items.length - 1}
                      onClick={() => move(item.id, index + 1)}
                    >
                      {labels.moveDown}
                    </DropdownMenuItem>
                    {item.kind === "text" && (
                      <DropdownMenuItem
                        onClick={() =>
                          patch(item.id, {
                            style: item.style === "note" ? "heading" : "note",
                          })
                        }
                      >
                        {item.style === "note"
                          ? labels.makeHeading
                          : labels.makeNote}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => add("item", item.id)}>
                      <PlusIcon /> {labels.addItem}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => add("text", item.id)}>
                      <TextIcon /> {labels.addText}
                    </DropdownMenuItem>
                    {subtotals && (
                      <DropdownMenuItem
                        onClick={() => add("subtotal", item.id)}
                      >
                        <SigmaIcon /> {labels.addSubtotal}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => duplicate(item.id)}>
                      <CopyIcon /> {labels.duplicate}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => remove(item.id)}
                    >
                      <Trash2Icon /> {labels.remove}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )
              const rowProps = {
                "data-row": item.id,
                draggable: armed === item.id,
                onDragStart: (event: React.DragEvent) => {
                  event.dataTransfer.effectAllowed = "move"
                  event.dataTransfer.setData("text/plain", item.id)
                  setDragging(item.id)
                },
                onDragOver: (event: React.DragEvent<HTMLTableRowElement>) =>
                  dragOver(event, item.id),
                onDragEnd: endDrag,
                className: cn(
                  "border-b align-top last:border-b-0 @max-3xl:grid @max-3xl:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1fr)_2rem] @max-3xl:gap-x-2 @max-3xl:gap-y-1.5 @max-3xl:p-2 @max-3xl:*:block @max-3xl:*:p-0",
                  dragging === item.id && "opacity-40",
                  indicator
                ),
              }

              if (item.kind === "subtotal") {
                return (
                  <tr key={item.id} {...rowProps}>
                    <td className={cn("px-2 py-2", AT.grip)}>{grip}</td>
                    <th
                      scope="row"
                      colSpan={6}
                      className="px-2 py-2.5 text-right text-xs font-medium tracking-wide text-muted-foreground uppercase @max-3xl:col-start-2 @max-3xl:self-center @max-3xl:text-left"
                    >
                      {labels.subtotal}
                    </th>
                    <td className="px-2 py-2.5 text-right font-medium tabular-nums @max-3xl:col-start-3 @max-3xl:self-center">
                      {money(totals.subtotals[item.id] ?? 0)}
                    </td>
                    <td className={cn("px-1 py-1.5", AT.menu)}>{menu}</td>
                  </tr>
                )
              }

              if (item.kind === "text") {
                const heading = item.style !== "note"
                return (
                  <tr
                    key={item.id}
                    {...rowProps}
                    className={cn(rowProps.className, "bg-muted/20")}
                  >
                    <td className={cn("px-2 py-2", AT.grip)}>{grip}</td>
                    <td
                      colSpan={7}
                      className="px-2 py-1.5 @max-3xl:col-span-2 @max-3xl:col-start-2 @max-3xl:row-start-1"
                    >
                      <div className="flex items-start gap-2 @max-3xl:flex-col @max-3xl:items-stretch @max-3xl:gap-1">
                        <span className="mt-1.5 inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground @max-3xl:mt-0">
                          {heading ? (
                            <HeadingIcon className="size-3.5" aria-hidden />
                          ) : (
                            <TextIcon className="size-3.5" aria-hidden />
                          )}
                          {heading ? labels.heading : labels.note}
                        </span>
                        <Textarea
                          aria-label={`${heading ? labels.heading : labels.note} ${index + 1}`}
                          value={item.text}
                          rows={1}
                          placeholder={
                            heading
                              ? labels.headingPlaceholder
                              : labels.notePlaceholder
                          }
                          onChange={(event) =>
                            patch(item.id, { text: event.target.value })
                          }
                          className={cn(
                            "min-h-8 py-1",
                            heading && "font-semibold"
                          )}
                        />
                      </div>
                    </td>
                    <td className={cn("px-1 py-1.5", AT.menu)}>{menu}</td>
                  </tr>
                )
              }

              const custom =
                customRates.has(item.id) || !vatRates.includes(item.vatRate)
              return (
                <tr key={item.id} {...rowProps}>
                  <td className={cn("px-2 py-2", AT.grip)}>{grip}</td>
                  <td
                    className={cn(
                      "px-2 py-1.5",
                      "@max-3xl:col-span-2 @max-3xl:col-start-2 @max-3xl:row-start-1"
                    )}
                  >
                    <div className="flex flex-col gap-1.5">
                      {onSearchArticles && (
                        <SelectBox
                          size="sm"
                          searchable
                          value={null}
                          onSearch={searchArticles}
                          onValueChange={(id) => pickArticle(item.id, id)}
                          aria-label={`${labels.searchArticles} ${rowName}`}
                          labels={{
                            placeholder: labels.searchArticles,
                            empty: labels.noArticles,
                          }}
                        />
                      )}
                      <Textarea
                        aria-label={fill(`${labels.description} {n}`)}
                        value={item.description}
                        rows={1}
                        placeholder={labels.descriptionPlaceholder}
                        onChange={(event) =>
                          patch(item.id, { description: event.target.value })
                        }
                        className="min-h-8 py-1"
                      />
                    </div>
                  </td>
                  <td
                    data-label={labels.quantity}
                    className={cn(
                      "px-2 py-1.5",
                      AT.label,
                      "@max-3xl:col-start-2"
                    )}
                  >
                    <NumberInput
                      size="sm"
                      stepper={false}
                      locale={locale}
                      min={0}
                      step={0.0001}
                      format={{ maximumFractionDigits: 4 }}
                      value={item.quantity}
                      onValueChange={(n) =>
                        patch(item.id, { quantity: n ?? 0 })
                      }
                      aria-label={fill(`${labels.quantity} {n}`)}
                      className="[&_input]:text-right"
                    />
                  </td>
                  <td
                    data-label={labels.unit}
                    className={cn(
                      "px-2 py-1.5",
                      AT.label,
                      "@max-3xl:col-start-3"
                    )}
                  >
                    <NativeSelect
                      size="sm"
                      className="w-full"
                      value={item.unit}
                      onChange={(event) =>
                        patch(item.id, { unit: event.target.value })
                      }
                      aria-label={fill(`${labels.unit} {n}`)}
                    >
                      {!units.some((u) => u.value === item.unit) && (
                        <NativeSelectOption value={item.unit}>
                          {item.unit}
                        </NativeSelectOption>
                      )}
                      {units.map((unit) => (
                        <NativeSelectOption key={unit.value} value={unit.value}>
                          {unit.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </td>
                  <td
                    data-label={
                      value.priceMode === "gross"
                        ? labels.unitPriceGross
                        : labels.unitPriceNet
                    }
                    className={cn(
                      "px-2 py-1.5",
                      AT.label,
                      "@max-3xl:col-start-2"
                    )}
                  >
                    <NumberInput
                      size="sm"
                      stepper={false}
                      locale={locale}
                      step={0.01}
                      format={{
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }}
                      unit={symbol}
                      value={item.unitPrice / 100}
                      onValueChange={(n) =>
                        patch(item.id, {
                          unitPrice: Math.round((n ?? 0) * 100),
                        })
                      }
                      aria-label={fill(`${labels.unitPrice} {n}`)}
                      className="[&_input]:text-right"
                    />
                  </td>
                  <td
                    data-label={labels.discount}
                    className={cn(
                      "px-2 py-1.5",
                      AT.label,
                      "@max-3xl:col-start-3"
                    )}
                  >
                    <NumberInput
                      size="sm"
                      stepper={false}
                      locale={locale}
                      min={0}
                      max={100}
                      step={0.01}
                      value={item.discount || null}
                      placeholder="0"
                      onValueChange={(n) =>
                        patch(item.id, { discount: n ?? 0 })
                      }
                      aria-label={fill(`${labels.discount} {n}`)}
                      className="[&_input]:text-right"
                    />
                  </td>
                  <td
                    data-label={labels.vat}
                    className={cn(
                      "px-2 py-1.5",
                      AT.label,
                      "@max-3xl:col-start-2"
                    )}
                  >
                    <div className="flex flex-col gap-1">
                      <NativeSelect
                        size="sm"
                        className="w-full"
                        value={custom ? "custom" : String(item.vatRate)}
                        disabled={value.smallBusiness}
                        onChange={(event) => {
                          const next = new Set(customRates)
                          if (event.target.value === "custom") {
                            next.add(item.id)
                          } else {
                            next.delete(item.id)
                            patch(item.id, {
                              vatRate: Number(event.target.value),
                            })
                          }
                          setCustomRates(next)
                        }}
                        aria-label={fill(`${labels.vat} {n}`)}
                      >
                        {vatRates.map((rate) => (
                          <NativeSelectOption key={rate} value={String(rate)}>
                            {percent(rate)} %
                          </NativeSelectOption>
                        ))}
                        <NativeSelectOption value="custom">
                          {labels.customRate}
                        </NativeSelectOption>
                      </NativeSelect>
                      {custom && !value.smallBusiness && (
                        <NumberInput
                          size="sm"
                          stepper={false}
                          locale={locale}
                          min={0}
                          max={100}
                          step={0.01}
                          unit="%"
                          value={item.vatRate}
                          onValueChange={(n) =>
                            patch(item.id, { vatRate: n ?? 0 })
                          }
                          aria-label={fill(`${labels.vat} {n} %`)}
                          className="[&_input]:text-right"
                        />
                      )}
                    </div>
                  </td>
                  <td
                    data-label={labels.total}
                    className={cn(
                      "px-2 py-2.5 text-right font-medium tabular-nums",
                      AT.label,
                      "@max-3xl:col-start-3 @max-3xl:self-end @max-3xl:pb-1.5"
                    )}
                  >
                    {money(totals.lines[item.id] ?? 0)}
                  </td>
                  <td className={cn("px-1 py-1.5", AT.menu)}>{menu}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => add("item")}
        >
          <PlusIcon /> {labels.addItem}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => add("text")}
        >
          <TextIcon /> {labels.addText}
        </Button>
        {subtotals && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => add("subtotal")}
          >
            <SigmaIcon /> {labels.addSubtotal}
          </Button>
        )}
        {onSearchArticles && (
          <ArticleCatalogue
            search={onSearchArticles}
            money={money}
            percent={percent}
            unitLabel={(value) =>
              units.find((u) => u.value === value)?.label ?? value
            }
            labels={labels}
            onPick={addArticle}
          />
        )}
        <p className="ml-auto hidden self-center text-xs text-muted-foreground pointer-fine:@3xl:block">
          {labels.shortcuts}
        </p>
      </div>

      <div className="grid gap-6 @2xl:grid-cols-[1fr_minmax(16rem,22rem)]">
        {settings ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span
                id={`${name ?? "lines"}-entry`}
                className="text-sm font-medium"
              >
                {labels.priceEntry}
              </span>
              <div
                role="radiogroup"
                aria-labelledby={`${name ?? "lines"}-entry`}
                className="inline-flex rounded-lg border p-0.5"
              >
                {(["net", "gross"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={value.priceMode === mode}
                    onClick={() => commit({ priceMode: mode })}
                    className="rounded-md px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:font-medium aria-checked:text-foreground"
                  >
                    {mode === "net" ? labels.net : labels.gross}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Label htmlFor={`${name ?? "lines"}-discount`}>
                {labels.documentDiscount}
              </Label>
              <NumberInput
                id={`${name ?? "lines"}-discount`}
                size="sm"
                locale={locale}
                min={0}
                max={100}
                step={0.5}
                unit="%"
                value={value.discount}
                onValueChange={(n) => commit({ discount: n ?? 0 })}
                className="w-32"
              />
            </div>
            <div className="flex items-start gap-3">
              <Switch
                id={`${name ?? "lines"}-small`}
                checked={value.smallBusiness}
                onCheckedChange={(checked) =>
                  commit({ smallBusiness: checked })
                }
              />
              <div className="flex flex-col gap-1">
                <Label htmlFor={`${name ?? "lines"}-small`}>
                  {labels.smallBusiness}
                </Label>
                {value.smallBusiness && (
                  <p className="text-xs text-muted-foreground">
                    {labels.smallBusinessNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div />
        )}
        <TotalsTable
          totals={totals}
          value={value}
          money={money}
          percent={percent}
          labels={labels}
        />
      </div>
    </div>
  )
}

/** The totals under the table: per VAT rate, then net, VAT and gross. */
function TotalsTable({
  totals,
  value,
  money,
  percent,
  labels,
}: {
  totals: DocumentTotals
  value: LineItemsValue
  money: (cents: number) => string
  percent: (n: number) => string
  labels: LineItemsEditorLabels
}) {
  const row = (label: string, amount: string, strong = false) => (
    <tr className={cn(strong && "border-t font-semibold")}>
      <th
        scope="row"
        className={cn(
          "py-1 pr-4 text-left font-normal text-muted-foreground",
          strong && "pt-2 font-semibold text-foreground"
        )}
      >
        {label}
      </th>
      <td className={cn("py-1 text-right tabular-nums", strong && "pt-2")}>
        {amount}
      </td>
    </tr>
  )
  return (
    <table className="w-full text-sm" aria-label={labels.totals}>
      <tbody>
        {value.discount > 0 && (
          <>
            {row(labels.itemsTotal, money(totals.itemsNet))}
            {row(
              labels.discountLine.replace("{percent}", percent(value.discount)),
              money(-totals.discount)
            )}
          </>
        )}
        {!value.smallBusiness &&
          totals.groups.map((group) => (
            <React.Fragment key={group.rate}>
              {row(
                labels.netAtRate.replace("{rate}", percent(group.rate)),
                money(group.net)
              )}
              {row(
                labels.vatAtRate.replace("{rate}", percent(group.rate)),
                money(group.vat)
              )}
            </React.Fragment>
          ))}
        {value.smallBusiness ? (
          row(labels.totalGross, money(totals.gross), true)
        ) : (
          <>
            {row(labels.totalNet, money(totals.net), true)}
            {row(labels.totalVat, money(totals.vat))}
            {row(labels.totalGross, money(totals.gross), true)}
          </>
        )}
      </tbody>
    </table>
  )
}

/** A dialog listing the article catalogue (number, name, unit, price, VAT) to add positions. */
function ArticleCatalogue({
  search,
  money,
  percent,
  unitLabel,
  labels,
  onPick,
}: {
  search: (query: string) => Promise<Article[]>
  money: (cents: number) => string
  percent: (n: number) => string
  unitLabel: (unit: string) => string
  labels: LineItemsEditorLabels
  onPick: (article: Article) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [found, setFound] = React.useState<Article[]>()
  const run = React.useRef(0)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  function load(text: string) {
    const mine = ++run.current
    void search(text).then((articles) => {
      if (mine === run.current) setFound(articles)
    })
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setOpen(true)
          if (!found) load("")
        }}
      >
        <BookOpenIcon /> {labels.catalogue}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{labels.catalogueTitle}</DialogTitle>
            <DialogDescription className="sr-only">
              {labels.catalogueSearch}
            </DialogDescription>
          </DialogHeader>
          <Input
            type="search"
            value={query}
            placeholder={labels.catalogueSearch}
            aria-label={labels.catalogueSearch}
            onChange={(event) => {
              const text = event.target.value
              setQuery(text)
              clearTimeout(timer.current)
              timer.current = setTimeout(() => load(text), 200)
            }}
          />
          <div className="max-h-[50svh] overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <caption className="sr-only">{labels.catalogueTitle}</caption>
              <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-2 py-1.5 text-left font-medium">
                    {labels.articleNumber}
                  </th>
                  <th scope="col" className="px-2 py-1.5 text-left font-medium">
                    {labels.article}
                  </th>
                  <th scope="col" className="px-2 py-1.5 text-left font-medium">
                    {labels.unit}
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-1.5 text-right font-medium"
                  >
                    {labels.unitPrice}
                  </th>
                  <th
                    scope="col"
                    className="px-2 py-1.5 text-right font-medium"
                  >
                    {labels.vat}
                  </th>
                  <th scope="col" className="px-2 py-1.5">
                    <span className="sr-only">{labels.actions}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(found ?? []).map((article) => (
                  <tr key={article.id} className="border-t">
                    <td className="px-2 py-1.5 text-muted-foreground tabular-nums">
                      {article.number}
                    </td>
                    <td className="px-2 py-1.5">{article.name}</td>
                    <td className="px-2 py-1.5">
                      {article.unit ? unitLabel(article.unit) : ""}
                    </td>
                    <td className="px-2 py-1.5 text-right tabular-nums">
                      {article.unitPrice !== undefined
                        ? money(article.unitPrice)
                        : ""}
                    </td>
                    <td className="px-2 py-1.5 text-right tabular-nums">
                      {article.vatRate !== undefined
                        ? `${percent(article.vatRate)} %`
                        : ""}
                    </td>
                    <td className="px-2 py-1 text-right">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        aria-label={`${labels.add}: ${article.name}`}
                        onClick={() => {
                          setOpen(false)
                          onPick(article)
                        }}
                      >
                        <PlusIcon /> {labels.add}
                      </Button>
                    </td>
                  </tr>
                ))}
                {found?.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-2 py-6 text-center text-muted-foreground"
                    >
                      {labels.noArticles}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
