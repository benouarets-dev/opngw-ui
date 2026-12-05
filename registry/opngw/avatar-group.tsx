"use client"

import { UserAvatar } from "@/components/opngw/user-avatar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface AvatarGroupLabels {
  /** The accessible name of the group; `{count}` people. */
  group: string
  /** The overflow avatar; `{count}` more people. */
  more: string
  /** Accessible name of the overflow avatar. */
  moreLabel: string
}

export const AVATAR_GROUP_LABELS: AvatarGroupLabels = {
  group: "{count} people",
  more: "+{count}",
  moreLabel: "{count} more",
}

const SIZES = {
  sm: "size-6 text-[0.6rem]",
  default: "size-8 text-xs",
  lg: "size-10 text-sm",
} as const

/** A person of an avatar group. */
export interface AvatarPerson {
  name: string
  /** Picks the colour and keys the list; the name is used without it. */
  email?: string
  /** A picture URL; the initials remain the fallback. */
  src?: string
}

/**
 * Overlapping user avatars with the name on hover or focus, collapsing past `max` into “+n”
 * whose tooltip lists the rest.
 */
export function AvatarGroup({
  people,
  max = 4,
  size = "default",
  labels: custom,
  className,
}: {
  /** The people, most relevant first. */
  people: AvatarPerson[]
  /** Avatars shown including “+n”. */
  max?: number
  size?: keyof typeof SIZES
  /** Texts; see `AVATAR_GROUP_LABELS`. */
  labels?: Partial<AvatarGroupLabels>
  className?: string
}) {
  const labels = { ...AVATAR_GROUP_LABELS, ...custom }
  const shown = people.length > max ? people.slice(0, max - 1) : people
  const rest = people.slice(shown.length)
  const ring = "ring-2 ring-background"
  return (
    <div
      role="group"
      data-slot="avatar-group"
      aria-label={labels.group.replace("{count}", String(people.length))}
      className={cn("flex items-center -space-x-2", className)}
    >
      {shown.map((person, i) => (
        <Tooltip key={person.email ?? `${person.name}-${i}`}>
          <TooltipTrigger
            render={<span role="img" tabIndex={0} />}
            aria-label={person.name}
            className="rounded-lg outline-none hover:z-10 focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <UserAvatar
              name={person.name}
              email={person.email}
              src={person.src}
              className={cn(SIZES[size], ring)}
            />
          </TooltipTrigger>
          <TooltipContent>{person.name}</TooltipContent>
        </Tooltip>
      ))}
      {rest.length > 0 && (
        <Tooltip>
          <TooltipTrigger
            render={<span role="img" tabIndex={0} />}
            aria-label={labels.moreLabel.replace(
              "{count}",
              String(rest.length)
            )}
            className={cn(
              "relative flex items-center justify-center rounded-lg bg-muted font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              SIZES[size],
              ring
            )}
          >
            {labels.more.replace("{count}", String(rest.length))}
          </TooltipTrigger>
          <TooltipContent>
            <ul className="flex flex-col gap-0.5">
              {rest.map((p, i) => (
                <li key={p.email ?? `${p.name}-${i}`}>{p.name}</li>
              ))}
            </ul>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
