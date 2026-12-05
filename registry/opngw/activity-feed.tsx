import { type LucideIcon } from "lucide-react"

import { UserAvatar } from "@/components/opngw/user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One event; times come formatted. */
export interface ActivityEvent {
  id: string
  actor: { name: string; email: string }
  /** The sentence after the actor: "deployed", "changed the role of". */
  action: React.ReactNode
  /** What it happened to, linked when `href` is set. */
  target?: { label: string; href?: string }
  /** "10:42". */
  time: string
  /** A full timestamp for the tooltip. */
  timestamp?: string
  /** An icon instead of the avatar (system events). */
  icon?: LucideIcon
  tone?: "default" | "success" | "warning" | "danger"
  /** Extra detail under the line: a diff, a message, metadata. */
  detail?: React.ReactNode
}

/** Events under a day heading ("Today", "Dec 3"). */
export interface ActivityDay {
  label: string
  events: ActivityEvent[]
}

const TONE: Record<NonNullable<ActivityEvent["tone"]>, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/15 text-destructive",
}

/**
 * An activity feed or audit log: events grouped by day on a vertical line, each with the actor
 * (or an icon for system events), what they did, the target and the time, and optional detail
 * below. Fits a sidebar as well as a full page; `empty` shows when there are no events.
 */
export function ActivityFeed({
  days,
  empty = "No activity yet.",
  loading = false,
  linkAs: LinkAs = "a",
  className,
}: {
  /** The events grouped by day, newest first; empty days are skipped. */
  days: ActivityDay[]
  /** Shown when there are no events. */
  empty?: React.ReactNode
  /** Skeleton rows while the events load. */
  loading?: boolean
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  if (loading) {
    return (
      <div
        data-slot="activity-feed"
        aria-busy
        className={cn("flex flex-col gap-4", className)}
      >
        <Skeleton className="h-3 w-16" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="size-6 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5 pt-0.5">
              <Skeleton className="h-4 w-3/4" />
              {i % 2 === 0 && <Skeleton className="h-3 w-1/3" />}
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (days.every((d) => d.events.length === 0)) {
    return <p className="py-6 text-sm text-muted-foreground">{empty}</p>
  }
  return (
    <div
      data-slot="activity-feed"
      className={cn("flex flex-col gap-6", className)}
    >
      {days.map((day) =>
        day.events.length === 0 ? null : (
          <section key={day.label} className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {day.label}
            </h3>
            <ol className="relative flex flex-col gap-4 before:absolute before:top-2 before:bottom-2 before:left-3 before:w-px before:bg-border">
              {day.events.map((event) => {
                const Icon = event.icon
                return (
                  <li key={event.id} className="relative flex gap-3">
                    {Icon ? (
                      <span
                        className={cn(
                          "z-10 flex size-6 shrink-0 items-center justify-center rounded-full ring-4 ring-background",
                          TONE[event.tone ?? "default"]
                        )}
                      >
                        <Icon aria-hidden className="size-3.5" />
                      </span>
                    ) : (
                      <span className="z-10 shrink-0 rounded-full ring-4 ring-background">
                        <UserAvatar
                          name={event.actor.name}
                          email={event.actor.email}
                          className="size-6 rounded-full [&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:text-[10px]"
                        />
                      </span>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                      <p className="text-sm break-words">
                        <span className="font-medium">{event.actor.name}</span>{" "}
                        <span className="text-muted-foreground">
                          {event.action}
                        </span>
                        {event.target && (
                          <>
                            {" "}
                            {event.target.href ? (
                              <LinkAs
                                href={event.target.href}
                                className="rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                              >
                                {event.target.label}
                              </LinkAs>
                            ) : (
                              <span className="font-medium">
                                {event.target.label}
                              </span>
                            )}
                          </>
                        )}
                        <time
                          title={event.timestamp}
                          dateTime={event.timestamp}
                          className="ml-2 text-xs text-muted-foreground tabular-nums"
                        >
                          {event.time}
                        </time>
                      </p>
                      {event.detail && (
                        <div className="rounded-lg border bg-muted/30 px-3 py-2 text-xs">
                          {event.detail}
                        </div>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      )}
    </div>
  )
}
