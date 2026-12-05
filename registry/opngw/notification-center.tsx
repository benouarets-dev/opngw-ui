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
  href?: string
  read?: boolean
  icon?: LucideIcon
  tone?: "default" | "success" | "warning" | "danger"
}

/** The texts of the notification center. */
export interface NotificationCenterLabels {
  title: string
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
  notifications: NotificationItem[]
  onRead?: (id: string) => void
  onReadAll?: () => void
  settingsHref?: string
  labels?: Partial<NotificationCenterLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...NOTIFICATION_CENTER_LABELS, ...custom }
  const [items, setItems] = React.useState(notifications)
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
        <BellIcon />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white tabular-nums"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 gap-0 p-0">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <h2 className="text-sm font-semibold">{labels.title}</h2>
          <div
            role="radiogroup"
            aria-label={labels.title}
            className="ml-2 flex rounded-md bg-muted p-0.5 text-xs"
          >
            {(["all", "unread"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "rounded-sm px-2 py-0.5 text-muted-foreground",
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
            <CheckCheckIcon />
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
                    <span className={cn("text-sm", !n.read && "font-medium")}>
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
                "flex w-full gap-3 px-4 py-3 text-left hover:bg-muted/50"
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
              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              {labels.footer}
            </LinkAs>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
