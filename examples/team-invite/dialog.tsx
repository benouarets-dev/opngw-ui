"use client"

import * as React from "react"

import { InviteDialog } from "@/components/opngw/team-invite"
import { Button } from "@/components/ui/button"

import { roles } from "../page-kit"

/** The invite dialog alone: paste several addresses, pick a role; two seats left. */
export default function TeamInviteDialog() {
  const [open, setOpen] = React.useState(false)
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <div className="flex flex-col items-start gap-2">
      <Button onClick={() => setOpen(true)}>Invite</Button>
      {sent.length > 0 && <p className="text-sm">Invited: {sent.join(", ")}</p>}
      <InviteDialog
        open={open}
        onOpenChange={setOpen}
        roles={roles.slice(1)}
        defaultRole="developer"
        seatsLeft={2}
        onInvite={({ emails }) => setSent(emails)}
      />
    </div>
  )
}
