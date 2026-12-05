"use client"

import { CheckIcon, MinusIcon } from "lucide-react"
import * as React from "react"

import { SegmentedControl } from "@/components/opngw/segmented-control"
import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  SectionHeading,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The layout of the pricing section. */
export type SectionPricingVariant =
  "cards" | "highlight" | "comparison" | "simple" | "enterprise"

/** One plan. */
export interface SectionPricingTier {
  id: string
  name: string
  description?: string
  /** Display prices; `yearly` is the per-month price when billed yearly. */
  price: { monthly: string; yearly?: string }
  /** E.g. "per seat / month". */
  unit?: string
  features: string[]
  cta: SectionAction
  highlighted?: boolean
  badge?: string
}

/** A row of the comparison table; the values follow the order of `tiers`. */
export interface SectionPricingRow {
  feature: string
  /** Rows with a new group start a sub-heading. */
  group?: string
  values: (boolean | string)[]
}

/** The UI texts of the pricing section. */
export interface SectionPricingLabels {
  billing: string
  monthly: string
  yearly: string
  compare: string
  feature: string
  included: string
  notIncluded: string
}

export const SECTION_PRICING_LABELS: SectionPricingLabels = {
  billing: "Billing period",
  monthly: "Monthly",
  yearly: "Yearly",
  compare: "Compare plans",
  feature: "Feature",
  included: "Included",
  notIncluded: "Not included",
}

/** The props of the pricing section. */
export interface SectionPricingProps extends SectionBaseProps {
  variant?: SectionPricingVariant
  eyebrow?: string
  title?: string
  description?: string
  /** 1–4 plans; `simple` shows the first one. */
  tiers: SectionPricingTier[]
  /** A note beside the yearly switch, e.g. "2 months free". */
  yearlyNote?: string
  /** Rows of the feature table (`comparison`). */
  rows?: SectionPricingRow[]
  /** The enterprise call to action under the plans (`enterprise`). */
  enterprise?: { title: string; description?: string; action: SectionAction }
  /** Start with yearly billing. */
  defaultYearly?: boolean
  /** Called when the billing period changes. */
  onBillingChange?: (yearly: boolean) => void
  labels?: Partial<SectionPricingLabels>
}

const COLS: Record<number, string> = {
  1: "max-w-md mx-auto",
  2: "md:grid-cols-2 max-w-4xl mx-auto",
  3: "md:grid-cols-2 lg:grid-cols-3",
  4: "md:grid-cols-2 xl:grid-cols-4",
}

function Value({
  value,
  labels,
}: {
  value: boolean | string | undefined
  labels: SectionPricingLabels
}) {
  if (value === true)
    return (
      <CheckIcon
        role="img"
        aria-label={labels.included}
        className="mx-auto size-4 text-[var(--chart-2)]"
      />
    )
  if (value === false || value === undefined)
    return (
      <MinusIcon
        role="img"
        aria-label={labels.notIncluded}
        className="mx-auto size-4 text-muted-foreground"
      />
    )
  return <>{value}</>
}

/**
 * Pricing with a monthly / yearly switch: plan cards (2–4), a highlighted plan on the foreground
 * colour, cards with a feature comparison table, a single plan, or cards with an enterprise call to
 * action.
 */
