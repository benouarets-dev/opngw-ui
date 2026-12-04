import { UserAvatar } from "@/components/opngw/user-avatar"
import { cn } from "@/lib/utils"

/** One chat message; the time comes formatted. */
export interface ChatMessage {
  id: string
  author: string
  text: string
  time: string
  /** Joined, left, archived: a quiet line between the messages. */
  system?: boolean
  /** Sent but not confirmed by the server yet. */
  pending?: boolean
}

/**
 * A chat's messages, oldest at the top: consecutive messages of one author are grouped under
 * one avatar and name, the viewer's own sit on the right, system lines are quiet. The list is a
 * reversed flex column, so it stays scrolled to the newest message as messages arrive, without
 * scripts.
 */
export function MessageList({
  messages,
  me,
  empty,
  label = "Messages",
  className,
}: {
  messages: ChatMessage[]
  /** The viewer's name: their messages sit on the right. */
  me?: string
  empty?: React.ReactNode
  label?: string
  className?: string
}) {
  const groups: { author: string; system: boolean; items: ChatMessage[] }[] = []
  for (const message of messages) {
    const last = groups.at(-1)
    if (
      last &&
      !message.system &&
      !last.system &&
      last.author === message.author
    ) {
      last.items.push(message)
    } else {
      groups.push({
        author: message.author,
        system: Boolean(message.system),
        items: [message],
      })
    }
  }
  return (
    <div
      data-slot="message-list"
      role="log"
      aria-label={label}
      aria-live="polite"
      className={cn(
        "flex min-h-0 flex-1 flex-col-reverse overflow-y-auto",
        className
      )}
    >
      <ol className="flex flex-col gap-3 px-4 py-4">
        {messages.length === 0 && empty && (
          <li className="py-12 text-center text-sm text-muted-foreground">
            {empty}
          </li>
        )}
        {groups.map((group) => {
          const first = group.items[0]
          if (group.system) {
            return (
              <li
                key={first.id}
                className="text-center text-xs text-muted-foreground"
              >
                {first.text} · {first.time}
              </li>
            )
          }
          const mine = group.author === me
          return (
            <li
              key={first.id}
              className={cn("flex gap-2.5", mine && "flex-row-reverse")}
            >
              <UserAvatar
                name={group.author}
                email={group.author}
                className="mt-5 size-7 shrink-0 rounded-full text-[11px]"
              />
              <div
                className={cn(
                  "flex max-w-[80%] min-w-0 flex-col gap-1",
                  mine && "items-end"
                )}
              >
                <span className="flex items-baseline gap-2 px-1 text-xs">
                  <span className="font-medium">{group.author}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {first.time}
                  </span>
                </span>
                {group.items.map((m) => (
                  <p
                    key={m.id}
                    className={cn(
                      "rounded-2xl px-3 py-1.5 text-sm break-words whitespace-pre-wrap",
                      mine
                        ? "rounded-tr-md bg-primary text-primary-foreground"
                        : "rounded-tl-md bg-muted",
                      m.pending && "opacity-60"
                    )}
                  >
                    {m.text}
                  </p>
                ))}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
