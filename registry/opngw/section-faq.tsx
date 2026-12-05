"use client"

import { ChevronDownIcon } from "lucide-react"
import * as React from "react"

import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  SectionHeading,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the FAQ section. */
export type SectionFaqVariant = "accordion" | "two-column" | "split" | "cards"

/** One question with its answer. */
export interface SectionFaqItem {
  question: string
  answer: string
}

/** The props of the FAQ section. */
export interface SectionFaqProps extends SectionBaseProps {
  variant?: SectionFaqVariant
  eyebrow?: string
  title?: string
  description?: string
  items: SectionFaqItem[]
  /** Only one answer open at a time (`accordion`, `split`). */
  exclusive?: boolean
  /** A link under the questions, e.g. to support. */
  actions?: SectionAction[]
}

/**
 * Frequently asked questions: a centred accordion, all answers in two columns, an accordion beside
 * the heading, or cards. The accordion uses native `<details>`, so it works without script and with
 * the browser's find-in-page.
 */
export function SectionFaq({
  id,
  variant = "accordion",
  eyebrow,
  title,
  description,
  items,
  exclusive = false,
  actions,
  linkAs,
  className,
}: SectionFaqProps) {
  const headingId = useSectionId("faq", id)
  const group = React.useId()
  const accordion = (
    <div className="divide-y rounded-2xl border">
      {items.map((item) => (
        <details
          key={item.question}
          name={exclusive ? group : undefined}
          className="group px-5 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium outline-none focus-visible:underline">
            {item.question}
            <ChevronDownIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition group-open:rotate-180"
            />
          </summary>
          <p className="pb-5 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  )
  const split = variant === "split"
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      width={variant === "accordion" ? "narrow" : "default"}
      className={className}
    >
      <div
        className={cn(
          "flex flex-col gap-12",
          split && "lg:grid lg:grid-cols-[2fr_3fr] lg:gap-16"
        )}
      >
        <div className="flex flex-col gap-6">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
            align={split ? "start" : "center"}
          />
          {split && (
            <SectionActions
              actions={actions}
              linkAs={linkAs}
              align="start"
              size="default"
            />
          )}
        </div>
        {(variant === "accordion" || split) && accordion}
        {variant === "two-column" && (
          <dl className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {items.map((item) => (
              <div key={item.question} className="flex flex-col gap-2">
                <dt className="font-semibold">{item.question}</dt>
                <dd className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {variant === "cards" && (
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.question}
                className="flex flex-col gap-2 rounded-2xl border bg-card p-6 shadow-xs"
              >
                <dt className="font-semibold">{item.question}</dt>
                <dd className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {!split && (
          <SectionActions actions={actions} linkAs={linkAs} size="default" />
        )}
      </div>
    </SectionShell>
  )
}
