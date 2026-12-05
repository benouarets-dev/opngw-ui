"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ImageIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatMoney,
  formatNumber,
  type MoneyFormat,
  useControlled,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"
import { TagInput } from "@/components/opngw/tag-input"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** One product option such as Size, Colour or Material, with its values in order. */
export interface ProductOption {
  id: string
  name: string
  values: string[]
}

/** One variant: a combination of option values with its own SKU, prices and stock. */
export interface ProductVariant {
  /** The option values in the order of the options, e.g. `["M", "Navy"]`. */
  values: string[]
  sku: string
  /** Cents. */
  price: number
  /** Cents; the old price shown struck through. */
  compareAt: number | null
  /** Cents; the unit cost for margins. */
  cost: number | null
  stock: number
  barcode: string
  /** Grams. */
  weight: number | null
  imageUrl?: string
  /** Offered in the shop. */
  enabled: boolean
}

/** The value of the editor: options and the variants generated from them. */
export interface VariantsValue {
  options: ProductOption[]
  variants: ProductVariant[]
}

/** The texts of the product variants editor. */
export interface ProductVariantsEditorLabels {
  optionsTitle: string
  optionsDescription: string
  optionName: string
  optionValues: string
  addOption: string
  removeOption: string
  moveUp: string
  moveDown: string
  variantsTitle: string
  /** `{count}` variants. */
  variantsCount: string
  /** `variantsCount` when the count is singular. */
  variantsCountOne?: string
  variant: string
  image: string
  noImage: string
  chooseImage: string
  removeImage: string
  sku: string
  price: string
  compareAt: string
  cost: string
  margin: string
  stock: string
  barcode: string
  weight: string
  enabled: string
  selectAll: string
  selectVariant: string
  /** `{count}` selected. */
  selected: string
  bulkApply: string
  bulkClear: string
  bulkField: string
  bulkValue: string
  filterBy: string
  allValues: string
  noVariants: string
  generateSkus: string
  totalStock: string
}

export const PRODUCT_VARIANTS_EDITOR_LABELS: ProductVariantsEditorLabels = {
  optionsTitle: "Options",
  optionsDescription:
    "Size, colour, material: every combination of values becomes a variant.",
  optionName: "Option name",
  optionValues: "Values",
  addOption: "Add option",
  removeOption: "Remove option",
  moveUp: "Move up",
  moveDown: "Move down",
  variantsTitle: "Variants",
  variantsCount: "{count} variants",
  variantsCountOne: "{count} variant",
  variant: "Variant",
  image: "Image",
  noImage: "No image",
  chooseImage: "Choose image",
  removeImage: "Remove image",
  sku: "SKU",
  price: "Price",
  compareAt: "Compare-at",
  cost: "Cost",
  margin: "Margin",
  stock: "Stock",
  barcode: "Barcode",
  weight: "Weight (g)",
  enabled: "Available",
  selectAll: "Select all variants",
  selectVariant: "Select {variant}",
  selected: "{count} selected",
  bulkApply: "Apply",
  bulkClear: "Clear selection",
  bulkField: "Field to edit",
  bulkValue: "New value",
  filterBy: "Filter",
  allValues: "All",
  noVariants: "Add an option with values to create variants.",
  generateSkus: "Generate SKUs",
  totalStock: "Total stock",
}

const key = (values: string[]) => values.join(" / ")

/** Every combination of the options' values, in option order (the cartesian product). */
export function combineOptions(options: ProductOption[]): string[][] {
  const used = options.filter((o) => o.values.length > 0)
  if (used.length === 0) return []
  return used.reduce<string[][]>(
    (rows, option) =>
      rows.flatMap((row) => option.values.map((value) => [...row, value])),
    [[]]
  )
}

/**
 * Regenerates the variants of `options`, keeping the data of every variant whose values still
 * exist (also after reordering options) and filling new ones from `template`.
 */
