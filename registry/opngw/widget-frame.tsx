"use client"

import {
  AlertCircleIcon,
  InboxIcon,
  MoreHorizontalIcon,
  RotateCwIcon,
} from "lucide-react"
import { Fragment } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** What the widget shows: its content, a loading skeleton, an empty or an error state. */
export type WidgetState = "ready" | "loading" | "empty" | "error"

/** One entry of the widget's menu. */
export interface WidgetAction {
  label: string
  onSelect?: () => void
  /** Renders the entry as a link. */
  href?: string
  destructive?: boolean
  /** A separator above this entry. */
  separated?: boolean
}

/** The texts of the widget frame. */
export interface WidgetFrameLabels {
  menu: string
  loading: string
  empty: string
  error: string
  retry: string
}

export const WIDGET_FRAME_LABELS: WidgetFrameLabels = {
  menu: "Widget actions",
  loading: "Loading…",
  empty: "No data for this time range",
  error: "Could not load this widget.",
  retry: "Retry",
}

/**
 * The frame of a dashboard widget: title, description, a toolbar slot and a menu of actions in
 * the header, then the content, a loading skeleton, an empty state or an error with "Retry",
 * depending on `state`. It fills the height of its grid cell, so widgets in a row line up. The
 * content is anything (a chart, a list, a figure); `linkAs` renders menu links.
 */
export function WidgetFrame({
  title,
  description,
  toolbar,
  actions,
  state = "ready",
  error,
  onRetry,
  footer,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
  contentClassName,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  /** Controls next to the menu, e.g. a metric toggle. */
  toolbar?: React.ReactNode
  actions?: WidgetAction[]
  state?: WidgetState
  /** The error text; defaults to the generic one. */
  error?: React.ReactNode
  onRetry?: () => void
  footer?: React.ReactNode
  linkAs?: React.ElementType
  labels?: Partial<WidgetFrameLabels>
  className?: string
  contentClassName?: string
  children?: React.ReactNode
}) {
  const labels = { ...WIDGET_FRAME_LABELS, ...custom }
  return (
    <Card
      data-slot="widget-frame"
      data-state={state}
      aria-busy={state === "loading" || undefined}
      className={cn("h-full gap-4", className)}
    >
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {(toolbar || actions?.length) && (
          <CardAction className="flex items-center gap-1">
            {toolbar}
            {actions?.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={labels.menu}
                    />
                  }
                >
                  <MoreHorizontalIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuGroup>
                    {actions.map((a) => (
                      <Fragment key={a.label}>
                        {a.separated && <DropdownMenuSeparator />}
                        <DropdownMenuItem
                          variant={a.destructive ? "destructive" : "default"}
                          onClick={a.onSelect}
                          render={a.href ? <LinkAs href={a.href} /> : undefined}
                        >
                          {a.label}
                        </DropdownMenuItem>
                      </Fragment>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </CardAction>
        )}
      </CardHeader>
      <CardContent
        className={cn("flex min-h-32 flex-1 flex-col", contentClassName)}
      >
        {state === "loading" ? (
          <div className="flex flex-1 flex-col gap-2" role="status">
            <span className="sr-only">{labels.loading}</span>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="min-h-20 w-full flex-1" />
          </div>
        ) : state === "empty" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <InboxIcon className="size-5" aria-hidden />
            {labels.empty}
          </div>
        ) : state === "error" ? (
          <div
            role="alert"
            className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-sm"
          >
            <span className="inline-flex items-center gap-2 text-destructive">
              <AlertCircleIcon className="size-4" aria-hidden />
              {error ?? labels.error}
            </span>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RotateCwIcon aria-hidden />
                {labels.retry}
              </Button>
            )}
          </div>
        ) : (
          children
        )}
      </CardContent>
      {footer && (
        <CardFooter className="text-xs text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
