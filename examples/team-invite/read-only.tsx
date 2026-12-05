import { TeamMembers } from "@/components/opngw/team-invite"

import { NOW, roles, team } from "../page-kit"

/** `canManage={false}`: a viewer sees the members and roles, nothing to change. */
export default function TeamInviteReadOnly() {
  return (
    <TeamMembers
      className="w-full max-w-3xl"
      members={team.map((m) => ({ ...m }))}
      roles={roles}
      me="u5"
      canManage={false}
      now={NOW}
    />
  )
}
