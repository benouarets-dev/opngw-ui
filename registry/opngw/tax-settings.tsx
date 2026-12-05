"use client"

import { InfoIcon, PlusIcon, Trash2Icon } from "lucide-react"
import * as React from "react"

import {
  formatMoney,
  formatNumber,
  type MoneyFormat,
  useControlled,
} from "@/components/opngw/commerce-format"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** The tax of one country or region; rates in percent. */
export interface TaxRegion {
  id: string
  /** ISO 3166-1 alpha-2. */
  country: string
  name: string
  /** A state or province; empty for the whole country. */
  region?: string
  rate: number
  /** Reduced rates by product class, e.g. books or food. */
  reduced?: { name: string; rate: number }[]
  /** Part of the EU (for the OSS hint). */
  eu?: boolean
  /** The shop's tax id there, e.g. a VAT number. */
  taxId?: string
}

/** The value of the tax settings. */
export interface TaxSettingsValue {
  /** Catalogue prices include tax (EU style) or tax is added at checkout (US style). */
  pricesIncludeTax: boolean
  chargeTaxOnShipping: boolean
  /** Use the destination country's VAT within the EU (One-Stop-Shop). */
  oss: boolean
  regions: TaxRegion[]
}

/** The texts of the tax settings. */
export interface TaxSettingsLabels {
  title: string
  description: string
  pricesIncludeTax: string
  pricesIncludeTaxHint: string
  chargeOnShipping: string
  regions: string
  country: string
  region: string
  rate: string
  reduced: string
  taxId: string
  addRegion: string
  removeRegion: string
  addReduced: string
  ossTitle: string
  /** `{amount}` of `{threshold}` EU distance sales this year. */
  ossProgress: string
  ossBelow: string
  ossAbove: string
  ossToggle: string
  previewTitle: string
  /** Example: a `{price}` product in (the region select follows). */
  preview: string
  net: string
  tax: string
  gross: string
  customerPays: string
  eu: string
}

export const TAX_SETTINGS_LABELS: TaxSettingsLabels = {
  title: "Taxes and duties",
  description: "Rates per region and how prices are shown.",
  pricesIncludeTax: "All prices include tax",
  pricesIncludeTaxHint:
    "Common in the EU and UK. Off: tax is added at checkout (US style).",
  chargeOnShipping: "Charge tax on shipping rates",
  regions: "Tax rates",
  country: "Country",
  region: "Region",
  rate: "Standard rate",
  reduced: "Reduced rates",
  taxId: "Tax ID",
  addRegion: "Add region",
  removeRegion: "Remove region",
  addReduced: "Add reduced rate",
  ossTitle: "EU One-Stop-Shop (OSS)",
  ossProgress: "{amount} of {threshold} EU distance sales this year",
  ossBelow:
    "Below the threshold you may charge your home country's VAT on sales to EU consumers.",
  ossAbove:
    "Above the threshold: charge the VAT of the customer's country and file it through the OSS return.",
  ossToggle: "Charge destination VAT in the EU (OSS)",
  previewTitle: "Preview",
  preview: "A {price} product in",
  net: "Net",
  tax: "Tax",
  gross: "Gross",
  customerPays: "Customer pays",
  eu: "EU",
}

/** Net, tax and gross of a price (cents) at a rate (percent), inclusive or exclusive. */
export function splitTax(price: number, rate: number, inclusive: boolean) {
  if (inclusive) {
    const net = Math.round(price / (1 + rate / 100))
    return { net, tax: price - net, gross: price }
  }
  const tax = Math.round((price * rate) / 100)
  return { net: price, tax, gross: price + tax }
}

/**
 * Tax settings of a shop: prices with or without tax (an inclusive / exclusive toggle), tax on
 * shipping, rates per country or region with reduced rates and tax ids, the EU One-Stop-Shop
 * hint with the distance-sales threshold (€10,000 by default, in cents) and a preview of how a
 * price splits into net and tax in a region. Controlled through `value`/`onValueChange` or
 * uncontrolled with `defaultValue`.
 */
