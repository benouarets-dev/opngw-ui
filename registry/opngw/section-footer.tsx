"use client"

import * as React from "react"

import {
  type SectionBaseProps,
  type SectionImage,
  type SectionLinkItem,
  SectionLink,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The layout of the footer. */
export type SectionFooterVariant =
  "columns" | "simple" | "newsletter" | "centered" | "brand"

/** A column of footer links. */
export interface SectionFooterColumn {
  title: string
  links: SectionLinkItem[]
}

/** The UI texts of the footer. */
export interface SectionFooterLabels {
  footer: string
  social: string
  legal: string
  email: string
  emailPlaceholder: string
  subscribe: string
  subscribed: string
}

export const SECTION_FOOTER_LABELS: SectionFooterLabels = {
  footer: "Footer",
  social: "Social media",
  legal: "Legal",
  email: "Email address",
  emailPlaceholder: "you@company.com",
  subscribe: "Subscribe",
  subscribed: "Thanks for subscribing.",
}

/** The props of the footer. */
export interface SectionFooterProps extends SectionBaseProps {
  variant?: SectionFooterVariant
  /** With a `logo` only the logo shows; `wordmark: true` shows the logo and the name. */
  brand: {
    name: string
    logo?: SectionImage
    wordmark?: boolean
    description?: string
  }
  /** Link columns (`columns`, `newsletter`, `brand`). */
  columns?: SectionFooterColumn[]
  /** A single row of links (`simple`, `centered`). */
  links?: SectionLinkItem[]
  social?: SectionLinkItem[]
  legal?: SectionLinkItem[]
  copyright?: string
  /** Title and text above the newsletter form (`newsletter`). */
  newsletter?: { title: string; description?: string }
  onSubscribe?: (email: string) => void
  labels?: Partial<SectionFooterLabels>
  /**
   * Custom content in a full-width row above the bottom bar, e.g. a newsletter form of your own,
   * an install command or badges.
   */
  children?: React.ReactNode
  /** Custom controls in the bottom bar beside the legal and social links, e.g. a theme toggle. */
  extra?: React.ReactNode
}

/**
 * The page footer: link columns with the brand, a single row of links, columns with a newsletter
 * form, a centred footer, or a footer with an oversized brand name.
 */
export function SectionFooter({
  id,
  variant = "columns",
  brand,
  columns = [],
  links = [],
  social = [],
  legal = [],
  copyright,
  newsletter,
  onSubscribe,
  linkAs,
  labels: custom,
  className,
  children,
  extra,
}: SectionFooterProps) {
  const labels = { ...SECTION_FOOTER_LABELS, ...custom }
  const [sent, setSent] = React.useState(false)
  const inputId = React.useId()
  const linkClass =
    "text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
  const brandMark = (
    <span className="flex items-center gap-2 font-semibold">
      {brand.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logo.src}
          alt={brand.wordmark ? "" : brand.logo.alt || brand.name}
          className="h-7 w-auto dark:invert"
        />
      )}
      {(!brand.logo || brand.wordmark) && brand.name}
    </span>
  )
  const linkRow = (
    items: SectionLinkItem[],
    label: string,
    center?: boolean
  ) =>
    items.length ? (
      <nav aria-label={label}>
        <ul
          className={cn(
            "flex flex-wrap gap-x-6 gap-y-2",
            center && "justify-center"
          )}
        >
          {items.map((link) => (
            <li key={link.href + link.label}>
              <SectionLink
                href={link.href}
                linkAs={linkAs}
                className={linkClass}
              >
                {link.label}
              </SectionLink>
            </li>
          ))}
        </ul>
      </nav>
    ) : null
  const bottom = (
    <div className="flex flex-col-reverse items-start justify-between gap-4 border-t pt-8 sm:flex-row sm:items-center">
      {copyright && (
        <p className="text-sm text-muted-foreground">{copyright}</p>
      )}
      <div className="flex flex-wrap items-center gap-6">
        {linkRow(legal, labels.legal)}
        {linkRow(social, labels.social)}
        {extra != null && (
          <div className="flex items-center gap-2">{extra}</div>
        )}
      </div>
    </div>
  )
  const columnGrid = (
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
      {columns.map((column) => (
        <nav
          key={column.title}
          aria-label={column.title}
          className="flex flex-col gap-3"
        >
          <h2 className="text-sm font-semibold">{column.title}</h2>
          <ul className="flex flex-col gap-2">
            {column.links.map((link) => (
              <li key={link.href + link.label}>
                <SectionLink
                  href={link.href}
                  linkAs={linkAs}
                  className={linkClass}
                >
                  {link.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  )
  return (
    <footer
      id={id}
      aria-label={labels.footer}
      className={cn("w-full border-t bg-background text-foreground", className)}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
        {variant === "simple" && (
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            {brandMark}
            {linkRow(links, labels.footer)}
          </div>
        )}
        {variant === "centered" && (
          <div className="flex flex-col items-center gap-6 text-center">
            {brandMark}
            {brand.description && (
              <p className="max-w-md text-sm text-muted-foreground">
                {brand.description}
              </p>
            )}
            {linkRow(links, labels.footer, true)}
            {linkRow(social, labels.social, true)}
          </div>
        )}
        {(variant === "columns" || variant === "brand") && (
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div className="flex max-w-xs flex-col gap-4">
              {brandMark}
              {brand.description && (
                <p className="text-sm text-muted-foreground">
                  {brand.description}
                </p>
              )}
            </div>
            {columnGrid}
          </div>
        )}
        {variant === "newsletter" && (
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <div className="flex flex-col gap-4">
              {brandMark}
              {newsletter && (
                <>
                  <h2 className="text-lg font-semibold">{newsletter.title}</h2>
                  {newsletter.description && (
                    <p className="text-sm text-muted-foreground">
                      {newsletter.description}
                    </p>
                  )}
                </>
              )}
              {sent ? (
                <p role="status" className="text-sm font-medium">
                  {labels.subscribed}
                </p>
              ) : (
                <form
                  className="flex flex-col gap-2 sm:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault()
                    onSubscribe?.(
                      String(
                        new FormData(event.currentTarget).get("email") ?? ""
                      )
                    )
                    setSent(true)
                  }}
                >
                  <label htmlFor={inputId} className="sr-only">
                    {labels.email}
                  </label>
                  <Input
                    id={inputId}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={labels.emailPlaceholder}
                    className="flex-1"
                  />
                  <Button type="submit">{labels.subscribe}</Button>
                </form>
              )}
            </div>
            {columnGrid}
          </div>
        )}
        {children != null && (
          <div
            className={cn(
              "flex min-w-0 flex-col gap-4",
              variant === "centered" && "items-center text-center"
            )}
          >
            {children}
          </div>
        )}
        {variant !== "centered" && bottom}
        {variant === "centered" && (copyright || extra != null) && (
          <div className="flex flex-col items-center gap-4">
            {copyright && (
              <p className="text-center text-sm text-muted-foreground">
                {copyright}
              </p>
            )}
            {extra != null && (
              <div className="flex items-center gap-2">{extra}</div>
            )}
          </div>
        )}
        {variant === "brand" && (
          <p
            aria-hidden
            className="-mb-6 overflow-hidden text-center text-[clamp(3rem,16vw,12rem)] leading-none font-bold tracking-tighter text-transparent select-none [-webkit-text-stroke:1px_var(--border)] sm:-mb-10"
          >
            {brand.name}
          </p>
        )}
      </div>
    </footer>
  )
}
