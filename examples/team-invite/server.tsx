import { TeamMembers } from "@/components/opngw/team-invite"
import { done, inviteMembers } from "@/examples/server-actions"

import { NOW, pendingInvites, roles, team } from "../page-kit"

/**
 * Server-first: a Server Component page passes the members and invitations it loaded and Server
 * Actions: `inviteAction` (addresses at example.org are refused, to show the error), `resendAction`,
 * `cancelAction` (confirmed), `roleAction` (the select submits on change) and `removeAction`.
 */
export default function TeamInviteServer() {
  return (
    <TeamMembers
      className="w-full max-w-3xl"
      members={[...team]}
      invites={pendingInvites}
      roles={roles}
      me="u1"
      seats={10}
      now={NOW}
      inviteAction={inviteMembers}
      resendAction={done}
      cancelAction={done}
      roleAction={done}
      removeAction={done}
    />
  )
}
