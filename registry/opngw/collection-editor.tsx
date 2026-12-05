"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  GripVerticalIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatMoney,
  type MoneyFormat,
  useControlled,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A product a collection can hold; money in cents. */
export interface CollectionProduct {
  id: string
  name: string
  imageUrl?: string
  price: number
  compareAt?: number
  type: string
  vendor: string
  tags: string[]
  stock: number
  /** Units sold, for best-selling order. */
  sales: number
  createdAt: string
}

export type RuleField =
  "tag" | "type" | "vendor" | "title" | "price" | "compare_at" | "stock"
export type RuleOperator = "equals" | "not_equals" | "contains" | "gt" | "lt"
export type CollectionSort =
  | "manual"
  | "best_selling"
  | "title_asc"
  | "price_asc"
  | "price_desc"
  | "newest"

/** One condition of an automated collection; money values in cents. */
export interface CollectionRule {
  id: string
  field: RuleField
  operator: RuleOperator
  value: string | number
}

/** A collection as the editor edits it. */
export interface Collection {
  title: string
  description: string
  type: "manual" | "automated"
  /** Products must match all or any rule. */
  match: "all" | "any"
  rules: CollectionRule[]
  sort: CollectionSort
  /** Manual members, and the merchandising order when `sort` is `manual`. */
  productIds: string[]
}

/** The texts of the collection editor. */
export interface CollectionEditorLabels {
  title: string
  description: string
  typeTitle: string
  manual: string
  manualHint: string
  automated: string
  automatedHint: string
  conditions: string
  matchAll: string
  matchAny: string
  addCondition: string
  removeCondition: string
  fields: Record<RuleField, string>
  operators: Record<RuleOperator, string>
  value: string
  products: string
  /** `{count}` products. */
  productsCount: string
  /** `productsCount` when the count is singular. */
  productsCountOne?: string
  sort: string
  sorts: Record<CollectionSort, string>
  addProducts: string
  search: string
  remove: string
  moveUp: string
  moveDown: string
  drag: string
  empty: string
  outOfStock: string
}

export const COLLECTION_EDITOR_LABELS: CollectionEditorLabels = {
  title: "Title",
  description: "Description",
  typeTitle: "Collection type",
  manual: "Manual",
  manualHint: "Add products one by one.",
  automated: "Automated",
  automatedHint: "Products that match the conditions are added automatically.",
  conditions: "Conditions",
  matchAll: "all conditions",
  matchAny: "any condition",
  addCondition: "Add condition",
  removeCondition: "Remove condition",
  fields: {
    tag: "Product tag",
    type: "Product type",
    vendor: "Vendor",
    title: "Title",
    price: "Price",
    compare_at: "Compare-at price",
    stock: "Inventory stock",
  },
  operators: {
    equals: "is equal to",
    not_equals: "is not equal to",
    contains: "contains",
    gt: "is greater than",
    lt: "is less than",
  },
  value: "Value",
  products: "Products",
  productsCount: "{count} products",
  productsCountOne: "{count} product",
  sort: "Sort",
  sorts: {
    manual: "Manually",
    best_selling: "Best selling",
    title_asc: "Title A–Z",
    price_asc: "Price, low to high",
    price_desc: "Price, high to low",
    newest: "Newest",
  },
  addProducts: "Add products",
  search: "Search products",
  remove: "Remove",
  moveUp: "Move up",
  moveDown: "Move down",
  drag: "Drag to reorder",
  empty: "No products in this collection yet.",
  outOfStock: "Out of stock",
}

const NUMERIC: RuleField[] = ["price", "compare_at", "stock"]
const MONEY: RuleField[] = ["price", "compare_at"]

