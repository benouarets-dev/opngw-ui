import { UserAvatar } from "@/components/opngw/user-avatar"
import { cn } from "@/lib/utils"

/** Someone in a room. */
export interface PresenceMember {
  name: string
  typing?: boolean
}

/**
 * Who is in a room: stacked avatars with a count, and below them who is typing. `max` avatars
 * show; the rest become "+n".
 */
export function PresenceList({
  members,
  max = 5,
  typingLabel = (names) =>
    names.length === 1
      ? `${names[0]} is typing…`
      : `${names.slice(0, -1).join(", ")} and ${names.at(-1)} are typing…`,
  onlineLabel = (n) => `${n} online`,
  className,
}: {
  /** Everyone in the room. */
  members: PresenceMember[]
  /** How many avatars show before "+n". */
  max?: number
  /** The typing line from the names of those typing (announced politely). */
  typingLabel?: (names: string[]) => string
  /** The count next to the avatars. */
  onlineLabel?: (n: number) => string
  className?: string
}) {
  const shown = members.slice(0, max)
  const typing = members.filter((m) => m.typing).map((m) => m.name)
  return (
    <div
      data-slot="presence-list"
      className={cn("flex flex-col gap-0.5", className)}
    >
      <div className="flex items-center gap-2">
        <ul className="flex -space-x-1.5">
          {shown.map((m) => (
            <li key={m.name} title={m.name}>
              {/* The initials alone mean nothing to a screen reader; read the name instead. */}
              <span aria-hidden>
                <UserAvatar
                  name={m.name}
                  email={m.name}
                  className="size-6 rounded-full ring-2 ring-background [&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:text-[10px]"
                />
              </span>
              <span className="sr-only">{m.name}</span>
            </li>
          ))}
          {members.length > max && (
            <li className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] ring-2 ring-background">
              +{members.length - max}
            </li>
          )}
        </ul>
        <span className="text-xs text-muted-foreground">
          {onlineLabel(members.length)}
        </span>
      </div>
      <p
        aria-live="polite"
        className="min-h-4 text-xs text-muted-foreground italic"
      >
        {typing.length > 0 ? typingLabel(typing) : ""}
      </p>
    </div>
  )
}
