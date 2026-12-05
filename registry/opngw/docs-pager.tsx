import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** A neighbouring page of the pager. */
export interface DocsPagerLink {
  title: React.ReactNode
  href: string
}

/** The texts of the docs pager. */
export interface DocsPagerLabels {
  label: string
  previous: string
  next: string
}

export const DOCS_PAGER_LABELS: DocsPagerLabels = {
  label: "Previous and next page",
  previous: "Previous",
  next: "Next",
}

function PagerCard({
  link,
  direction,
  label,
  linkAs: LinkAs,
}: {
  link: DocsPagerLink
  direction: "prev" | "next"
  label: string
  linkAs: React.ElementType
}) {
  const next = direction === "next"
  const Icon = next ? ArrowRightIcon : ArrowLeftIcon
  return (
    <LinkAs
      href={link.href}
      rel={direction}
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1 rounded-xl border px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-[50%]",
        next ? "items-end text-right" : "items-start"
      )}
    >
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        {!next && <Icon className="size-3.5" aria-hidden />}
        {label}
        {next && <Icon className="size-3.5" aria-hidden />}
      </span>
      <span className="max-w-full truncate font-medium">{link.title}</span>
    </LinkAs>
  )
}

/**
 * "Previous" and "Next" at the end of a docs article, as two cards with the neighbouring pages'
 * titles (usually in sidebar order). Renders nothing when there is neither.
 */
export function DocsPager({
  previous,
  next,
  labels: custom,
  linkAs = "a",
  className,
}: {
  previous?: DocsPagerLink
  next?: DocsPagerLink
  labels?: Partial<DocsPagerLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...DOCS_PAGER_LABELS, ...custom }
  if (!previous && !next) return null
  return (
    <nav
      aria-label={labels.label}
      data-slot="docs-pager"
      className={cn("flex gap-4 border-t pt-6", className)}
    >
      {previous ? (
        <PagerCard
          link={previous}
          direction="prev"
          label={labels.previous}
          linkAs={linkAs}
        />
      ) : (
        <span className="flex-1" />
      )}
      {next ? (
        <PagerCard
          link={next}
          direction="next"
          label={labels.next}
          linkAs={linkAs}
        />
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  )
}
