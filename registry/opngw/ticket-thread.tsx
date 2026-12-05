import { FileIcon, LockIcon } from "lucide-react"

import { UserAvatar } from "@/components/opngw/user-avatar"
import { cn } from "@/lib/utils"

/** A file attached to an entry. */
export interface ThreadAttachment {
  name: string
  href: string
  /** Formatted size ("120 KB"). */
  size?: string
}

/**
 * One entry of a ticket's conversation: a `message` (from the requester or an agent, seen by
 * both), an internal `note` (agents only) or an `event` (status changed, reminder, escalation).
 */
export interface ThreadEntry {
  id: string
  kind: "message" | "note" | "event"
  author: string
  /** The requester's own messages sit on the left with a different background. */
  role?: "requester" | "agent" | "system"
  /** Formatted time. */
  time: string
  /** Plain text; line breaks are kept. */
  body: React.ReactNode
  attachments?: ThreadAttachment[]
  /** An event's tone: `warning` for reminders, `danger` for escalations. */
  tone?: "default" | "warning" | "danger"
}

/** The texts of the thread. */
export interface TicketThreadLabels {
  internalNote: string
  requester: string
}

export const TICKET_THREAD_LABELS: TicketThreadLabels = {
  internalNote: "Internal note",
  requester: "Requester",
}

/**
 * A ticket's conversation in order: messages as cards with avatar, name and time, internal
 * notes in amber with a lock, and system events as quiet one-liners between them. Attachments
 * are links below their entry.
 */
export function TicketThread({
  entries,
  labels: custom,
  className,
}: {
  entries: ThreadEntry[]
  labels?: Partial<TicketThreadLabels>
  className?: string
}) {
  const labels = { ...TICKET_THREAD_LABELS, ...custom }
  return (
    <ol
      data-slot="ticket-thread"
      className={cn("flex flex-col gap-4", className)}
    >
      {entries.map((entry) =>
        entry.kind === "event" ? (
          <li
            key={entry.id}
            className={cn(
              "flex items-center gap-2 px-1 text-xs text-muted-foreground",
              entry.tone === "warning" && "text-warning",
              entry.tone === "danger" && "text-destructive"
            )}
          >
            <span aria-hidden className="h-px flex-1 bg-border" />
            <span className="text-center">
              {entry.body} · {entry.time}
            </span>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </li>
        ) : (
          <li key={entry.id} className="flex gap-3">
            <UserAvatar
              name={entry.author}
              email={entry.author}
              className="mt-0.5 shrink-0"
            />
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-2 rounded-xl border px-4 py-3",
                entry.kind === "note" &&
                  "border-warning/30 bg-warning/5 dark:bg-warning/10",
                entry.kind === "message" &&
                  entry.role === "requester" &&
                  "bg-muted/40"
              )}
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
                <span className="min-w-0 truncate font-medium">
                  {entry.author}
                </span>
                {entry.role === "requester" && (
                  <span className="text-xs text-muted-foreground">
                    {labels.requester}
                  </span>
                )}
                {entry.kind === "note" && (
                  <span className="inline-flex items-center gap-1 text-xs text-warning">
                    <LockIcon aria-hidden className="size-3" />
                    {labels.internalNote}
                  </span>
                )}
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {entry.time}
                </span>
              </div>
              <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {entry.body}
              </div>
              {entry.attachments && entry.attachments.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {entry.attachments.map((file, i) => (
                    <li key={`${i}-${file.name}`}>
                      <a
                        href={file.href}
                        title={file.name}
                        className="inline-flex max-w-64 items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-xs transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <FileIcon
                          aria-hidden
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                        <span className="truncate">{file.name}</span>
                        {file.size && (
                          <span className="shrink-0 text-muted-foreground">
                            {file.size}
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        )
      )}
    </ol>
  )
}
