import { ArchiveIcon, HashIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** A chat room in the list; times come formatted. */
export interface RoomSummary {
  id: string
  name: string
  href: string
  /** The last message, one line. */
  preview?: string
  /** "2 min ago". */
  updated?: string
  /** People in the room now. */
  online?: number
  archived?: boolean
}

/** The texts of the room list. */
export interface RoomListLabels {
  label: string
  online: string
  archived: string
  empty: string
}

export const ROOM_LIST_LABELS: RoomListLabels = {
  label: "Rooms",
  online: "{n} online",
  archived: "Archived",
  empty: "No rooms yet.",
}

/**
 * The rooms of a chat as a sidebar list: name, last message, who is online, archived rooms
 * dimmed; the open room is highlighted. `footer` takes the "new room" form.
 */
export function RoomList({
  rooms,
  current,
  footer,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  rooms: RoomSummary[]
  /** The open room's id. */
  current?: string
  footer?: React.ReactNode
  labels?: Partial<RoomListLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...ROOM_LIST_LABELS, ...custom }
  return (
    <nav
      aria-label={labels.label}
      data-slot="room-list"
      className={cn("flex min-h-0 flex-col gap-2", className)}
    >
      {rooms.length === 0 ? (
        <p className="px-2 py-4 text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ul className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
          {rooms.map((room) => {
            const active = room.id === current
            return (
              <li key={room.id}>
                <LinkAs
                  href={room.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted",
                    active && "bg-muted",
                    room.archived && "opacity-60"
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    {room.archived ? (
                      <ArchiveIcon
                        aria-hidden
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                    ) : (
                      <HashIcon
                        aria-hidden
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                    )}
                    <span
                      className={cn(
                        "truncate text-sm",
                        active && "font-medium"
                      )}
                    >
                      {room.name}
                    </span>
                    {room.archived ? (
                      <span className="sr-only">{labels.archived}</span>
                    ) : (room.online ?? 0) > 0 ? (
                      <span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-success" />
                        {labels.online.replace("{n}", String(room.online))}
                      </span>
                    ) : room.updated ? (
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                        {room.updated}
                      </span>
                    ) : null}
                  </span>
                  {room.preview && (
                    <span className="truncate pl-5 text-xs text-muted-foreground">
                      {room.preview}
                    </span>
                  )}
                </LinkAs>
              </li>
            )
          })}
        </ul>
      )}
      {footer}
    </nav>
  )
}
