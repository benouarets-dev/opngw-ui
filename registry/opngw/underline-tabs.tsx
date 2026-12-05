"use client"

import * as React from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/**
 * Underline tabs: a hairline across the full width, muted labels, the current tab in the
 * foreground with a 2px primary underline and an optional count pill. Built on the tabs
 * primitive, so arrow keys, Home/End, roving focus and the tab/panel ARIA wiring stay intact.
 * On narrow screens the list scrolls sideways (scrollbar hidden) instead of wrapping.
 */
export function UnderlineTabs({
  className,
  ...props
}: React.ComponentProps<typeof Tabs>) {
  return (
    <Tabs
      data-slot="underline-tabs"
      className={cn("min-w-0 gap-3", className)}
      {...props}
    />
  )
}

/** The row of tabs; give it an `aria-label` when no heading names it. */
export function UnderlineTabsList({
  className,
  ...props
}: Omit<React.ComponentProps<typeof TabsList>, "variant">) {
  return (
    <TabsList
      data-slot="underline-tabs-list"
      // No variant: the underline look below replaces both built-in ones.
      variant={null}
      className={cn(
        // The hairline is an inset shadow, so the active underline paints over it inside the
        // scroll container instead of being clipped like a border would be. `relative` makes the
        // list the tabs' offset parent, which the primitive needs to scroll the active tab into view.
        "relative flex w-full min-w-0 justify-start gap-1 overflow-x-auto overflow-y-hidden rounded-none p-0 text-muted-foreground shadow-[inset_0_-1px_0_var(--color-border)] group-data-horizontal/tabs:h-auto",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
      {...props}
    />
  )
}

/** One tab: a label (icons allowed) and an optional `count` shown as a pill. */
export function UnderlineTabsTrigger({
  className,
  count,
  children,
  ...props
}: React.ComponentProps<typeof TabsTrigger> & {
  /** Shown as a small pill after the label, e.g. the number of rows behind the tab. */
  count?: number
}) {
  return (
    <TabsTrigger
      data-slot="underline-tabs-trigger"
      className={cn(
        "h-9 flex-none shrink-0 justify-center gap-1.5 rounded-none border-0 border-b-2 border-transparent px-3 py-0 text-sm font-medium text-muted-foreground transition-colors outline-none after:hidden hover:text-foreground",
        "focus-visible:border-transparent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset",
        "data-active:border-primary data-active:bg-transparent data-active:text-foreground focus-visible:data-active:border-primary",
        "dark:data-active:border-primary dark:data-active:bg-transparent",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
          {count}
        </span>
      )}
    </TabsTrigger>
  )
}

/** The panel of one tab; `value` matches its trigger. */
export function UnderlineTabsContent(
  props: React.ComponentProps<typeof TabsContent>
) {
  return <TabsContent data-slot="underline-tabs-content" {...props} />
}
