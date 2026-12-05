import { BookOpenIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A figure in the stats row of a page header. */
export interface PageHeaderStat {
  label: React.ReactNode
  value: React.ReactNode
  /** A line under the value, e.g. a trend or "of 50". */
  hint?: React.ReactNode
}

/**
 * The head of every page: title with an optional status badge and docs link, the description
 * below, a line of facts, and actions on the right (one primary button at most, the others outline).
 * Optional slots: `breadcrumbs` above the title (e.g. `Breadcrumbs`), `stats` (a row of figures
 * under the description), `tabs` at the bottom (e.g. `LinkTabs`). `variant="compact"` is a single
 * dense row for sub-pages and panels; `sticky` pins the header to the top of the scroll area with a
 * blurred background and a hairline.
 */
export function PageHeader({
  title,
  description,
  badge,
  docs,
  docsLabel = "Docs",
  meta,
  breadcrumbs,
  stats,
  tabs,
  icon,
  variant = "default",
  sticky = false,
  className,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  /** E.g. a StatusBadge next to the title. */
  badge?: React.ReactNode
  /** URL of the guide for this page; opens in a new tab. */
  docs?: string
  docsLabel?: string
  /** A line of facts under the description (environment, created, id). */
  meta?: React.ReactNode
  /** Above the title, e.g. a `Breadcrumbs`. */
  breadcrumbs?: React.ReactNode
  /** A row of figures under the description. */
  stats?: PageHeaderStat[]
  /** At the bottom, e.g. `LinkTabs`; spans the full width. */
  tabs?: React.ReactNode
  /** A logo or icon tile left of the title. */
  icon?: React.ReactNode
  variant?: "default" | "compact"
  /** Stick to the top of the scroll container. */
  sticky?: boolean
  className?: string
  /** Actions on the right. */
  children?: React.ReactNode
}) {
  const compact = variant === "compact"
  return (
    <div
      data-slot="page-header"
      data-variant={variant}
      className={cn(
        "flex flex-col",
        compact ? "gap-2" : "gap-4",
        sticky &&
          "sticky top-0 z-20 -mx-4 border-b bg-background/85 px-4 pt-3 backdrop-blur supports-[backdrop-filter]:bg-background/70",
        sticky && !tabs && "pb-3",
        className
      )}
    >
      {breadcrumbs}
      <div
        className={cn(
          "flex flex-col gap-4 md:flex-row md:justify-between",
          compact ? "md:items-center" : "md:items-start"
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {icon && <div className="shrink-0">{icon}</div>}
          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col",
              compact ? "gap-0.5" : "gap-1.5"
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className={cn(
                  "font-semibold tracking-tight text-balance",
                  compact ? "text-xl" : "text-3xl"
                )}
              >
                {title}
              </h1>
              {badge}
              {docs && (
                <Button
                  variant="ghost"
                  size="xs"
                  nativeButton={false}
                  render={<a href={docs} target="_blank" rel="noreferrer" />}
                  className="text-muted-foreground"
                >
                  <BookOpenIcon />
                  {docsLabel}
                </Button>
              )}
            </div>
            {description && (
              <p className="max-w-3xl text-sm text-pretty text-muted-foreground">
                {description}
              </p>
            )}
            {meta && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {meta}
              </div>
            )}
          </div>
        </div>
        {children && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {children}
          </div>
        )}
      </div>
      {stats && stats.length > 0 && (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col gap-0.5 bg-card px-4 py-3">
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="text-xl font-semibold tracking-tight tabular-nums">
                {s.value}
              </dd>
              {s.hint && (
                <dd className="text-xs text-muted-foreground">{s.hint}</dd>
              )}
            </div>
          ))}
        </dl>
      )}
      {tabs}
    </div>
  )
}