export function SectionPricing({
  id,
  variant = "cards",
  eyebrow,
  title,
  description,
  tiers,
  yearlyNote,
  rows = [],
  enterprise,
  defaultYearly = false,
  onBillingChange,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: SectionPricingProps) {
  const labels = { ...SECTION_PRICING_LABELS, ...custom }
  const headingId = useSectionId("pricing", id)
  const [yearly, setYearly] = React.useState(defaultYearly)
  const hasYearly = tiers.some((tier) => tier.price.yearly)
  const shown = variant === "simple" ? tiers.slice(0, 1) : tiers.slice(0, 4)

  const card = (tier: SectionPricingTier) => {
    const dark = variant === "highlight" && tier.highlighted
    const price =
      yearly && tier.price.yearly ? tier.price.yearly : tier.price.monthly
    return (
      <li
        key={tier.id}
        className={cn(
          "relative flex flex-col gap-6 rounded-3xl border bg-card p-6 shadow-xs sm:p-8",
          tier.highlighted &&
            "border-[var(--chart-1)] shadow-lg ring-1 ring-[var(--chart-1)]",
          dark && "bg-foreground text-background ring-0",
          variant === "simple" && "sm:flex-row sm:items-start sm:gap-10"
        )}
      >
        {tier.badge && (
          <span className="absolute -top-3 left-6 rounded-full bg-[var(--chart-1)] px-3 py-0.5 text-xs font-medium text-white">
            {tier.badge}
          </span>
        )}
        <div className="flex flex-col gap-4 sm:min-w-56">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold">{tier.name}</h3>
            {tier.description && (
              <p
                className={cn(
                  "text-sm",
                  dark ? "opacity-70" : "text-muted-foreground"
                )}
              >
                {tier.description}
              </p>
            )}
          </div>
          <p className="flex items-baseline gap-1.5">
            <span className="text-4xl font-semibold tracking-tight tabular-nums">
              {price}
            </span>
            {tier.unit && (
              <span
                className={cn(
                  "text-sm",
                  dark ? "opacity-70" : "text-muted-foreground"
                )}
              >
                {tier.unit}
              </span>
            )}
          </p>
          <Button
            size="lg"
            nativeButton={false}
            variant={tier.highlighted ? "default" : "outline"}
            className={cn(
              dark && "bg-background text-foreground hover:bg-background/90"
            )}
            render={<LinkAs href={tier.cta.href} />}
          >
            {tier.cta.label}
          </Button>
        </div>
        <ul className="flex flex-1 flex-col gap-2.5 text-sm">
          {tier.features.map((feature) => (
            <li key={feature} className="flex gap-2">
              <CheckIcon
                aria-hidden
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  dark ? "text-background" : "text-[var(--chart-2)]"
                )}
              />
              {feature}
            </li>
          ))}
        </ul>
      </li>
    )
  }

  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      className={className}
    >
      <div className="flex flex-col gap-10">
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {hasYearly && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <SegmentedControl
              aria-label={labels.billing}
              value={[yearly ? "yearly" : "monthly"]}
              onValueChange={(value) => {
                const next = value[0] === "yearly"
                setYearly(next)
                onBillingChange?.(next)
              }}
              segments={[
                { value: "monthly", label: labels.monthly },
                { value: "yearly", label: labels.yearly },
              ]}
            />
            {yearlyNote && (
              <span className="rounded-full bg-[color-mix(in_oklab,var(--chart-2)_15%,transparent)] px-2.5 py-0.5 text-xs font-medium text-[var(--chart-2)]">
                {yearlyNote}
              </span>
            )}
          </div>
        )}
        <ul
          className={cn(
            "grid gap-6",
            variant === "simple"
              ? "mx-auto w-full max-w-3xl"
              : COLS[shown.length]
          )}
        >
          {shown.map(card)}
        </ul>

        {variant === "comparison" && rows.length > 0 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-center text-xl font-semibold">
              {labels.compare}
            </h3>
            <div className="overflow-x-auto rounded-2xl border">
              <table className="w-full min-w-[28rem] text-sm sm:min-w-[36rem]">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th
                      scope="col"
                      className="sticky left-0 z-10 bg-[color-mix(in_oklab,var(--muted)_40%,var(--background))] p-3 text-left font-medium sm:p-4"
                    >
                      {labels.feature}
                    </th>
                    {shown.map((tier) => (
                      <th
                        key={tier.id}
                        scope="col"
                        className="p-3 text-center font-semibold sm:p-4"
                      >
                        {tier.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <React.Fragment key={row.feature}>
                      {row.group && row.group !== rows[index - 1]?.group && (
                        <tr className="border-b bg-muted/20">
                          <th
                            scope="colgroup"
                            colSpan={shown.length + 1}
                            className="px-4 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                          >
                            {row.group}
                          </th>
                        </tr>
                      )}
                      <tr className="border-b last:border-0">
                        <th
                          scope="row"
                          className="sticky left-0 z-10 max-w-40 bg-background p-3 text-left font-normal sm:max-w-none sm:p-4"
                        >
                          {row.feature}
                        </th>
                        {shown.map((tier, i) => (
                          <td key={tier.id} className="p-3 text-center sm:p-4">
                            <Value value={row.values[i]} labels={labels} />
                          </td>
                        ))}
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {variant === "enterprise" && enterprise && (
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-muted/40 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold">{enterprise.title}</h3>
              {enterprise.description && (
                <p className="text-sm text-muted-foreground">
                  {enterprise.description}
                </p>
              )}
            </div>
            <SectionActions
              actions={[{ kind: "secondary", ...enterprise.action }]}
              linkAs={LinkAs}
              size="default"
            />
          </div>
        )}
      </div>
    </SectionShell>
  )
}
