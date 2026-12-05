"use client"

import { BellIcon, CheckCheckIcon, type LucideIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A notification; times come formatted. */
export interface NotificationItem {
  id: string
  title: string
  body?: string
  /** "5 min ago". */
  time: string
  /** Where the entry leads; without it the entry is a button. */
  href?: string
  read?: boolean
  /** Instead of the bell. */
  icon?: LucideIcon
  /** The colour of the icon circle. */
  tone?: "default" | "success" | "warning" | "danger"
}

/** The texts of the notification center. */
export interface NotificationCenterLabels {
  title: string
  /** The bell's accessible name; `{n}` is the unread count. */
  open: string
  unread: string
  markAllRead: string
  all: string
  unreadOnly: string
  empty: string
  footer: string
}

export const NOTIFICATION_CENTER_LABELS: NotificationCenterLabels = {
  title: "Notifications",
  open: "Notifications, {n} unread",
  unread: "Unread",
  markAllRead: "Mark all as read",
  all: "All",
  unreadOnly: "Unread",
  empty: "You're all caught up.",
  footer: "Notification settings",
}

const TONE: Record<NonNullable<NotificationItem["tone"]>, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/15 text-destructive",
}

/**
 * The bell in the top bar with its unread count and a popover list: all or unread only, mark
 * all as read, each entry with icon, title, text and time, unread ones marked with a dot.
 * Opening an entry calls `onRead`; `settingsHref` adds a footer link. The list is kept in
 * the component, so marking reads is instant; report them to the server through the callbacks.
 */
export function NotificationCenter({
  notifications,
  onRead,
  onReadAll,
  settingsHref,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  /** The notifications, newest first; a new array (e.g. after a refresh) replaces the list. */
  notifications: NotificationItem[]
  /** Called when an entry is opened. */
  onRead?: (id: string) => void
  /** Called by "Mark all as read". */
  onReadAll?: () => void
  /** Adds a "Notification settings" footer link. */
  settingsHref?: string
  /** Texts; see `NOTIFICATION_CENTER_LABELS`. */
  labels?: Partial<NotificationCenterLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  /** On the bell button. */
  className?: string
}) {
  const labels = { ...NOTIFICATION_CENTER_LABELS, ...custom }
  const [items, setItems] = React.useState(notifications)
  // New notifications from the server replace the local copy (adjusting state during render).
  const [source, setSource] = React.useState(notifications)
  if (source !== notifications) {
    setSource(notifications)
    setItems(notifications)
  }
  const [filter, setFilter] = React.useState<"all" | "unread">("all")
  const unread = items.filter((n) => !n.read).length
  const shown = filter === "unread" ? items.filter((n) => !n.read) : items

  function read(id: string) {
    setItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)))
    onRead?.(id)
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={labels.open.replace("{n}", String(unread))}
            className={cn("relative", className)}
          />
        }
      >
        <BellIcon aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white tabular-nums"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(24rem,calc(100vw-1rem))] gap-0 p-0"
      >
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <h2 className="text-sm font-semibold">{labels.title}</h2>
          <div
            role="group"
            className="ml-2 flex rounded-md bg-muted p-0.5 text-xs"
          >
            {(["all", "unread"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "rounded-sm px-2 py-0.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  filter === value && "bg-background text-foreground shadow-xs"
                )}
              >
                {value === "all" ? labels.all : labels.unreadOnly}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto"
            aria-label={labels.markAllRead}
            title={labels.markAllRead}
            disabled={unread === 0}
            onClick={() => {
              setItems(items.map((n) => ({ ...n, read: true })))
              onReadAll?.()
            }}
          >
            <CheckCheckIcon aria-hidden />
          </Button>
        </div>
        {shown.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {shown.map((n) => {
              const Icon = n.icon ?? BellIcon
              const body = (
                <>
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      TONE[n.tone ?? "default"]
                    )}
                  >
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                      className={cn(
                        "text-sm break-words",
                        !n.read && "font-medium"
                      )}
                    >
                      {n.title}
                    </span>
                    {n.body && (
                      <span className="line-clamp-2 text-xs text-muted-foreground">
                        {n.body}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {n.time}
                    </span>
                  </span>
                  {!n.read && (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-info">
                      <span className="sr-only">{labels.unread}</span>
                    </span>
                  )}
                </>
              )
              const row =
                "flex w-full gap-3 px-4 py-3 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              return (
                <li key={n.id}>
                  {n.href ? (
                    <LinkAs
                      href={n.href}
                      className={row}
                      onClick={() => read(n.id)}
                    >
                      {body}
                    </LinkAs>
                  ) : (
                    <button
                      type="button"
                      className={row}
                      onClick={() => read(n.id)}
                    >
                      {body}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {settingsHref && (
          <div className="border-t px-4 py-2.5">
            <LinkAs
              href={settingsHref}
              className="rounded-sm text-xs text-muted-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {labels.footer}
            </LinkAs>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