export function regenerateVariants(
  options: ProductOption[],
  previous: ProductVariant[],
  previousOptions: ProductOption[],
  template: Omit<ProductVariant, "values">
): ProductVariant[] {
  const byKey = new Map<string, ProductVariant>()
  for (const variant of previous) {
    const named = previousOptions
      .filter((o) => o.values.length > 0)
      .map((o, i) => `${o.name}=${variant.values[i]}`)
      .sort()
      .join("|")
    byKey.set(named, variant)
  }
  const used = options.filter((o) => o.values.length > 0)
  return combineOptions(options).map((values) => {
    const named = used
      .map((o, i) => `${o.name}=${values[i]}`)
      .sort()
      .join("|")
    const old = byKey.get(named)
    return old ? { ...old, values } : { ...template, values }
  })
}

type BulkField = "price" | "compareAt" | "cost" | "stock" | "weight" | "enabled"

/**
 * The variants step of a product (Shopify Admin style): options with ordered values
 * (Size, Colour, Material) that can be reordered, and the generated variant matrix with image,
 * SKU, price, compare-at, cost and margin, stock, barcode, weight and availability per variant.
 * Select rows to bulk edit a field, filter the matrix by an option value, generate SKUs from the
 * values. Data of existing variants survives adding values and reordering options.
 */
