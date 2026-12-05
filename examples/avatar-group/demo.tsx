"use client"

import { AvatarGroup } from "@/components/opngw/avatar-group"
import { team } from "@/examples/standard"

/** Seven people, four shown; hover or focus for names. */
export default function AvatarGroupDemo() {
  return (
    <div className="flex flex-col gap-4">
      <AvatarGroup people={team} />
      <AvatarGroup people={team.slice(0, 3)} size="sm" />
      <AvatarGroup people={team} max={6} size="lg" />
    </div>
  )
}
