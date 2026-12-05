"use client"

import {
  CopyIcon,
  GiftIcon,
  PercentIcon,
  RefreshCwIcon,
  TicketIcon,
  TruckIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMoney,
  formatNumber,
  type MoneyFormat,
  useControlled,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"
import { type CardChoice, RadioCards } from "@/components/opngw/radio-cards"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export type DiscountType = "percentage" | "fixed" | "free_shipping" | "bxgy"
export type DiscountMethod = "code" | "automatic"
export type DiscountMinimum = "none" | "amount" | "quantity"
export type DiscountAppliesTo = "all" | "collections" | "products"
export type DiscountEligibility = "all" | "segments"

/** A discount as the builder edits it; money in cents, dates as `YYYY-MM-DD`. */
export interface Discount {
  method: DiscountMethod
  /** The code (method `code`) or the title (method `automatic`). */
  code: string
  type: DiscountType
  /** Percent (0–100) for `percentage`, cents for `fixed`. */
  value: number
  appliesTo: DiscountAppliesTo
  /** Collection or product ids, by `appliesTo`. */
  targets: string[]
  minimum: DiscountMinimum
  /** Cents (`amount`) or units (`quantity`). */
  minimumValue: number
  /** Buy X get Y: units to buy, units to get and their discount in percent (100 = free). */
  buyQuantity: number
  getQuantity: number
  getPercent: number
  /** Free shipping only up to this rate (cents); `null` for any. */
  shippingCap: number | null
  eligibility: DiscountEligibility
  segments: string[]
  /** Total uses; `null` for unlimited. */
  usageLimit: number | null
  oncePerCustomer: boolean
  combinesWithOrder: boolean
  combinesWithProduct: boolean
  combinesWithShipping: boolean
  startsAt: string
  endsAt: string | null
}

/** The bulk codes as `onGenerateCodes` reports them. */
export interface GeneratedCodes {
  prefix: string
  count: number
  length: number
  codes: string[]
}

/** The texts of the discount builder. */
export interface DiscountBuilderLabels {
  methodTitle: string
  methodCode: string
  methodAutomatic: string
  code: string
  title: string
  randomCode: string
  typeTitle: string
  types: Record<DiscountType, { label: string; description: string }>
  value: string
  percentOff: string
  amountOff: string
  shippingCap: string
  anyRate: string
  customerBuys: string
  customerGets: string
  atPercentOff: string
  appliesTo: string
  appliesAll: string
  appliesCollections: string
  appliesProducts: string
  minimumTitle: string
  minimumNone: string
  minimumAmount: string
  minimumQuantity: string
  eligibilityTitle: string
  eligibilityAll: string
  eligibilitySegments: string
  limitsTitle: string
  limitTotal: string
  limitOnce: string
  combinationsTitle: string
  combinesOrder: string
  combinesProduct: string
  combinesShipping: string
  datesTitle: string
  startsAt: string
  endsAt: string
  setEnd: string
  bulkTitle: string
  bulkDescription: string
  prefix: string
  count: string
  length: string
  generate: string
  copyAll: string
  /** `{count}` codes. */
  generated: string
  /** `generated` when the count is singular. */
  generatedOne?: string
  summaryTitle: string
  save: string
  discard: string
  active: string
  scheduled: string
  /** Summary sentences; `{x}` placeholders are replaced. */
  sumPercent: string
  sumFixed: string
  sumShipping: string
  sumBxgy: string
  sumMinAmount: string
  sumMinQuantity: string
  /** `sumMinQuantity` when the count is singular. */
  sumMinQuantityOne?: string
  sumSegments: string
  sumLimit: string
  /** `sumLimit` when the count is singular. */
  sumLimitOne?: string
  sumOnce: string
  sumFrom: string
  sumUntil: string
  sumAutomatic: string
}

export const DISCOUNT_BUILDER_LABELS: DiscountBuilderLabels = {
  methodTitle: "Method",
  methodCode: "Discount code",
  methodAutomatic: "Automatic discount",
  code: "Discount code",
  title: "Title",
  randomCode: "Generate",
  typeTitle: "Type",
  types: {
    percentage: {
      label: "Percentage",
      description: "A percentage off products.",
    },
    fixed: { label: "Fixed amount", description: "An amount off the order." },
    free_shipping: {
      label: "Free shipping",
      description: "Shipping costs nothing.",
    },
    bxgy: { label: "Buy X get Y", description: "Discount on extra items." },
  },
  value: "Value",
  percentOff: "Percent off",
  amountOff: "Amount off",
  shippingCap: "Exclude rates over",
  anyRate: "Any shipping rate",
  customerBuys: "Customer buys (items)",
  customerGets: "Customer gets (items)",
  atPercentOff: "At a discount of (%)",
  appliesTo: "Applies to",
  appliesAll: "All products",
  appliesCollections: "Specific collections",
  appliesProducts: "Specific products",
  minimumTitle: "Minimum purchase",
  minimumNone: "No minimum",
  minimumAmount: "Minimum amount",
  minimumQuantity: "Minimum quantity of items",
  eligibilityTitle: "Customer eligibility",
  eligibilityAll: "All customers",
  eligibilitySegments: "Specific customer segments",
  limitsTitle: "Usage limits",
  limitTotal: "Limit the total number of uses",
  limitOnce: "One use per customer",
  combinationsTitle: "Combinations",
  combinesOrder: "Order discounts",
  combinesProduct: "Product discounts",
  combinesShipping: "Shipping discounts",
  datesTitle: "Active dates",
  startsAt: "Start date",
  endsAt: "End date",
  setEnd: "Set an end date",
  bulkTitle: "Bulk codes",
  bulkDescription: "Generate unique single-use codes for a campaign.",
  prefix: "Prefix",
  count: "Number of codes",
  length: "Random characters",
  generate: "Generate codes",
  copyAll: "Copy all",
  generated: "{count} codes",
  generatedOne: "{count} code",
  summaryTitle: "Summary",
  save: "Save discount",
  discard: "Discard",
  active: "Active",
  scheduled: "Scheduled",
  sumPercent: "{value} off {target}",
  sumFixed: "{value} off {target}",
  sumShipping: "Free shipping on all products",
  sumBxgy: "Buy {buy} items, get {get} at {percent} off",
  sumMinAmount: "Minimum purchase of {value}",
  sumMinQuantity: "Minimum of {value} items",
  sumMinQuantityOne: "Minimum of {value} item",
  sumSegments: "For {value}",
  sumLimit: "Limit of {value} uses",
  sumLimitOne: "Limit of {value} use",
  sumOnce: "One use per customer",
  sumFrom: "Active from {value}",
  sumUntil: "until {value}",
  sumAutomatic: "Applied automatically at checkout",
}

export const DEFAULT_DISCOUNT: Discount = {
  method: "code",
  code: "",
  type: "percentage",
  value: 10,
  appliesTo: "all",
  targets: [],
  minimum: "none",
  minimumValue: 0,
  buyQuantity: 2,
  getQuantity: 1,
  getPercent: 100,
  shippingCap: null,
  eligibility: "all",
  segments: [],
  usageLimit: null,
  oncePerCustomer: false,
  combinesWithOrder: false,
  combinesWithProduct: false,
  combinesWithShipping: true,
  startsAt: "2026-01-01",
  endsAt: null,
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

/**
 * Random codes from an unambiguous alphabet (no 0/O, 1/I): `PREFIX-XXXXXX`. Pass `random`
 * for deterministic output (e.g. a seeded generator in tests and demos).
 */
export function generateCodes(
  prefix: string,
  count: number,
  length = 8,
  random: () => number = Math.random
) {
  const codes = new Set<string>()
  while (codes.size < count) {
    let code = ""
    for (let i = 0; i < length; i++)
      code += ALPHABET[Math.floor(random() * ALPHABET.length)]
    codes.add(prefix ? `${prefix}-${code}` : code)
  }
  return [...codes]
}

/** One choice a discount can target: a collection, a product or a customer segment. */
export interface DiscountTarget {
  id: string
  label: string
}

/**
 * Builds a discount (Shopify Admin style): a code or an automatic discount; percentage, fixed
 * amount, free shipping (with a rate cap) or buy X get Y; products or collections it applies
 * to; minimum amount or quantity; customer segments; usage limits; combinations with other
 * discounts; start and end dates; and bulk code generation. A live summary card says in plain
 * words what the discount does. `onSave` gets the discount, `onGenerateCodes` the bulk codes.
 */
export function DiscountBuilder({
  value: valueProp,
  defaultValue = DEFAULT_DISCOUNT,
  onValueChange,
  onSave,
  onDiscard,
  onGenerateCodes,
  collections = [],
  products = [],
  segments = [],
  today = new Date().toISOString().slice(0, 10),
  random,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  value?: Discount
  defaultValue?: Discount
  onValueChange?: (discount: Discount) => void
  onSave?: (discount: Discount) => void
  onDiscard?: () => void
  onGenerateCodes?: (codes: GeneratedCodes) => void
  collections?: DiscountTarget[]
  products?: DiscountTarget[]
  segments?: DiscountTarget[]
  /** Today as `YYYY-MM-DD`, for the Active / Scheduled badge. */
  today?: string
  /** The random source of generated codes (default `Math.random`). */
  random?: () => number
  labels?: Partial<DiscountBuilderLabels>
  className?: string
}) {
  const labels = { ...DISCOUNT_BUILDER_LABELS, ...custom }
  const [d, setD] = useControlled(valueProp, defaultValue, onValueChange)
  const [bulk, setBulk] = React.useState({ prefix: "", count: 20, length: 8 })
  const [codes, setCodes] = React.useState<string[]>([])
  const set = (patch: Partial<Discount>) => setD({ ...d, ...patch })
  const money = { locale, currency }
  const id = React.useId()
  const fmt = (c: number) => formatMoney(c, money, { compact: true })
  const percent = (n: number) =>
    formatNumber(n / 100, locale, {
      style: "percent",
      maximumFractionDigits: 1,
    })

  const typeChoices: CardChoice[] = (
    [
      ["percentage", PercentIcon],
      ["fixed", TicketIcon],
      ["free_shipping", TruckIcon],
      ["bxgy", GiftIcon],
    ] as const
  ).map(([value, icon]) => ({
    value,
    title: labels.types[value].label,
    description: labels.types[value].description,
    icon,
  }))

  const targetList =
    d.appliesTo === "collections"
      ? collections
      : d.appliesTo === "products"
        ? products
        : []
  const targetText =
    d.appliesTo === "all"
      ? labels.appliesAll.toLowerCase()
      : targetList
          .filter((t) => d.targets.includes(t.id))
          .map((t) => t.label)
          .join(", ") || "…"

  const summary: string[] = []
  if (d.type === "percentage")
    summary.push(
      labels.sumPercent
        .replace("{value}", percent(d.value))
        .replace("{target}", targetText)
    )
  if (d.type === "fixed")
    summary.push(
      labels.sumFixed
        .replace("{value}", fmt(d.value))
        .replace("{target}", targetText)
    )
  if (d.type === "free_shipping") summary.push(labels.sumShipping)
  if (d.type === "bxgy")
    summary.push(
      labels.sumBxgy
        .replace("{buy}", String(d.buyQuantity))
        .replace("{get}", String(d.getQuantity))
        .replace("{percent}", percent(d.getPercent))
    )
  if (d.minimum === "amount")
    summary.push(labels.sumMinAmount.replace("{value}", fmt(d.minimumValue)))
  if (d.minimum === "quantity")
    summary.push(
      pluralLabel(
        d.minimumValue,
        labels.sumMinQuantity,
        labels.sumMinQuantityOne,
        locale
      ).replace("{value}", String(d.minimumValue))
    )
  if (d.eligibility === "segments" && d.segments.length)
    summary.push(
      labels.sumSegments.replace(
        "{value}",
        segments
          .filter((s) => d.segments.includes(s.id))
          .map((s) => s.label)
          .join(", ")
      )
    )
  if (d.usageLimit !== null)
    summary.push(
      pluralLabel(
        d.usageLimit,
        labels.sumLimit,
        labels.sumLimitOne,
        locale
      ).replace("{value}", String(d.usageLimit))
    )
  if (d.oncePerCustomer) summary.push(labels.sumOnce)
  if (d.method === "automatic") summary.push(labels.sumAutomatic)
  summary.push(
    labels.sumFrom.replace("{value}", formatDate(d.startsAt, locale)) +
      (d.endsAt
        ? ` ${labels.sumUntil.replace("{value}", formatDate(d.endsAt, locale))}`
        : "")
  )
  const scheduled = d.startsAt > today

  const checkList = (
    list: DiscountTarget[],
    selected: string[],
    onChange: (ids: string[]) => void,
    legend: string
  ) => (
    <fieldset className="grid gap-2 rounded-lg border p-3 @lg:grid-cols-2">
      <legend className="sr-only">{legend}</legend>
      {list.map((t) => (
        <label key={t.id} className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={selected.includes(t.id)}
            onCheckedChange={(c) =>
              onChange(
                c ? [...selected, t.id] : selected.filter((x) => x !== t.id)
              )
            }
          />
          {t.label}
        </label>
      ))}
    </fieldset>
  )

  const radio = <T extends string>(
    name: string,
    current: T,
    options: [T, string][],
    onChange: (value: T) => void
  ) => (
    <div role="radiogroup" className="flex flex-col gap-2">
      {options.map(([v, label]) => (
        <label key={v} className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name={`${id}-${name}`}
            className="size-4 accent-primary"
            checked={current === v}
            onChange={() => onChange(v)}
          />
          {label}
        </label>
      ))}
    </div>
  )

  return (
    <div
      data-slot="discount-builder"
      className={cn(
        "@container/discount grid gap-4 @3xl/discount:grid-cols-[1fr_18rem]",
        className
      )}
    >
      <div className="@container flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{labels.methodTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div
              className="flex gap-1 rounded-lg bg-muted p-1"
              role="radiogroup"
            >
              {(
                [
                  ["code", labels.methodCode],
                  ["automatic", labels.methodAutomatic],
                ] as const
              ).map(([v, label]) => (
                <Button
                  key={v}
                  role="radio"
                  aria-checked={d.method === v}
                  variant={d.method === v ? "outline" : "ghost"}
                  size="sm"
                  className="flex-1"
                  onClick={() => set({ method: v })}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Field>
              <FieldLabel htmlFor={`${id}-code`}>
                {d.method === "code" ? labels.code : labels.title}
              </FieldLabel>
              <div className="flex gap-2">
                <Input
                  id={`${id}-code`}
                  value={d.code}
                  className={cn(d.method === "code" && "font-mono uppercase")}
                  onChange={(e) =>
                    set({
                      code:
                        d.method === "code"
                          ? e.currentTarget.value
                              .toUpperCase()
                              .replace(/\s/g, "")
                          : e.currentTarget.value,
                    })
                  }
                />
                {d.method === "code" && (
                  <Button
                    variant="outline"
                    onClick={() =>
                      set({ code: generateCodes("", 1, 10, random)[0]! })
                    }
                  >
                    <RefreshCwIcon /> {labels.randomCode}
                  </Button>
                )}
              </div>
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{labels.typeTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <RadioCards
              aria-label={labels.typeTitle}
              choices={typeChoices}
              value={d.type}
              onValueChange={(type) =>
                set({
                  type: type as DiscountType,
                  value:
                    type === "fixed"
                      ? 1000
                      : type === "percentage"
                        ? 10
                        : d.value,
                })
              }
              columns={4}
            />
            {d.type === "percentage" && (
              <Field className="max-w-48">
                <FieldLabel htmlFor={`${id}-value`}>
                  {labels.percentOff}
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id={`${id}-value`}
                    type="number"
                    min={0}
                    max={100}
                    value={d.value}
                    onChange={(e) =>
                      set({
                        value: Math.min(
                          100,
                          Math.max(0, Number(e.currentTarget.value) || 0)
                        ),
                      })
                    }
                  />
                  <InputGroupAddon align="inline-end">%</InputGroupAddon>
                </InputGroup>
              </Field>
            )}
            {d.type === "fixed" && (
              <Field className="max-w-48">
                <FieldLabel htmlFor={`${id}-value`}>
                  {labels.amountOff}
                </FieldLabel>
                <MoneyInput
                  id={`${id}-value`}
                  value={d.value}
                  min={0}
                  onValueChange={(v) => set({ value: v ?? 0 })}
                  {...money}
                />
              </Field>
            )}
            {d.type === "free_shipping" && (
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={d.shippingCap !== null}
                    onCheckedChange={(c) =>
                      set({ shippingCap: c ? 2000 : null })
                    }
                  />
                  {labels.shippingCap}
                </label>
                {d.shippingCap !== null ? (
                  <MoneyInput
                    className="w-36"
                    aria-label={labels.shippingCap}
                    value={d.shippingCap}
                    onValueChange={(v) => set({ shippingCap: v ?? 0 })}
                    {...money}
                  />
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {labels.anyRate}
                  </span>
                )}
              </div>
            )}
            {d.type === "bxgy" && (
              <FieldGroup className="grid gap-3 @xl:grid-cols-3">
                {(
                  [
                    ["buyQuantity", labels.customerBuys, 1, 99],
                    ["getQuantity", labels.customerGets, 1, 99],
                    ["getPercent", labels.atPercentOff, 1, 100],
                  ] as const
                ).map(([k, label, min, max]) => (
                  <Field key={k}>
                    <FieldLabel htmlFor={`${id}-${k}`}>{label}</FieldLabel>
                    <Input
                      id={`${id}-${k}`}
                      type="number"
                      min={min}
                      max={max}
                      value={d[k]}
                      onChange={(e) =>
                        set({
                          [k]: Math.min(
                            max,
                            Math.max(min, Number(e.currentTarget.value) || min)
                          ),
                        })
                      }
                    />
                  </Field>
                ))}
              </FieldGroup>
            )}
            {d.type !== "free_shipping" && (
              <>
                <Separator />
                <p className="text-sm font-medium">{labels.appliesTo}</p>
                {radio<DiscountAppliesTo>(
                  "applies",
                  d.appliesTo,
                  [
                    ["all", labels.appliesAll],
                    ["collections", labels.appliesCollections],
                    ["products", labels.appliesProducts],
                  ],
                  (appliesTo) => set({ appliesTo, targets: [] })
                )}
                {d.appliesTo !== "all" &&
                  checkList(
                    targetList,
                    d.targets,
                    (targets) => set({ targets }),
                    labels.appliesTo
                  )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{labels.minimumTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {radio<DiscountMinimum>(
              "minimum",
              d.minimum,
              [
                ["none", labels.minimumNone],
                ["amount", labels.minimumAmount],
                ["quantity", labels.minimumQuantity],
              ],
              (minimum) =>
                set({
                  minimum,
                  minimumValue:
                    minimum === "amount"
                      ? 5000
                      : minimum === "quantity"
                        ? 2
                        : 0,
                })
            )}
            {d.minimum === "amount" && (
              <MoneyInput
                className="max-w-48"
                aria-label={labels.minimumAmount}
                value={d.minimumValue}
                onValueChange={(v) => set({ minimumValue: v ?? 0 })}
                {...money}
              />
            )}
            {d.minimum === "quantity" && (
              <Input
                type="number"
                min={1}
                aria-label={labels.minimumQuantity}
                className="max-w-48"
                value={d.minimumValue}
                onChange={(e) =>
                  set({
                    minimumValue: Math.max(
                      1,
                      Number(e.currentTarget.value) || 1
                    ),
                  })
                }
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{labels.eligibilityTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {radio<DiscountEligibility>(
              "eligibility",
              d.eligibility,
              [
                ["all", labels.eligibilityAll],
                ["segments", labels.eligibilitySegments],
              ],
              (eligibility) => set({ eligibility, segments: [] })
            )}
            {d.eligibility === "segments" &&
              checkList(
                segments,
                d.segments,
                (s) => set({ segments: s }),
                labels.eligibilitySegments
              )}
          </CardContent>
        </Card>

        {d.method === "code" && (
          <Card>
            <CardHeader>
              <CardTitle>{labels.limitsTitle}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={d.usageLimit !== null}
                    onCheckedChange={(c) => set({ usageLimit: c ? 100 : null })}
                  />
                  {labels.limitTotal}
                </label>
                {d.usageLimit !== null && (
                  <Input
                    type="number"
                    min={1}
                    aria-label={labels.limitTotal}
                    className="w-28"
                    value={d.usageLimit}
                    onChange={(e) =>
                      set({
                        usageLimit: Math.max(
                          1,
                          Number(e.currentTarget.value) || 1
                        ),
                      })
                    }
                  />
                )}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={d.oncePerCustomer}
                  onCheckedChange={(c) => set({ oncePerCustomer: !!c })}
                />
                {labels.limitOnce}
              </label>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>{labels.combinationsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {(
              [
                ["combinesWithProduct", labels.combinesProduct],
                ["combinesWithOrder", labels.combinesOrder],
                ["combinesWithShipping", labels.combinesShipping],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <Switch
                  checked={d[k]}
                  onCheckedChange={(c) => set({ [k]: c })}
                />
                {label}
              </label>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{labels.datesTitle}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 @lg:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${id}-start`}>{labels.startsAt}</FieldLabel>
              <Input
                id={`${id}-start`}
                type="date"
                value={d.startsAt}
                onChange={(e) => set({ startsAt: e.currentTarget.value })}
              />
            </Field>
            <Field>
              <label className="flex items-center gap-2 text-sm font-medium">
                <Checkbox
                  checked={d.endsAt !== null}
                  onCheckedChange={(c) =>
                    set({ endsAt: c ? d.startsAt : null })
                  }
                />
                {labels.setEnd}
              </label>
              {d.endsAt !== null && (
                <Input
                  type="date"
                  aria-label={labels.endsAt}
                  min={d.startsAt}
                  value={d.endsAt}
                  onChange={(e) => set({ endsAt: e.currentTarget.value })}
                />
              )}
            </Field>
          </CardContent>
        </Card>

        {d.method === "code" && (
          <Card>
            <CardHeader>
              <CardTitle>{labels.bulkTitle}</CardTitle>
              <CardDescription>{labels.bulkDescription}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="grid gap-3 @xl:grid-cols-[1fr_8rem_8rem_auto] @xl:items-end">
                <Field>
                  <FieldLabel htmlFor={`${id}-prefix`}>
                    {labels.prefix}
                  </FieldLabel>
                  <Input
                    id={`${id}-prefix`}
                    className="font-mono uppercase"
                    value={bulk.prefix}
                    onChange={(e) =>
                      setBulk({
                        ...bulk,
                        prefix: e.currentTarget.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9]/g, ""),
                      })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${id}-count`}>
                    {labels.count}
                  </FieldLabel>
                  <Input
                    id={`${id}-count`}
                    type="number"
                    min={1}
                    max={10000}
                    value={bulk.count}
                    onChange={(e) =>
                      setBulk({
                        ...bulk,
                        count: Math.min(
                          10000,
                          Math.max(1, Number(e.currentTarget.value) || 1)
                        ),
                      })
                    }
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${id}-length`}>
                    {labels.length}
                  </FieldLabel>
                  <NativeSelect
                    id={`${id}-length`}
                    className="w-full"
                    value={bulk.length}
                    onChange={(e) =>
                      setBulk({
                        ...bulk,
                        length: Number(e.currentTarget.value),
                      })
                    }
                  >
                    {[6, 8, 10, 12].map((n) => (
                      <NativeSelectOption key={n} value={n}>
                        {n}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
                <Button
                  onClick={() => {
                    const next = generateCodes(
                      bulk.prefix,
                      bulk.count,
                      bulk.length,
                      random
                    )
                    setCodes(next)
                    onGenerateCodes?.({ ...bulk, codes: next })
                  }}
                >
                  {labels.generate}
                </Button>
              </div>
              {codes.length > 0 && (
                <div className="rounded-lg border">
                  <div className="flex items-center justify-between border-b px-3 py-2 text-sm">
                    <span>
                      {pluralLabel(
                        codes.length,
                        labels.generated,
                        labels.generatedOne,
                        locale
                      ).replace("{count}", String(codes.length))}
                    </span>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        void navigator.clipboard?.writeText(codes.join("\n"))
                      }
                    >
                      <CopyIcon /> {labels.copyAll}
                    </Button>
                  </div>
                  <ul className="grid max-h-40 grid-cols-2 gap-x-4 overflow-y-auto p-3 font-mono text-xs @lg:grid-cols-3">
                    {codes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <aside className="@3xl/discount:sticky @3xl/discount:top-4 @3xl/discount:self-start">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span className="truncate font-mono">
                {d.code || labels.summaryTitle}
              </span>
              <Badge variant={scheduled ? "secondary" : "default"}>
                {scheduled ? labels.scheduled : labels.active}
              </Badge>
            </CardTitle>
            <CardDescription>
              {d.method === "code" ? labels.methodCode : labels.methodAutomatic}{" "}
              · {labels.types[d.type].label}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul
              aria-live="polite"
              className="flex list-disc flex-col gap-1 pl-4 text-sm"
            >
              {summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </CardContent>
          {(onSave || onDiscard) && (
            <div className="flex gap-2 px-4">
              {onDiscard && (
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={onDiscard}
                >
                  {labels.discard}
                </Button>
              )}
              {onSave && (
                <Button
                  className="flex-1"
                  disabled={!d.code.trim()}
                  onClick={() => onSave(d)}
                >
                  {labels.save}
                </Button>
              )}
            </div>
          )}
        </Card>
      </aside>
    </div>
  )
}
