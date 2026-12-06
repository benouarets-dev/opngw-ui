"use client"

import * as React from "react"

import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The layout of the call-to-action section. */
export type SectionCtaVariant =
  "banner" | "split" | "newsletter" | "card" | "simple"

/** The UI texts of the call to action. */
export interface SectionCtaLabels {
  email: string
  emailPlaceholder: string
  subscribe: string
  subscribed: string
}

export const SECTION_CTA_LABELS: SectionCtaLabels = {
  email: "Email address",
  emailPlaceholder: "you@company.com",
  subscribe: "Subscribe",
  subscribed: "Thanks for subscribing.",
}

/** The props of the call-to-action section. */
export interface SectionCtaProps extends SectionBaseProps {
  variant?: SectionCtaVariant
  eyebrow?: string
  title: string
  description?: string
  actions?: SectionAction[]
  /** The image of `split`. */
  image?: SectionImage
  /** A note under the newsletter form. */
  note?: string
  /** Called with the email of `newsletter`. */
  onSubscribe?: (email: string) => void
  labels?: Partial<SectionCtaLabels>
  /**
   * `card` only, opt-in: a gradient of the series colours `--chart-1` → `--chart-4` (darkened so
   * white text keeps AA contrast) instead of the default monochrome inverted surface.
   */
  gradient?: boolean
}

/**
 * A call to action: a full-width banner on the foreground colour, a split card with an image, a
 * newsletter sign-up, an inset card (monochrome; a gradient on request), or a quiet centred block.
 */
export function SectionCta({
  id,
  variant = "banner",
  eyebrow,
  title,
  description,
  actions,
  image,
  note,
  onSubscribe,
  linkAs,
  labels: custom,
  className,
  gradient = false,
}: SectionCtaProps) {
  const labels = { ...SECTION_CTA_LABELS, ...custom }
  const headingId = useSectionId("cta", id)
  const [sent, setSent] = React.useState(false)

  if (variant === "banner")
    return (
      <SectionShell
        id={id}
        tone="inverted"
        labelledBy={headingId}
        className={className}
      >
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
            align="start"
          />
          <SectionActions
            actions={actions}
            linkAs={linkAs}
            align="start"
            inverted
          />
        </div>
      </SectionShell>
    )

  if (variant === "newsletter")
    return (
      <SectionShell
        id={id}
        tone="muted"
        labelledBy={headingId}
        className={className}
      >
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
            align="start"
          />
          <div className="flex flex-col gap-3">
            {sent ? (
              <p role="status" className="font-medium">
                {labels.subscribed}
              </p>
            ) : (
              <form
                className="flex flex-col gap-2 sm:flex-row"
                onSubmit={(event) => {
                  event.preventDefault()
                  onSubscribe?.(
                    String(new FormData(event.currentTarget).get("email") ?? "")
                  )
                  setSent(true)
                }}
              >
                <label htmlFor={`${headingId}-email`} className="sr-only">
                  {labels.email}
                </label>
                <Input
                  id={`${headingId}-email`}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={labels.emailPlaceholder}
                  className="h-10 flex-1 bg-background"
                />
                <Button type="submit" size="lg">
                  {labels.subscribe}
                </Button>
              </form>
            )}
            {note && <p className="text-xs text-muted-foreground">{note}</p>}
          </div>
        </div>
      </SectionShell>
    )

  if (variant === "split")
    return (
      <SectionShell id={id} labelledBy={headingId} className={className}>
        <div className="grid overflow-hidden rounded-3xl border bg-card lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-8 p-8 sm:p-12">
            <SectionHeading
              id={headingId}
              eyebrow={eyebrow}
              title={title}
              description={description}
              align="start"
            />
            <SectionActions actions={actions} linkAs={linkAs} align="start" />
          </div>
          <SectionMedia
            image={image}
            ratio="4/3"
            className="h-full rounded-none border-0 lg:aspect-auto"
          />
        </div>
      </SectionShell>
    )

  const card = variant === "card"
  return (
    <SectionShell id={id} labelledBy={headingId} className={className}>
      <div
        className={cn(
          "flex flex-col items-center gap-8 text-center",
          card &&
            "relative isolate overflow-hidden rounded-3xl px-6 py-16 sm:px-16",
          // The gradient is always dark, so it takes the dark token set (`dark`): text, buttons and
          // outlines read as on any dark surface, in light and dark mode alike.
          card &&
            (gradient
              ? "dark text-foreground"
              : "bg-foreground text-background")
        )}
      >
        {card && gradient && (
          <div
            aria-hidden
            // Both stops are mixed half and half with black: whatever lightness the theme gives the
            // series colours, white text keeps at least 4.5:1 (WCAG AA) in light and dark mode.
            className="absolute inset-0 -z-10 bg-[linear-gradient(135deg,color-mix(in_oklab,var(--chart-1)_50%,black),color-mix(in_oklab,var(--chart-4)_50%,black))]"
          />
        )}
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
          className={card && gradient ? "[&_p]:opacity-100" : undefined}
        />
        <SectionActions
          actions={actions}
          linkAs={linkAs}
          inverted={card && !gradient}
        />
      </div>
    </SectionShell>
  )
}