export function ProductVariantsEditor({
  value: valueProp,
  defaultValue = { options: [], variants: [] },
  onValueChange,
  images = [],
  skuPrefix = "SKU",
  defaultPrice = 0,
  maxOptions = 3,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  value?: VariantsValue
  defaultValue?: VariantsValue
  onValueChange?: (value: VariantsValue) => void
  /** The product's images that a variant can use. */
  images?: { url: string; alt: string }[]
  /** The start of generated SKUs, e.g. `LIN-SHIRT`. */
  skuPrefix?: string
  /** The price of new variants, in cents. */
  defaultPrice?: number
  maxOptions?: number
  labels?: Partial<ProductVariantsEditorLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_VARIANTS_EDITOR_LABELS, ...custom }
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  const [bulkField, setBulkField] = React.useState<BulkField>("price")
  const [bulkValue, setBulkValue] = React.useState<number | null>(null)
  const [optionSeq, setOptionSeq] = React.useState(value.options.length + 1)
  const money = { locale, currency }
  const template: Omit<ProductVariant, "values"> = {
    sku: "",
    price: defaultPrice,
    compareAt: null,
    cost: null,
    stock: 0,
    barcode: "",
    weight: null,
    enabled: true,
  }

  function setOptions(options: ProductOption[]) {
    setValue({
      options,
      variants: regenerateVariants(
        options,
        value.variants,
        value.options,
        template
      ),
    })
    setSelected(new Set())
  }

  function updateOption(id: string, patch: Partial<ProductOption>) {
    setOptions(value.options.map((o) => (o.id === id ? { ...o, ...patch } : o)))
  }

  function moveOption(index: number, delta: number) {
    const next = [...value.options]
    const [moved] = next.splice(index, 1)
    next.splice(index + delta, 0, moved!)
    setOptions(next)
  }

  function updateVariant(k: string, patch: Partial<ProductVariant>) {
    setValue({
      ...value,
      variants: value.variants.map((v) =>
        key(v.values) === k ? { ...v, ...patch } : v
      ),
    })
  }

  const used = value.options.filter((o) => o.values.length > 0)
  const visible = value.variants.filter((v) =>
    used.every((o, i) => !filter[o.id] || v.values[i] === filter[o.id])
  )
  const allSelected =
    visible.length > 0 && visible.every((v) => selected.has(key(v.values)))

  function applyBulk() {
    setValue({
      ...value,
      variants: value.variants.map((v) => {
        if (!selected.has(key(v.values))) return v
        if (bulkField === "enabled") return { ...v, enabled: !!bulkValue }
        if (bulkField === "price" || bulkField === "stock")
          return { ...v, [bulkField]: bulkValue ?? 0 }
        return { ...v, [bulkField]: bulkValue }
      }),
    })
  }

  function generateSkus() {
    setValue({
      ...value,
      variants: value.variants.map((v) => ({
        ...v,
        sku: [skuPrefix, ...v.values]
          .map((part) =>
            part
              .toUpperCase()
              .replace(/[^A-Z0-9]+/g, "")
              .slice(0, 4)
          )
          .join("-"),
      })),
    })
  }

  const totalStock = value.variants.reduce((sum, v) => sum + v.stock, 0)
  const bulkFields: { value: BulkField; label: string }[] = [
    { value: "price", label: labels.price },
    { value: "compareAt", label: labels.compareAt },
    { value: "cost", label: labels.cost },
    { value: "stock", label: labels.stock },
    { value: "weight", label: labels.weight },
  ]

  return (
    <div
      data-slot="product-variants-editor"
      className={cn("flex flex-col gap-6", className)}
    >
      <Card>
        <CardHeader>
          <CardTitle>{labels.optionsTitle}</CardTitle>
          <CardDescription>{labels.optionsDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {value.options.map((option, index) => (
            <div
              key={option.id}
              className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[12rem_1fr_auto]"
            >
              <Input
                aria-label={labels.optionName}
                defaultValue={option.name}
                onBlur={(event) =>
                  event.currentTarget.value.trim() !== option.name &&
                  updateOption(option.id, {
                    name: event.currentTarget.value.trim() || option.name,
                  })
                }
              />
              <TagInput
                key={`${option.id}-${option.values.length}`}
                label={`${labels.optionValues}: ${option.name}`}
                defaultValue={option.values}
                onChange={(values) => updateOption(option.id, { values })}
              />
              <div className="flex items-start gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === 0}
                  onClick={() => moveOption(index, -1)}
                >
                  <ArrowUpIcon />
                  <span className="sr-only">{labels.moveUp}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === value.options.length - 1}
                  onClick={() => moveOption(index, 1)}
                >
                  <ArrowDownIcon />
                  <span className="sr-only">{labels.moveDown}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    setOptions(value.options.filter((o) => o.id !== option.id))
                  }
                >
                  <Trash2Icon />
                  <span className="sr-only">{labels.removeOption}</span>
                </Button>
              </div>
            </div>
          ))}
          {value.options.length < maxOptions && (
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => {
                setOptions([
                  ...value.options,
                  {
                    id: `option-${optionSeq}`,
                    name: `${labels.optionName} ${value.options.length + 1}`,
                    values: [],
                  },
                ])
                setOptionSeq(optionSeq + 1)
              }}
            >
              <PlusIcon /> {labels.addOption}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          <CardTitle>{labels.variantsTitle}</CardTitle>
          <CardDescription>
            {pluralLabel(
              value.variants.length,
              labels.variantsCount,
              labels.variantsCountOne,
              locale
            ).replace("{count}", String(value.variants.length))}{" "}
            · {labels.totalStock}: {formatNumber(totalStock, locale)}
          </CardDescription>
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              disabled={value.variants.length === 0}
              onClick={generateSkus}
            >
              {labels.generateSkus}
            </Button>
          </CardAction>
        </CardHeader>
        {used.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 text-sm">
            <span className="text-muted-foreground">{labels.filterBy}</span>
            {used.map((option) => (
              <div
                key={option.id}
                role="group"
                aria-label={option.name}
                className="flex flex-wrap items-center gap-1"
              >
                <span className="mr-1 font-medium">{option.name}</span>
                {[labels.allValues, ...option.values].map((v, i) => {
                  const active =
                    i === 0 ? !filter[option.id] : filter[option.id] === v
                  return (
                    <Button
                      key={v}
                      size="xs"
                      variant={active ? "secondary" : "ghost"}
                      aria-pressed={active}
                      onClick={() =>
                        setFilter({ ...filter, [option.id]: i === 0 ? "" : v })
                      }
                    >
                      {v}
                    </Button>
                  )
                })}
              </div>
            ))}
          </div>
        )}
        {selected.size > 0 && (
          <div
            role="toolbar"
            aria-label={labels.selected.replace(
              "{count}",
              String(selected.size)
            )}
            className="flex flex-wrap items-center gap-2 border-b bg-muted/50 px-4 py-2 text-sm"
          >
            <Badge variant="secondary">
              {labels.selected.replace("{count}", String(selected.size))}
            </Badge>
            <NativeSelect
              size="sm"
              aria-label={labels.bulkField}
              value={bulkField}
              onChange={(event) =>
                setBulkField(event.currentTarget.value as BulkField)
              }
            >
              {bulkFields.map((f) => (
                <NativeSelectOption key={f.value} value={f.value}>
                  {f.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {bulkField === "stock" || bulkField === "weight" ? (
              <Input
                type="number"
                min={0}
                aria-label={labels.bulkValue}
                className="h-7 w-28"
                value={bulkValue ?? ""}
                onChange={(event) =>
                  setBulkValue(
                    event.currentTarget.value === ""
                      ? null
                      : Number(event.currentTarget.value)
                  )
                }
              />
            ) : (
              <MoneyInput
                size="sm"
                className="w-32"
                aria-label={labels.bulkValue}
                value={bulkValue}
                onValueChange={setBulkValue}
                {...money}
              />
            )}
            <Button size="sm" onClick={applyBulk}>
              {labels.bulkApply}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelected(new Set())}
            >
              <XIcon /> {labels.bulkClear}
            </Button>
          </div>
        )}
        {value.variants.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {labels.noVariants}
          </p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[64rem] text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr className="border-b">
                  {/* The checkbox and variant columns stay put while the fields scroll. */}
                  <th className="sticky left-0 z-10 w-12 bg-card px-4 py-2">
                    <Checkbox
                      aria-label={labels.selectAll}
                      checked={allSelected}
                      onCheckedChange={(checked) =>
                        setSelected(
                          checked
                            ? new Set(visible.map((v) => key(v.values)))
                            : new Set()
                        )
                      }
                    />
                  </th>
                  <th className="sticky left-12 z-10 bg-card px-2 py-2 font-medium shadow-[inset_-1px_0_0_var(--color-border)]">
                    {labels.variant}
                  </th>
                  <th className="px-2 py-2 font-medium">{labels.sku}</th>
                  <th className="px-2 py-2 font-medium">{labels.price}</th>
                  <th className="px-2 py-2 font-medium">{labels.compareAt}</th>
                  <th className="px-2 py-2 font-medium">{labels.cost}</th>
                  <th className="px-2 py-2 text-right font-medium">
                    {labels.margin}
                  </th>
                  <th className="px-2 py-2 font-medium">{labels.stock}</th>
                  <th className="px-2 py-2 font-medium">{labels.barcode}</th>
                  <th className="px-2 py-2 font-medium">{labels.weight}</th>
                  <th className="px-4 py-2 font-medium">{labels.enabled}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((variant) => {
                  const k = key(variant.values)
                  const margin =
                    variant.cost !== null && variant.price > 0
                      ? (variant.price - variant.cost) / variant.price
                      : null
                  return (
                    <tr
                      key={k}
                      data-state={selected.has(k) ? "selected" : undefined}
                      className={cn(
                        "border-b last:border-0 data-[state=selected]:bg-muted/50",
                        !variant.enabled && "text-muted-foreground"
                      )}
                    >
                      <td className="sticky left-0 z-10 w-12 bg-card px-4 py-2 in-data-[state=selected]:bg-muted">
                        <Checkbox
                          aria-label={labels.selectVariant.replace(
                            "{variant}",
                            k
                          )}
                          checked={selected.has(k)}
                          onCheckedChange={(checked) => {
                            const next = new Set(selected)
                            if (checked) next.add(k)
                            else next.delete(k)
                            setSelected(next)
                          }}
                        />
                      </td>
                      <td className="sticky left-12 z-10 bg-card px-2 py-2 shadow-[inset_-1px_0_0_var(--color-border)] in-data-[state=selected]:bg-muted">
                        <div className="flex items-center gap-2">
                          <VariantImagePicker
                            images={images}
                            value={variant.imageUrl}
                            onChange={(imageUrl) =>
                              updateVariant(k, { imageUrl })
                            }
                            labels={labels}
                            name={k}
                          />
                          <span className="font-medium whitespace-nowrap">
                            {k}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <Input
                          key={variant.sku}
                          aria-label={`${labels.sku} ${k}`}
                          defaultValue={variant.sku}
                          className="h-7 w-36 font-mono text-xs"
                          onBlur={(event) =>
                            updateVariant(k, {
                              sku: event.currentTarget.value.trim(),
                            })
                          }
                        />
                      </td>
                      <td className="px-2 py-2">
                        <MoneyInput
                          size="sm"
                          className="w-28"
                          aria-label={`${labels.price} ${k}`}
                          value={variant.price}
                          min={0}
                          onValueChange={(price) =>
                            updateVariant(k, { price: price ?? 0 })
                          }
                          {...money}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <MoneyInput
                          size="sm"
                          className="w-28"
                          aria-label={`${labels.compareAt} ${k}`}
                          value={variant.compareAt}
                          onValueChange={(compareAt) =>
                            updateVariant(k, { compareAt })
                          }
                          {...money}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <MoneyInput
                          size="sm"
                          className="w-28"
                          aria-label={`${labels.cost} ${k}`}
                          value={variant.cost}
                          onValueChange={(cost) => updateVariant(k, { cost })}
                          {...money}
                        />
                      </td>
                      <td className="px-2 py-2 text-right text-muted-foreground tabular-nums">
                        {margin === null
                          ? "—"
                          : formatNumber(margin, locale, {
                              style: "percent",
                              maximumFractionDigits: 0,
                            })}
                      </td>
                      <td className="px-2 py-2">
                        <Input
                          type="number"
                          min={0}
                          aria-label={`${labels.stock} ${k}`}
                          value={variant.stock}
                          onChange={(event) =>
                            updateVariant(k, {
                              stock: Math.max(
                                0,
                                Number(event.currentTarget.value) || 0
                              ),
                            })
                          }
                          className={cn(
                            "h-7 w-20 tabular-nums",
                            variant.stock === 0 && "text-destructive"
                          )}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Input
                          key={variant.barcode}
                          aria-label={`${labels.barcode} ${k}`}
                          defaultValue={variant.barcode}
                          inputMode="numeric"
                          className="h-7 w-36 font-mono text-xs"
                          onBlur={(event) =>
                            updateVariant(k, {
                              barcode: event.currentTarget.value.trim(),
                            })
                          }
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Input
                          type="number"
                          min={0}
                          aria-label={`${labels.weight} ${k}`}
                          value={variant.weight ?? ""}
                          onChange={(event) =>
                            updateVariant(k, {
                              weight:
                                event.currentTarget.value === ""
                                  ? null
                                  : Number(event.currentTarget.value),
                            })
                          }
                          className="h-7 w-20 tabular-nums"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Checkbox
                          aria-label={`${labels.enabled} ${k}`}
                          checked={variant.enabled}
                          onCheckedChange={(enabled) =>
                            updateVariant(k, { enabled: !!enabled })
                          }
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        {value.variants.length > 0 && (
          <p className="border-t px-4 py-2 text-xs text-muted-foreground">
            {labels.price}:{" "}
            {formatMoney(
              Math.min(...value.variants.map((v) => v.price)),
              money
            )}
            {" – "}
            {formatMoney(
              Math.max(...value.variants.map((v) => v.price)),
              money
            )}
          </p>
        )}
      </Card>
    </div>
  )
}

function VariantImagePicker({
  images,
  value,
  onChange,
  labels,
  name,
}: {
  images: { url: string; alt: string }[]
  value?: string
  onChange: (url: string | undefined) => void
  labels: ProductVariantsEditorLabels
  name: string
}) {
  return (
    <Popover>
      <PopoverTrigger
        className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        aria-label={`${labels.chooseImage}: ${name}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-4" aria-hidden />
        )}
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <p className="text-sm font-medium">{labels.chooseImage}</p>
        {images.length === 0 ? (
          <p className="text-sm text-muted-foreground">{labels.noImage}</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {images.map((image) => (
              <button
                key={image.url}
                type="button"
                aria-pressed={value === image.url}
                onClick={() => onChange(image.url)}
                className="aspect-square overflow-hidden rounded-md border aria-pressed:ring-2 aria-pressed:ring-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.alt}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
        {value && (
          <Button size="sm" variant="ghost" onClick={() => onChange(undefined)}>
            {labels.removeImage}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}
