"use client"

import * as React from "react"

import {
  type TeamInvite,
  type TeamMember,
  TeamMembers,
} from "@/components/opngw/team-invite"

import { NOW, pendingInvites, roles, team } from "../page-kit"

/** Members with role changes and removal, pending invites, and the invite dialog. */
export default function TeamInviteDemo() {
  const [members, setMembers] = React.useState<TeamMember[]>(
    team.map((m) => ({ ...m }))
  )
  const [invites, setInvites] = React.useState<TeamInvite[]>(pendingInvites)
  return (
    <TeamMembers
      className="w-full max-w-3xl"
      members={members}
      invites={invites}
      roles={roles}
      me="u1"
      seats={10}
      now={NOW}
      onRoleChange={(id, role) =>
        setMembers((m) => m.map((x) => (x.id === id ? { ...x, role } : x)))
      }
      onRemove={(id) => setMembers((m) => m.filter((x) => x.id !== id))}
      onResend={(id) =>
        setInvites((list) =>
          list.map((i) =>
            i.id === id
              ? {
                  ...i,
                  sentAt: new Date(NOW).toISOString(),
                  expiresAt: new Date(NOW + 7 * 86_400_000).toISOString(),
                }
              : i
          )
        )
      }
      onRevoke={(id) => setInvites((list) => list.filter((i) => i.id !== id))}
      onInvite={({ emails, role }) =>
        setInvites((list) => [
          ...list,
          ...emails.map((email) => ({
            id: email,
            email,
            role,
            invitedBy: team[0].name,
            sentAt: new Date(NOW).toISOString(),
            expiresAt: new Date(NOW + 7 * 86_400_000).toISOString(),
          })),
        ])
      }
    />
  )
}
