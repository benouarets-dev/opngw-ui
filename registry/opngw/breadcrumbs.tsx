"use client"

import { MoreHorizontalIcon } from "lucide-react"
import * as React from "react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** One step of the breadcrumbs; the last one is the current page. */
export interface Crumb {
  label: string
  href?: string
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
}

export interface BreadcrumbsLabels {
  label: string
  more: string
}

export const BREADCRUMBS_LABELS: BreadcrumbsLabels = {
  label: "Breadcrumb",
  more: "Show the pages in between",
}

/**
 * The path to the current page. Past `maxItems`, or when the trail does not fit its width, the
 * middle collapses into a menu; the first and the last steps stay. Links render as `<a>` unless
 * a framework link comes in as `linkAs`.
 */
export function Breadcrumbs({
  items,
  maxItems = 4,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  items: Crumb[]
  /** Steps shown before the middle collapses; the menu counts as one. */
  maxItems?: number
  linkAs?: React.ElementType
  labels?: Partial<BreadcrumbsLabels>
  className?: string
}) {
  const labels = { ...BREADCRUMBS_LABELS, ...custom }
  const [overflow, setOverflow] = React.useState(false)
  const fullWidth = React.useRef(0)

  // Collapses while the full trail is wider than the nav; measured on every resize.
  const measure = React.useCallback((nav: HTMLElement | null) => {
    if (!nav) return
    const list = nav.querySelector<HTMLElement>("[data-slot=breadcrumb-list]")
    if (!list) return
    const check = () => {
      if (nav.dataset.collapsed !== "true") {
        fullWidth.current = list.scrollWidth
      }
      setOverflow(fullWidth.current > nav.clientWidth + 1)
    }
    const observer = new ResizeObserver(check)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])

  const byCount = items.length > maxItems
  const collapsed = (byCount || overflow) && items.length > 2
  const tail = overflow ? 1 : Math.max(1, maxItems - 2)
  const visible = collapsed
    ? [items[0], ...items.slice(Math.max(1, items.length - tail))]
    : items
  const hidden = collapsed
    ? items.slice(1, items.length - (visible.length - 1))
    : []

  const crumb = (item: Crumb, last: boolean) => {
    const Icon = item.icon
    const content = (
      <>
        {Icon && <Icon aria-hidden className="size-3.5" />}
        <span className="truncate">{item.label}</span>
      </>
    )
    return last || !item.href ? (
      <BreadcrumbPage
        className={cn(
          "inline-flex min-w-0 items-center gap-1.5",
          last ? "font-medium" : "text-muted-foreground"
        )}
        aria-current={last ? "page" : undefined}
      >
        {content}
      </BreadcrumbPage>
    ) : (
      <BreadcrumbLink
        render={<LinkAs href={item.href} />}
        className="inline-flex min-w-0 items-center gap-1.5 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {content}
      </BreadcrumbLink>
    )
  }

  return (
    <Breadcrumb
      ref={measure}
      aria-label={labels.label}
      data-collapsed={collapsed}
      className={cn("min-w-0 overflow-hidden", className)}
    >
      <BreadcrumbList className="flex-nowrap">
        {visible.map((item, i) => {
          const last = i === visible.length - 1
          return (
            <React.Fragment key={`${item.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem
                className={cn(
                  last ? "max-w-64" : "max-w-48",
                  collapsed ? "min-w-0" : "shrink-0"
                )}
              >
                {crumb(item, last)}
              </BreadcrumbItem>
              {i === 0 && hidden.length > 0 && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={labels.more}
                        className="flex size-6 items-center justify-center rounded-md outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {hidden.map((h, j) => {
                          const Icon = h.icon
                          return (
                            <DropdownMenuItem
                              key={`${h.label}-${j}`}
                              disabled={!h.href}
                              render={
                                h.href ? <LinkAs href={h.href} /> : undefined
                              }
                            >
                              {Icon && <Icon aria-hidden />}
                              {h.label}
                            </DropdownMenuItem>
                          )
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbItem>
                </>
              )}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
