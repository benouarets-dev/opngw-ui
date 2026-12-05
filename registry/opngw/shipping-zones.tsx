"use client"

import {
  GlobeIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  TruckIcon,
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
import { MultiSelect } from "@/components/opngw/multi-select"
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export type RateType = "flat" | "weight" | "price" | "free_over" | "carrier"

/** A shipping rate of a zone; money in cents, weights in grams. */
export interface ShippingRate {
  id: string
  name: string
  type: RateType
  /** The price (for `free_over`: the price below the threshold). */
  price: number
  /** Condition range: grams for `weight`, cents for `price`. `null` is open. */
  min: number | null
  max: number | null
  /** `free_over`: orders from this subtotal ship free (cents). */
  freeOver?: number
  /** `carrier`: the carrier whose live rates are used, with a handling fee in `price`. */
  carrier?: string
  /** e.g. "2–4 business days". */
  deliveryTime?: string
}

/** A shipping zone: a group of countries and its rates. */
export interface ShippingZone {
  id: string
  name: string
  /** ISO 3166-1 alpha-2 codes. */
  countries: string[]
  rates: ShippingRate[]
}

/** A carrier that can be connected for live rates. */
export interface ShippingCarrier {
  id: string
  name: string
  connected: boolean
  description?: string
}

/** The texts of the shipping zones. */
export interface ShippingZonesLabels {
  title: string
  description: string
  addZone: string
  /** Shown instead of the zones while there are none. */
  noZones?: string
  zoneName: string
  /** The name of a new zone, `{n}` its number. */
  newZoneName?: string
  countries: string
  /** The country picker while a zone has no countries. */
  countriesPlaceholder?: string
  /** `{count}` countries. */
  countriesCount: string
  /** `countriesCount` when the count is singular. */
  countriesCountOne?: string
  rates: string
  addRate: string
  editRate: string
  removeRate: string
  removeZone: string
  rateName: string
  type: string
  types: Record<RateType, string>
  price: string
  free: string
  min: string
  max: string
  freeOver: string
  carrier: string
  handlingFee: string
  deliveryTime: string
  condition: string
  noCondition: string
  save: string
  cancel: string
  carriersTitle: string
  carriersDescription: string
  connected: string
  noRates: string
  /** Free from `{amount}`. */
  freeFrom: string
  liveRates: string
  /** Checker: shipping to `{country}`. */
  checkTitle: string
  checkCountry: string
  checkWeight: string
  checkSubtotal: string
  checkNone: string
}

export const SHIPPING_ZONES_LABELS: ShippingZonesLabels = {
  title: "Shipping zones",
  description: "Where you ship and what it costs.",
  addZone: "Add zone",
  noZones:
    "No shipping zones yet, so customers cannot check out. Add a zone with its countries and rates.",
  zoneName: "Zone name",
  newZoneName: "Zone {n}",
  countries: "Countries",
  countriesPlaceholder: "Choose countries…",
  countriesCount: "{count} countries",
  countriesCountOne: "{count} country",
  rates: "Rates",
  addRate: "Add rate",
  editRate: "Edit rate",
  removeRate: "Remove rate",
  removeZone: "Remove zone",
  rateName: "Rate name",
  type: "Type",
  types: {
    flat: "Flat rate",
    weight: "Based on weight",
    price: "Based on order price",
    free_over: "Free above an amount",
    carrier: "Carrier calculated",
  },
  price: "Price",
  free: "Free",
  min: "Minimum",
  max: "Maximum",
  freeOver: "Free from",
  carrier: "Carrier",
  handlingFee: "Handling fee",
  deliveryTime: "Delivery time",
  condition: "Condition",
  noCondition: "—",
  save: "Save",
  cancel: "Cancel",
  carriersTitle: "Carriers",
  carriersDescription: "Show live rates of connected carriers at checkout.",
  connected: "Connected",
  noRates: "No rates: customers in this zone cannot check out.",
  freeFrom: "Free from {amount}",
  liveRates: "Live rates",
  checkTitle: "Rate checker",
  checkCountry: "Country",
  checkWeight: "Weight (g)",
  checkSubtotal: "Subtotal",
  checkNone: "No rate applies.",
}

/** The rates a cart gets in a country: weight in grams, subtotal in cents. */
export function applicableRates(
  zones: ShippingZone[],
  country: string,
  weight: number,
  subtotal: number
): (ShippingRate & { cost: number })[] {
  const zone = zones.find((z) => z.countries.includes(country))
  if (!zone) return []
  const inRange = (v: number, r: ShippingRate) =>
    (r.min === null || v >= r.min) && (r.max === null || v <= r.max)
  return zone.rates.flatMap((r) => {
    if (r.type === "weight" && !inRange(weight, r)) return []
    if (r.type === "price" && !inRange(subtotal, r)) return []
    const cost =
      r.type === "free_over" &&
      r.freeOver !== undefined &&
      subtotal >= r.freeOver
        ? 0
        : r.price
    return [{ ...r, cost }]
  })
}

/**
 * Shipping zones (Shopify Admin style): zones as groups of countries, each with rates that are
 * flat, weight-based, price-based, free above an amount or calculated by a carrier (plus a
 * handling fee) with a delivery time; carriers to connect for live rates; and a rate checker
 * that shows which rates a cart gets. `countries` names the ISO codes. Controlled through
 * `value`/`onValueChange` or uncontrolled with `defaultValue`.
 */
export function ShippingZones({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  countries,
  carriers: initialCarriers = [],
  onCarrierChange,
  checker = true,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  /** The zones (controlled); leave undefined to use `defaultValue`. */
  value?: ShippingZone[]
  defaultValue?: ShippingZone[]
  /** Every change to zones and rates. */
  onValueChange?: (zones: ShippingZone[]) => void
  /** ISO code → name, e.g. `{ US: "United States" }`. */
  countries: Record<string, string>
  /** Carriers that can be connected for live rates. */
  carriers?: ShippingCarrier[]
  /** Called when a carrier is connected or disconnected. */
  onCarrierChange?: (id: string, connected: boolean) => void
  /** Show the rate checker. */
  checker?: boolean
  labels?: Partial<ShippingZonesLabels>
  className?: string
}) {
  const labels = { ...SHIPPING_ZONES_LABELS, ...custom }
  const [zones, setZones] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const [carriers, setCarriers] = React.useState(initialCarriers)
  const [editing, setEditing] = React.useState<{
    zoneId: string
    rate: ShippingRate
  } | null>(null)
  const [check, setCheck] = React.useState({
    country: Object.keys(countries)[0] ?? "",
    weight: 800,
    subtotal: 6000 as number | null,
  })
  const seq = React.useRef(1)
  const money = { locale, currency }
  const fmt = (c: number) => (c === 0 ? labels.free : formatMoney(c, money))
  const countryOptions = Object.entries(countries).map(([value, label]) => ({
    value,
    label,
    description: value,
  }))
  const updateZone = (id: string, patch: Partial<ShippingZone>) =>
    setZones(zones.map((z) => (z.id === id ? { ...z, ...patch } : z)))

  const condition = (r: ShippingRate) => {
    if (r.type === "free_over" && r.freeOver !== undefined)
      return labels.freeFrom.replace("{amount}", formatMoney(r.freeOver, money))
    if (r.type === "carrier") return `${labels.liveRates} · ${r.carrier ?? ""}`
    if (r.type !== "weight" && r.type !== "price") return labels.noCondition
    const f = (v: number) =>
      r.type === "weight"
        ? formatNumber(v / 1000, locale, {
            style: "unit",
            unit: "kilogram",
            maximumFractionDigits: 2,
          })
        : formatMoney(v, money)
    if (r.min !== null && r.max !== null) return `${f(r.min)} – ${f(r.max)}`
    if (r.min !== null) return `≥ ${f(r.min)}`
    if (r.max !== null) return `≤ ${f(r.max)}`
    return labels.noCondition
  }

  const checked = applicableRates(
    zones,
    check.country,
    check.weight,
    check.subtotal ?? 0
  )

  return (
    <div
      data-slot="shipping-zones"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">{labels.title}</h3>
          <p className="text-sm text-muted-foreground">{labels.description}</p>
        </div>
        <Button
          size="sm"
          onClick={() =>
            setZones([
              ...zones,
              {
                id: `zone-new-${seq.current++}`,
                name: (labels.newZoneName ?? "Zone {n}").replace(
                  "{n}",
                  String(zones.length + 1)
                ),
                countries: [],
                rates: [],
              },
            ])
          }
        >
          <PlusIcon /> {labels.addZone}
        </Button>
      </div>

      {zones.length === 0 && labels.noZones && (
        <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          {labels.noZones}
        </p>
      )}

      {zones.map((zone) => (
        <Card key={zone.id}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GlobeIcon aria-hidden className="size-4 text-muted-foreground" />
              <input
                aria-label={labels.zoneName}
                defaultValue={zone.name}
                onBlur={(e) => {
                  const name = e.currentTarget.value.trim()
                  if (name && name !== zone.name) updateZone(zone.id, { name })
                }}
                className="min-w-0 flex-1 rounded-md bg-transparent px-1 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              />
            </CardTitle>
            <CardDescription>
              {pluralLabel(
                zone.countries.length,
                labels.countriesCount,
                labels.countriesCountOne,
                locale
              ).replace("{count}", String(zone.countries.length))}
            </CardDescription>
            <CardAction>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => setZones(zones.filter((z) => z.id !== zone.id))}
              >
                <Trash2Icon />
                <span className="sr-only">
                  {labels.removeZone}: {zone.name}
                </span>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <MultiSelect
              aria-label={`${labels.countries}: ${zone.name}`}
              labels={
                labels.countriesPlaceholder
                  ? { placeholder: labels.countriesPlaceholder }
                  : undefined
              }
              options={countryOptions.map((o) => ({
                ...o,
                disabled: zones.some(
                  (z) => z.id !== zone.id && z.countries.includes(o.value)
                ),
              }))}
              value={zone.countries}
              onValueChange={(c) => updateZone(zone.id, { countries: c })}
              searchable
              maxVisible={6}
            />
            {zone.rates.length === 0 ? (
              <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                {labels.noRates}
              </p>
            ) : (
              <div className="relative overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[32rem] text-sm">
                  <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 font-medium">
                        {labels.rateName}
                      </th>
                      <th className="px-3 py-2 font-medium">
                        {labels.condition}
                      </th>
                      <th className="px-3 py-2 text-right font-medium">
                        {labels.price}
                      </th>
                      <th className="w-20 px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {zone.rates.map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="px-3 py-2">
                          <p className="font-medium">{r.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {labels.types[r.type]}
                            {r.deliveryTime ? ` · ${r.deliveryTime}` : ""}
                          </p>
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {condition(r)}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {r.type === "carrier"
                            ? `+${formatMoney(r.price, money)}`
                            : fmt(r.price)}
                        </td>
                        <td className="px-3 py-2 text-right whitespace-nowrap">
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            onClick={() =>
                              setEditing({ zoneId: zone.id, rate: r })
                            }
                          >
                            <PencilIcon />
                            <span className="sr-only">
                              {labels.editRate}: {r.name}
                            </span>
                          </Button>
                          <Button
                            size="icon-xs"
                            variant="ghost"
                            onClick={() =>
                              updateZone(zone.id, {
                                rates: zone.rates.filter((x) => x.id !== r.id),
                              })
                            }
                          >
                            <Trash2Icon />
                            <span className="sr-only">
                              {labels.removeRate}: {r.name}
                            </span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              className="self-start"
              onClick={() =>
                setEditing({
                  zoneId: zone.id,
                  rate: {
                    id: "",
                    name: "",
                    type: "flat",
                    price: 500,
                    min: null,
                    max: null,
                  },
                })
              }
            >
              <PlusIcon /> {labels.addRate}
            </Button>
          </CardContent>
        </Card>
      ))}

      <div className="grid gap-4 md:grid-cols-2">
        {carriers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{labels.carriersTitle}</CardTitle>
              <CardDescription>{labels.carriersDescription}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {carriers.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 py-2">
                    <TruckIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    <div className="flex-1 text-sm">
                      <p className="font-medium">{c.name}</p>
                      {c.description && (
                        <p className="text-xs text-muted-foreground">
                          {c.description}
                        </p>
                      )}
                    </div>
                    {c.connected && (
                      <Badge variant="secondary">{labels.connected}</Badge>
                    )}
                    <Switch
                      aria-label={c.name}
                      checked={c.connected}
                      onCheckedChange={(connected) => {
                        setCarriers(
                          carriers.map((x) =>
                            x.id === c.id ? { ...x, connected } : x
                          )
                        )
                        onCarrierChange?.(c.id, connected)
                      }}
                    />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        {checker && (
          <Card>
            <CardHeader>
              <CardTitle>{labels.checkTitle}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                <NativeSelect
                  aria-label={labels.checkCountry}
                  className="w-full"
                  value={check.country}
                  onChange={(e) =>
                    setCheck({ ...check, country: e.currentTarget.value })
                  }
                >
                  {countryOptions.map((o) => (
                    <NativeSelectOption key={o.value} value={o.value}>
                      {o.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <Input
                  type="number"
                  min={0}
                  aria-label={labels.checkWeight}
                  value={check.weight}
                  onChange={(e) =>
                    setCheck({
                      ...check,
                      weight: Number(e.currentTarget.value) || 0,
                    })
                  }
                />
                <MoneyInput
                  aria-label={labels.checkSubtotal}
                  value={check.subtotal}
                  onValueChange={(subtotal) => setCheck({ ...check, subtotal })}
                  {...money}
                />
              </div>
              <ul aria-live="polite" className="flex flex-col gap-1 text-sm">
                {checked.length === 0 && (
                  <li className="text-muted-foreground">{labels.checkNone}</li>
                )}
                {checked.map((r) => (
                  <li key={r.id} className="flex justify-between gap-2">
                    <span>
                      {r.name}
                      {r.deliveryTime && (
                        <span className="text-muted-foreground">
                          {" "}
                          · {r.deliveryTime}
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums">
                      {r.type === "carrier" ? labels.liveRates : fmt(r.cost)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          {editing && (
            <RateForm
              rate={editing.rate}
              carriers={carriers.filter((c) => c.connected).map((c) => c.name)}
              labels={labels}
              money={money}
              onCancel={() => setEditing(null)}
              onSave={(rate) => {
                const zone = zones.find((z) => z.id === editing.zoneId)!
                updateZone(zone.id, {
                  rates: rate.id
                    ? zone.rates.map((r) => (r.id === rate.id ? rate : r))
                    : [
                        ...zone.rates,
                        { ...rate, id: `rate-new-${seq.current++}` },
                      ],
                })
                setEditing(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function RateForm({
  rate: initial,
  carriers,
  labels,
  money,
  onCancel,
  onSave,
}: {
  rate: ShippingRate
  carriers: string[]
  labels: ShippingZonesLabels
  money: MoneyFormat
  onCancel: () => void
  onSave: (rate: ShippingRate) => void
}) {
  const [rate, setRate] = React.useState(initial)
  const set = (patch: Partial<ShippingRate>) => setRate({ ...rate, ...patch })
  const id = React.useId()
  const types: RateType[] = [
    "flat",
    "weight",
    "price",
    "free_over",
    ...(carriers.length ? (["carrier"] as const) : []),
  ]
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (rate.name.trim()) onSave({ ...rate, name: rate.name.trim() })
      }}
    >
      <DialogHeader>
        <DialogTitle>
          {initial.id ? labels.editRate : labels.addRate}
        </DialogTitle>
      </DialogHeader>
      <FieldGroup>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-type`}>{labels.type}</FieldLabel>
            <NativeSelect
              id={`${id}-type`}
              className="w-full"
              value={rate.type}
              onChange={(e) => {
                const type = e.currentTarget.value as RateType
                set({
                  type,
                  min: null,
                  max: null,
                  freeOver: type === "free_over" ? 7500 : undefined,
                  carrier: type === "carrier" ? carriers[0] : undefined,
                })
              }}
            >
              {types.map((t) => (
                <NativeSelectOption key={t} value={t}>
                  {labels.types[t]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-name`}>{labels.rateName}</FieldLabel>
            <Input
              id={`${id}-name`}
              required
              value={rate.name}
              onChange={(e) => set({ name: e.currentTarget.value })}
            />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-price`}>
              {rate.type === "carrier" ? labels.handlingFee : labels.price}
            </FieldLabel>
            <MoneyInput
              id={`${id}-price`}
              value={rate.price}
              min={0}
              onValueChange={(v) => set({ price: v ?? 0 })}
              {...money}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-time`}>
              {labels.deliveryTime}
            </FieldLabel>
            <Input
              id={`${id}-time`}
              value={rate.deliveryTime ?? ""}
              onChange={(e) =>
                set({ deliveryTime: e.currentTarget.value || undefined })
              }
            />
          </Field>
        </div>
        {(rate.type === "weight" || rate.type === "price") && (
          <div className="grid gap-3 sm:grid-cols-2">
            {(["min", "max"] as const).map((k) => (
              <Field key={k}>
                <FieldLabel htmlFor={`${id}-${k}`}>
                  {labels[k]} {rate.type === "weight" ? "(g)" : ""}
                </FieldLabel>
                {rate.type === "weight" ? (
                  <Input
                    id={`${id}-${k}`}
                    type="number"
                    min={0}
                    value={rate[k] ?? ""}
                    onChange={(e) =>
                      set({
                        [k]:
                          e.currentTarget.value === ""
                            ? null
                            : Number(e.currentTarget.value),
                      })
                    }
                  />
                ) : (
                  <MoneyInput
                    id={`${id}-${k}`}
                    value={rate[k]}
                    onValueChange={(v) => set({ [k]: v })}
                    {...money}
                  />
                )}
              </Field>
            ))}
          </div>
        )}
        {rate.type === "free_over" && (
          <Field>
            <FieldLabel htmlFor={`${id}-free`}>{labels.freeOver}</FieldLabel>
            <MoneyInput
              id={`${id}-free`}
              value={rate.freeOver ?? 0}
              onValueChange={(v) => set({ freeOver: v ?? 0 })}
              {...money}
            />
          </Field>
        )}
        {rate.type === "carrier" && (
          <Field>
            <FieldLabel htmlFor={`${id}-carrier`}>{labels.carrier}</FieldLabel>
            <NativeSelect
              id={`${id}-carrier`}
              className="w-full"
              value={rate.carrier ?? ""}
              onChange={(e) => set({ carrier: e.currentTarget.value })}
            >
              {carriers.map((c) => (
                <NativeSelectOption key={c} value={c}>
                  {c}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        )}
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit">{labels.save}</Button>
      </DialogFooter>
    </form>
  )
}
