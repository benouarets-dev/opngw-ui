"use client"

import { CheckIcon, MinusIcon } from "lucide-react"
import * as React from "react"

import {
  IconTile,
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { cn } from "@/lib/utils"

/** The layout of the features section. */
export type SectionFeaturesVariant =
  "grid" | "cards" | "alternating" | "bento" | "tabs" | "comparison"

/** One feature. */
export interface SectionFeature {
  /** A name of `SECTION_ICONS` (`zap`, `shield`, …). */
  icon?: string
  title: string
  description?: string
  image?: SectionImage
  /** Short points under the description (`alternating`, `tabs`). */
  bullets?: string[]
}

/** A column of the comparison table. */
export interface SectionComparisonColumn {
  name: string
  highlight?: boolean
}

/** A row of the comparison table: `true`/`false` draw a check or a dash, strings are shown. */
export interface SectionComparisonRow {
  feature: string
  values: (boolean | string)[]
}

/** The UI texts of the features section. */
export interface SectionFeaturesLabels {
  feature: string
  included: string
  notIncluded: string
}

export const SECTION_FEATURES_LABELS: SectionFeaturesLabels = {
  feature: "Feature",
  included: "Included",
  notIncluded: "Not included",
}

/** The props of the features section. */
export interface SectionFeaturesProps extends SectionBaseProps {
  variant?: SectionFeaturesVariant
  eyebrow?: string
  title?: string
  description?: string
  items?: SectionFeature[]
  /** Columns of `comparison` (e.g. us and two alternatives). */
  columns?: SectionComparisonColumn[]
  /** Rows of `comparison`. */
  rows?: SectionComparisonRow[]
  actions?: SectionAction[]
  /** Grid columns of `grid` and `cards` on large screens. */
  columns3?: boolean
  labels?: Partial<SectionFeaturesLabels>
}

function Bullets({ bullets }: { bullets?: string[] }) {
  if (!bullets?.length) return null
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {bullets.map((bullet) => (
        <li key={bullet} className="flex gap-2">
          <CheckIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-[var(--chart-2)]"
          />
          {bullet}
        </li>
      ))}
    </ul>
  )
}

/**
 * Features: an icon grid, cards, alternating image rows, a bento grid, tabs with a picture per
 * feature, or a comparison table against alternatives.
 */
export function SectionFeatures({
  id,
  variant = "grid",
  eyebrow,
  title,
  description,
  items = [],
  columns = [],
  rows = [],
  actions,
  columns3 = true,
  linkAs,
  labels: custom,
  className,
}: SectionFeaturesProps) {
  const labels = { ...SECTION_FEATURES_LABELS, ...custom }
  const headingId = useSectionId("features", id)
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      tone={variant === "bento" ? "muted" : "default"}
      className={className}
    >
      <div className="flex flex-col gap-14">
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        {(variant === "grid" || variant === "cards") && (
          <ul
            className={cn(
              "grid gap-x-8 gap-y-10 sm:grid-cols-2",
              columns3 && "lg:grid-cols-3",
              variant === "cards" && "gap-4 gap-y-4"
            )}
          >
            {items.map((item, index) => (
              <li
                key={item.title}
                className={cn(
                  "flex flex-col gap-3",
                  variant === "cards" &&
                    "rounded-2xl border bg-card p-6 shadow-xs transition hover:shadow-md"
                )}
              >
                <IconTile name={item.icon} color={(index % 5) + 1} />
                <h3 className="font-semibold">{item.title}</h3>
                {item.description && (
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        {variant === "alternating" && (
          <div className="flex flex-col gap-16 sm:gap-24">
            {items.map((item, index) => (
              <div
                key={item.title}
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
              >
                <div
                  className={cn(
                    "flex flex-col gap-4",
                    index % 2 === 1 && "lg:order-2"
                  )}
                >
                  <IconTile name={item.icon} color={(index % 5) + 1} />
                  <h3 className="text-2xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-muted-foreground">{item.description}</p>
                  )}
                  <Bullets bullets={item.bullets} />
                </div>
                <SectionMedia image={item.image} ratio="4/3" />
              </div>
            ))}
          </div>
        )}

        {variant === "bento" && (
          <ul className="grid auto-rows-[minmax(12rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => {
              const big = index === 0 || index === 3
              return (
                <li
                  key={item.title}
                  className={cn(
                    "relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border bg-card p-6",
                    big && "lg:col-span-2",
                    index === 0 && "sm:row-span-2 lg:row-span-1"
                  )}
                >
                  <div className="flex flex-col gap-2">
                    <IconTile name={item.icon} color={(index % 5) + 1} />
                    <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                    {item.description && (
                      <p className="max-w-md text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                  {item.image && (
                    <SectionMedia
                      image={item.image}
                      ratio={big ? "21/9" : "16/9"}
                      className="rounded-lg"
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {variant === "tabs" && items.length > 0 && (
          <UnderlineTabs defaultValue="0" className="gap-8">
            <UnderlineTabsList className="mx-auto sm:w-fit">
              {items.map((item, index) => (
                <UnderlineTabsTrigger key={item.title} value={String(index)}>
                  {item.title}
                </UnderlineTabsTrigger>
              ))}
            </UnderlineTabsList>
            {items.map((item, index) => (
              <UnderlineTabsContent
                key={item.title}
                value={String(index)}
                className="grid items-center gap-8 lg:grid-cols-[2fr_3fr]"
              >
                <div className="flex flex-col gap-4">
                  <IconTile name={item.icon} color={(index % 5) + 1} />
                  <h3 className="text-2xl font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-muted-foreground">{item.description}</p>
                  )}
                  <Bullets bullets={item.bullets} />
                </div>
                <SectionMedia image={item.image} ratio="16/9" />
              </UnderlineTabsContent>
            ))}
          </UnderlineTabs>
        )}

        {variant === "comparison" && (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th scope="col" className="p-4 text-left font-medium">
                    {labels.feature}
                  </th>
                  {columns.map((column) => (
                    <th
                      key={column.name}
                      scope="col"
                      className={cn(
                        "p-4 text-center font-semibold",
                        column.highlight && "text-[var(--chart-1)]"
                      )}
                    >
                      {column.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.feature} className="border-b last:border-0">
                    <th scope="row" className="p-4 text-left font-normal">
                      {row.feature}
                    </th>
                    {columns.map((column, index) => {
                      const value = row.values[index]
                      return (
                        <td
                          key={column.name}
                          className={cn(
                            "p-4 text-center",
                            column.highlight &&
                              "bg-[color-mix(in_oklab,var(--chart-1)_6%,transparent)]"
                          )}
                        >
                          {value === true ? (
                            <CheckIcon
                              role="img"
                              aria-label={labels.included}
                              className="mx-auto size-4 text-[var(--chart-2)]"
                            />
                          ) : value === false || value === undefined ? (
                            <MinusIcon
                              role="img"
                              aria-label={labels.notIncluded}
                              className="mx-auto size-4 text-muted-foreground"
                            />
                          ) : (
                            value
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <SectionActions actions={actions} linkAs={linkAs} />
      </div>
    </SectionShell>
  )
}
