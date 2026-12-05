import { ListFilterIcon, RefreshCwIcon, SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/**
 * A log page as an explorer (Supabase Logs style): the filter panel on the left, the toolbar,
 * the histogram and the table on the right. It is as high as the screen below a 3.5rem top bar,
 * so only the panel and the table scroll; inside a padded layout, cancel the padding with
 * `className` (e.g. `-mx-4 -my-8`). On phones the panel moves into a bottom sheet behind a
 * "Filters" button at the start of the toolbar (`activeFilters` adds the count to it).
 */
export function LogExplorer({
  panel,
  toolbar,
  histogram,
  children,
  footer,
  filtersLabel = "Filters",
  activeFilters = 0,
  className,
}: {
  /** The filter panel: time range, facets, text filters. */
  panel: React.ReactNode
  /** Search on the left, icon buttons on the right (`LogSearch`, `ToolbarLink`). */
  toolbar: React.ReactNode
  histogram?: React.ReactNode
  /** The table (`LogTable`). */
  children: React.ReactNode
  footer?: React.ReactNode
  /** Accessible name of the filter panel and the text of its button on phones. */
  filtersLabel?: string
  /** How many filters are set; shown on the phone button as "Filters (n)". */
  activeFilters?: number
  className?: string
}) {
  return (
    <div
      data-slot="log-explorer"
      className={cn(
        "flex h-[calc(100svh-3.5rem)] min-h-0 flex-col md:flex-row",
        className
      )}
    >
      <aside
        aria-label={filtersLabel}
        className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r md:flex"
      >
        {panel}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center gap-1 border-b pr-2 pl-3">
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="mr-1 shrink-0 md:hidden"
                />
              }
            >
              <ListFilterIcon data-icon="inline-start" />
              {filtersLabel}
              {activeFilters > 0 && (
                <span className="text-muted-foreground tabular-nums">
                  ({activeFilters})
                </span>
              )}
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="max-h-[85svh] gap-0 rounded-t-xl p-0"
            >
              <SheetHeader className="border-b">
                <SheetTitle>{filtersLabel}</SheetTitle>
              </SheetHeader>
              <div
                aria-label={filtersLabel}
                role="region"
                className="flex min-h-0 flex-1 flex-col overflow-y-auto"
              >
                {panel}
              </div>
            </SheetContent>
          </Sheet>
          {toolbar}
        </div>
        {histogram && (
          <div className="h-28 shrink-0 border-b px-4 pt-3 pb-1">
            {histogram}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
        {footer && (
          <div className="flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-1.5 font-mono text-xs text-muted-foreground">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * The search of the toolbar: a plain GET form on one parameter; hidden fields keep the others.
 */
export function LogSearch({
  name,
  value,
  placeholder = "Search…",
  keep = new URLSearchParams(),
}: {
  name: string
  value?: string
  placeholder?: string
  /** The other query parameters, kept as hidden fields. */
  keep?: URLSearchParams
}) {
  return (
    <form
      action=""
      role="search"
      key={value ?? ""}
      className="flex min-w-0 flex-1 items-center gap-2"
    >
      {[...keep.entries()]
        .filter(([k]) => k !== name)
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
      <SearchIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground"
      />
      <Input
        type="search"
        name={name}
        defaultValue={value ?? ""}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-8 border-0 bg-transparent px-0 font-mono text-xs shadow-none focus-visible:ring-0 dark:bg-transparent"
      />
    </form>
  )
}

/** An icon button of the toolbar that links somewhere, with its label as tooltip. */
export function ToolbarLink({
  href,
  label,
  linkAs: LinkAs = "a",
  children,
}: {
  href: string
  label: string
  /** A framework link (e.g. Next.js `Link` with `prefetch={false}`); defaults to `<a>`. */
  linkAs?: React.ElementType
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            nativeButton={false}
            aria-label={label}
            render={<LinkAs href={href} />}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** Reloads the same view (the URL is the whole state). */
export function RefreshLink({
  href,
  label = "Refresh",
  linkAs,
}: {
  href: string
  label?: string
  linkAs?: React.ElementType
}) {
  return (
    <ToolbarLink href={href} label={label} linkAs={linkAs}>
      <RefreshCwIcon />
    </ToolbarLink>
  )
}