/** Whether a product matches one rule. */
export function matchesRule(p: CollectionProduct, rule: CollectionRule) {
  const text = (s: string) => s.toLowerCase()
  const v = rule.value
  if (NUMERIC.includes(rule.field)) {
    const actual =
      rule.field === "price"
        ? p.price
        : rule.field === "compare_at"
          ? (p.compareAt ?? 0)
          : p.stock
    const n = Number(v)
    if (rule.operator === "gt") return actual > n
    if (rule.operator === "lt") return actual < n
    if (rule.operator === "not_equals") return actual !== n
    return actual === n
  }
  const values =
    rule.field === "tag"
      ? p.tags
      : [
          rule.field === "type"
            ? p.type
            : rule.field === "vendor"
              ? p.vendor
              : p.name,
        ]
  const s = text(String(v))
  if (rule.operator === "contains")
    return values.some((x) => text(x).includes(s))
  if (rule.operator === "not_equals") return values.every((x) => text(x) !== s)
  return values.some((x) => text(x) === s)
}

/** The products of a collection in its order. */
export function collectionProducts(
  c: Collection,
  products: CollectionProduct[]
) {
  const members =
    c.type === "manual"
      ? (c.productIds
          .map((id) => products.find((p) => p.id === id))
          .filter(Boolean) as CollectionProduct[])
      : products.filter((p) =>
          c.rules.length === 0
            ? false
            : c.match === "all"
              ? c.rules.every((r) => matchesRule(p, r))
              : c.rules.some((r) => matchesRule(p, r))
        )
  const order = (p: CollectionProduct) => {
    const i = c.productIds.indexOf(p.id)
    return i < 0 ? Number.MAX_SAFE_INTEGER : i
  }
  const sorted = [...members]
  switch (c.sort) {
    case "manual":
      return sorted.sort((a, b) => order(a) - order(b))
    case "best_selling":
      return sorted.sort((a, b) => b.sales - a.sales)
    case "title_asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case "price_asc":
      return sorted.sort((a, b) => a.price - b.price)
    case "price_desc":
      return sorted.sort((a, b) => b.price - a.price)
    case "newest":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

/**
 * A product collection (Shopify Admin style): title and description; manual (pick products)
 * or automated (conditions on tag, type, vendor, title, price, compare-at price or stock,
 * matching all or any); the sort order; and the live product list, which can be dragged (or
 * moved with buttons) into a merchandising order when sorted manually. Controlled through
 * `value`/`onValueChange` or uncontrolled with `defaultValue`.
 */
export function CollectionEditor({
  value: valueProp,
  defaultValue,
  onValueChange,
  products,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  value?: Collection
  defaultValue?: Collection
  onValueChange?: (collection: Collection) => void
  products: CollectionProduct[]
  labels?: Partial<CollectionEditorLabels>
  className?: string
}) {
  const labels = { ...COLLECTION_EDITOR_LABELS, ...custom }
  const [c, setC] = useControlled(
    valueProp,
    defaultValue ?? {
      title: "",
      description: "",
      type: "automated",
      match: "all",
      rules: [{ id: "rule-1", field: "tag", operator: "equals", value: "" }],
      sort: "best_selling",
      productIds: [],
    },
    onValueChange
  )
  const [adding, setAdding] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [dragId, setDragId] = React.useState<string | null>(null)
  const seq = React.useRef(c.rules.length + 1)
  const money = { locale, currency }
  const id = React.useId()
  const set = (patch: Partial<Collection>) => setC({ ...c, ...patch })
  const list = collectionProducts(c, products)
  const setRule = (rid: string, patch: Partial<CollectionRule>) =>
    set({ rules: c.rules.map((r) => (r.id === rid ? { ...r, ...patch } : r)) })

  /** Writes the shown order into productIds (for automated collections too). */
  function reorder(from: number, to: number) {
    const ids = list.map((p) => p.id)
    const [moved] = ids.splice(from, 1)
    ids.splice(to, 0, moved!)
    set({ productIds: ids, sort: "manual" })
  }

  const candidates = products.filter(
    (p) =>
      !c.productIds.includes(p.id) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div
      data-slot="collection-editor"
      className={cn("@container/collection grid gap-4", className)}
    >
      <Card>
        <CardContent className="flex flex-col gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-title`}>{labels.title}</FieldLabel>
            <Input
              id={`${id}-title`}
              value={c.title}
              onChange={(e) => set({ title: e.currentTarget.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-desc`}>{labels.description}</FieldLabel>
            <Textarea
              id={`${id}-desc`}
              rows={2}
              value={c.description}
              onChange={(e) => set({ description: e.currentTarget.value })}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{labels.typeTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div
            role="radiogroup"
            aria-label={labels.typeTitle}
            className="grid gap-2 @xl/collection:grid-cols-2"
          >
            {(
              [
                ["manual", labels.manual, labels.manualHint],
                ["automated", labels.automated, labels.automatedHint],
              ] as const
            ).map(([v, title, hint]) => (
              <label
                key={v}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm",
                  c.type === v && "border-primary bg-primary/5"
                )}
              >
                <input
                  type="radio"
                  name={`${id}-type`}
                  className="mt-0.5 size-4 accent-primary"
                  checked={c.type === v}
                  onChange={() =>
                    set({
                      type: v,
                      productIds:
                        v === "manual" ? list.map((p) => p.id) : c.productIds,
                    })
                  }
                />
                <span>
                  <span className="font-medium">{title}</span>
                  <span className="block text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          {c.type === "automated" && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{labels.conditions}</span>
                <NativeSelect
                  size="sm"
                  aria-label={labels.conditions}
                  value={c.match}
                  onChange={(e) =>
                    set({ match: e.currentTarget.value as "all" | "any" })
                  }
                >
                  <NativeSelectOption value="all">
                    {labels.matchAll}
                  </NativeSelectOption>
                  <NativeSelectOption value="any">
                    {labels.matchAny}
                  </NativeSelectOption>
                </NativeSelect>
              </div>
              {c.rules.map((r) => (
                <div
                  key={r.id}
                  className="grid gap-2 @xl/collection:grid-cols-[1fr_1fr_1fr_auto]"
                >
                  <NativeSelect
                    aria-label={labels.fields[r.field]}
                    className="w-full"
                    value={r.field}
                    onChange={(e) => {
                      const field = e.currentTarget.value as RuleField
                      const numeric = NUMERIC.includes(field)
                      setRule(r.id, {
                        field,
                        operator: numeric ? "gt" : "equals",
                        value: numeric ? 0 : "",
                      })
                    }}
                  >
                    {(Object.keys(labels.fields) as RuleField[]).map((f) => (
                      <NativeSelectOption key={f} value={f}>
                        {labels.fields[f]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <NativeSelect
                    aria-label={labels.operators[r.operator]}
                    className="w-full"
                    value={r.operator}
                    onChange={(e) =>
                      setRule(r.id, {
                        operator: e.currentTarget.value as RuleOperator,
                      })
                    }
                  >
                    {(NUMERIC.includes(r.field)
                      ? (["equals", "not_equals", "gt", "lt"] as const)
                      : (["equals", "not_equals", "contains"] as const)
                    ).map((o) => (
                      <NativeSelectOption key={o} value={o}>
                        {labels.operators[o]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {MONEY.includes(r.field) ? (
                    <MoneyInput
                      aria-label={labels.value}
                      value={Number(r.value)}
                      onValueChange={(v) => setRule(r.id, { value: v ?? 0 })}
                      {...money}
                    />
                  ) : (
                    <Input
                      aria-label={labels.value}
                      type={r.field === "stock" ? "number" : "text"}
                      value={r.value}
                      onChange={(e) =>
                        setRule(r.id, {
                          value:
                            r.field === "stock"
                              ? Number(e.currentTarget.value)
                              : e.currentTarget.value,
                        })
                      }
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={c.rules.length === 1}
                    onClick={() =>
                      set({ rules: c.rules.filter((x) => x.id !== r.id) })
                    }
                  >
                    <XIcon />
                    <span className="sr-only">{labels.removeCondition}</span>
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() =>
                  set({
                    rules: [
                      ...c.rules,
                      {
                        id: `rule-${seq.current++}`,
                        field: "tag",
                        operator: "equals",
                        value: "",
                      },
                    ],
                  })
                }
              >
                <PlusIcon /> {labels.addCondition}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          <CardTitle>{labels.products}</CardTitle>
          <CardDescription>
            {pluralLabel(
              list.length,
              labels.productsCount,
              labels.productsCountOne,
              locale
            ).replace("{count}", String(list.length))}
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <NativeSelect
              size="sm"
              aria-label={labels.sort}
              value={c.sort}
              onChange={(e) =>
                set({
                  sort: e.currentTarget.value as CollectionSort,
                  productIds:
                    e.currentTarget.value === "manual"
                      ? list.map((p) => p.id)
                      : c.productIds,
                })
              }
            >
              {(Object.keys(labels.sorts) as CollectionSort[]).map((s) => (
                <NativeSelectOption key={s} value={s}>
                  {labels.sort}: {labels.sorts[s]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {c.type === "manual" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAdding(!adding)}
              >
                <PlusIcon /> {labels.addProducts}
              </Button>
            )}
          </CardAction>
        </CardHeader>
        {adding && c.type === "manual" && (
          <div className="flex flex-col gap-2 border-b bg-muted/30 p-3">
            <InputGroup>
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label={labels.search}
                placeholder={labels.search}
                value={query}
                onChange={(e) => setQuery(e.currentTarget.value)}
              />
            </InputGroup>
            <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto">
              {candidates.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-muted"
                    onClick={() => set({ productIds: [...c.productIds, p.id] })}
                  >
                    <PlusIcon className="size-3.5 text-muted-foreground" />
                    <span className="flex-1">{p.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatMoney(p.price, money)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ol className="divide-y">
            {list.map((p, index) => (
              <li
                key={p.id}
                draggable={c.sort === "manual"}
                onDragStart={(e) => {
                  setDragId(p.id)
                  e.dataTransfer.effectAllowed = "move"
                }}
                onDragOver={(e) => {
                  if (dragId) e.preventDefault()
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  const from = list.findIndex((x) => x.id === dragId)
                  if (from >= 0 && from !== index) reorder(from, index)
                  setDragId(null)
                }}
                onDragEnd={() => setDragId(null)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2",
                  dragId === p.id && "opacity-50"
                )}
              >
                {c.sort === "manual" && (
                  <GripVerticalIcon
                    aria-label={labels.drag}
                    className="size-4 cursor-grab text-muted-foreground"
                  />
                )}
                <span className="w-5 text-right text-xs text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <div className="size-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.type} · {p.vendor}
                    {p.stock === 0 && (
                      <Badge variant="destructive" className="ml-2">
                        {labels.outOfStock}
                      </Badge>
                    )}
                  </p>
                </div>
                <span className="text-sm tabular-nums">
                  {formatMoney(p.price, money)}
                </span>
                {c.sort === "manual" && (
                  <span className="flex">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      disabled={index === 0}
                      onClick={() => reorder(index, index - 1)}
                    >
                      <ArrowUpIcon />
                      <span className="sr-only">
                        {labels.moveUp}: {p.name}
                      </span>
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      disabled={index === list.length - 1}
                      onClick={() => reorder(index, index + 1)}
                    >
                      <ArrowDownIcon />
                      <span className="sr-only">
                        {labels.moveDown}: {p.name}
                      </span>
                    </Button>
                  </span>
                )}
                {c.type === "manual" && (
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      set({
                        productIds: c.productIds.filter((x) => x !== p.id),
                      })
                    }
                  >
                    <Trash2Icon />
                    <span className="sr-only">
                      {labels.remove}: {p.name}
                    </span>
                  </Button>
                )}
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  )
}