export function TaxSettings({
  value: valueProp,
  defaultValue = {
    pricesIncludeTax: true,
    chargeTaxOnShipping: true,
    oss: false,
    regions: [],
  },
  onValueChange,
  euDistanceSales,
  ossThreshold = 1000000,
  previewPrice = 10000,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: MoneyFormat & {
  value?: TaxSettingsValue
  defaultValue?: TaxSettingsValue
  onValueChange?: (value: TaxSettingsValue) => void
  /** This year's sales to EU consumers in other EU countries, in cents; shows the OSS card. */
  euDistanceSales?: number
  ossThreshold?: number
  /** The price of the preview, in cents. */
  previewPrice?: number
  labels?: Partial<TaxSettingsLabels>
  className?: string
}) {
  const labels = { ...TAX_SETTINGS_LABELS, ...custom }
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const [previewId, setPreviewId] = React.useState(value.regions[0]?.id ?? "")
  const seq = React.useRef(1)
  const money = { locale, currency }
  const set = (patch: Partial<TaxSettingsValue>) =>
    setValue({ ...value, ...patch })
  const setRegion = (id: string, patch: Partial<TaxRegion>) =>
    set({
      regions: value.regions.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })
  const pct = (n: number) =>
    formatNumber(n / 100, locale, {
      style: "percent",
      maximumFractionDigits: 2,
    })
  const preview =
    value.regions.find((r) => r.id === previewId) ?? value.regions[0]
  const split = preview
    ? splitTax(previewPrice, preview.rate, value.pricesIncludeTax)
    : null
  const above = euDistanceSales !== undefined && euDistanceSales > ossThreshold

  const rateInput = (
    rate: number,
    onChange: (n: number) => void,
    label: string
  ) => (
    <InputGroup className="h-7 w-24">
      <InputGroupInput
        type="number"
        min={0}
        max={100}
        step={0.1}
        aria-label={label}
        value={rate}
        onChange={(e) =>
          onChange(
            Math.min(100, Math.max(0, Number(e.currentTarget.value) || 0))
          )
        }
        className="text-right tabular-nums"
      />
      <InputGroupAddon align="inline-end">%</InputGroupAddon>
    </InputGroup>
  )

  return (
    <div
      data-slot="tax-settings"
      className={cn("flex flex-col gap-4", className)}
    >
      <Card>
        <CardHeader>
          <CardTitle>{labels.title}</CardTitle>
          <CardDescription>{labels.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <label className="flex items-start gap-3">
            <Switch
              checked={value.pricesIncludeTax}
              onCheckedChange={(v) => set({ pricesIncludeTax: v })}
            />
            <span className="text-sm">
              <span className="font-medium">{labels.pricesIncludeTax}</span>
              <span className="block text-muted-foreground">
                {labels.pricesIncludeTaxHint}
              </span>
            </span>
          </label>
          <label className="flex items-center gap-3 text-sm font-medium">
            <Switch
              checked={value.chargeTaxOnShipping}
              onCheckedChange={(v) => set({ chargeTaxOnShipping: v })}
            />
            {labels.chargeOnShipping}
          </label>
        </CardContent>
      </Card>

      {euDistanceSales !== undefined && (
        <Card className={cn(above && "ring-warning/50")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <InfoIcon
                aria-hidden
                className={cn("size-4", above ? "text-warning" : "text-info")}
              />
              {labels.ossTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <Progress
              locale={locale}
              value={Math.min(100, (euDistanceSales / ossThreshold) * 100)}
              aria-label={labels.ossTitle}
            />
            <p className="tabular-nums">
              {labels.ossProgress
                .replace(
                  "{amount}",
                  formatMoney(euDistanceSales, { locale, currency: "EUR" })
                )
                .replace(
                  "{threshold}",
                  formatMoney(
                    ossThreshold,
                    { locale, currency: "EUR" },
                    { compact: true }
                  )
                )}
            </p>
            <p className="text-muted-foreground">
              {above ? labels.ossAbove : labels.ossBelow}
            </p>
            <label className="flex items-center gap-3 font-medium">
              <Switch
                checked={value.oss}
                onCheckedChange={(oss) => set({ oss })}
              />
              {labels.ossToggle}
            </label>
          </CardContent>
        </Card>
      )}

      <Card className="gap-0 pb-0">
        <CardHeader className="border-b pb-4">
          <CardTitle>{labels.regions}</CardTitle>
        </CardHeader>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="px-4 py-2 font-medium">{labels.country}</th>
                <th className="px-3 py-2 font-medium">{labels.rate}</th>
                <th className="px-3 py-2 font-medium">{labels.reduced}</th>
                <th className="px-3 py-2 font-medium">{labels.taxId}</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {value.regions.map((r) => {
                return (
                  <tr key={r.id} className="border-b align-top last:border-0">
                    <td className="px-4 py-2">
                      <p className="font-medium">
                        {r.name}
                        {r.region && (
                          <span className="text-muted-foreground">
                            {" "}
                            · {r.region}
                          </span>
                        )}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        {r.country}
                        {r.eu && <Badge variant="outline">{labels.eu}</Badge>}
                      </p>
                    </td>
                    <td className="px-3 py-2">
                      {rateInput(
                        r.rate,
                        (rate) => setRegion(r.id, { rate }),
                        `${labels.rate}: ${r.name}`
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <ul className="flex flex-col gap-1">
                        {(r.reduced ?? []).map((x, i) => (
                          <li key={i} className="flex items-center gap-1">
                            <Input
                              aria-label={`${labels.reduced}: ${r.name}`}
                              className="h-7 w-28"
                              value={x.name}
                              onChange={(e) =>
                                setRegion(r.id, {
                                  reduced: r.reduced!.map((y, j) =>
                                    j === i
                                      ? { ...y, name: e.currentTarget.value }
                                      : y
                                  ),
                                })
                              }
                            />
                            {rateInput(
                              x.rate,
                              (rate) =>
                                setRegion(r.id, {
                                  reduced: r.reduced!.map((y, j) =>
                                    j === i ? { ...y, rate } : y
                                  ),
                                }),
                              `${labels.reduced} ${x.name}`
                            )}
                          </li>
                        ))}
                        <li>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() =>
                              setRegion(r.id, {
                                reduced: [
                                  ...(r.reduced ?? []),
                                  { name: "", rate: 7 },
                                ],
                              })
                            }
                          >
                            <PlusIcon /> {labels.addReduced}
                          </Button>
                        </li>
                      </ul>
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        aria-label={`${labels.taxId}: ${r.name}`}
                        className="h-7 w-40 font-mono text-xs"
                        value={r.taxId ?? ""}
                        onChange={(e) =>
                          setRegion(r.id, {
                            taxId: e.currentTarget.value || undefined,
                          })
                        }
                      />
                    </td>
                    <td className="px-2 py-2">
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() =>
                          set({
                            regions: value.regions.filter((x) => x.id !== r.id),
                          })
                        }
                      >
                        <Trash2Icon />
                        <span className="sr-only">
                          {labels.removeRegion}: {r.name}
                        </span>
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <form
          className="flex flex-wrap items-center gap-2 border-t p-3"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const name = String(data.get("name") ?? "").trim()
            const country = String(data.get("country") ?? "")
              .trim()
              .toUpperCase()
            if (!name || country.length !== 2) return
            set({
              regions: [
                ...value.regions,
                {
                  id: `tax-new-${seq.current++}`,
                  name,
                  country,
                  rate: Number(data.get("rate")) || 0,
                },
              ],
            })
            e.currentTarget.reset()
          }}
        >
          <Input
            name="name"
            aria-label={labels.country}
            placeholder={labels.country}
            className="h-7 w-40"
          />
          <Input
            name="country"
            aria-label="ISO"
            placeholder="ISO"
            maxLength={2}
            className="h-7 w-16 uppercase"
          />
          <Input
            name="rate"
            type="number"
            step={0.1}
            aria-label={labels.rate}
            placeholder="%"
            className="h-7 w-20"
          />
          <Button type="submit" size="sm" variant="outline">
            <PlusIcon /> {labels.addRegion}
          </Button>
        </form>
      </Card>

      {preview && split && (
        <Card>
          <CardHeader>
            <CardTitle>{labels.previewTitle}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-2">
              {labels.preview.replace(
                "{price}",
                formatMoney(previewPrice, money)
              )}
              <NativeSelect
                size="sm"
                aria-label={labels.region}
                value={preview.id}
                onChange={(e) => setPreviewId(e.currentTarget.value)}
              >
                {value.regions.map((r) => (
                  <NativeSelectOption key={r.id} value={r.id}>
                    {r.name}
                    {r.region ? ` · ${r.region}` : ""} ({pct(r.rate)})
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {(
                [
                  [labels.net, split.net],
                  [`${labels.tax} ${pct(preview.rate)}`, split.tax],
                  [labels.customerPays, split.gross],
                ] as const
              ).map(([label, amount], i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-lg bg-muted/50 p-3",
                    i === 2 && "bg-primary/10"
                  )}
                >
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-semibold tabular-nums">
                    {formatMoney(amount, money)}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
