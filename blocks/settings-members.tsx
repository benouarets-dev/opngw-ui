"use client"

import { DataTable } from "@/components/opngw/data-table"
import { ListToolbar } from "@/components/opngw/list-toolbar"
import { NewButton } from "@/components/opngw/new-button"
import { PageHeader } from "@/components/opngw/page-header"
import { RowActions } from "@/components/opngw/row-actions"
import { StatusBadge } from "@/components/opngw/status-badge"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { save } from "@/examples/action-form/actions"

import { MockConsole, MockLink } from "./mock"

const MEMBERS = [
  {
    name: "Ada Lovelace",
    email: "ada@acme.example",
    role: "Owner",
    passkey: true,
    last: "now",
    you: true,
  },
  {
    name: "Grace Hopper",
    email: "grace@acme.example",
    role: "Admin",
    passkey: true,
    last: "2 hours ago",
  },
  {
    name: "Alan Turing",
    email: "alan@acme.example",
    role: "Member",
    passkey: true,
    last: "yesterday",
  },
  {
    name: "Katherine Johnson",
    email: "katherine@acme.example",
    role: "Member",
    passkey: false,
    last: "5 days ago",
  },
  {
    name: "",
    email: "linus@contractor.example",
    role: "Member",
    invited: true,
    last: "–",
  },
]

/** The organization's members: roles, sign-in, invitations and the actions of each member. */
export default function SettingsMembersBlock() {
  return (
    <MockConsole pathname="/settings/members">
      <PageHeader
        title="Members"
        description="People of the Acme organization and their role. Owners and admins manage members, domains and tenants."
      >
        <NewButton href="#" linkAs={MockLink}>
          Invite member
        </NewButton>
      </PageHeader>
      <DataTable
        id="block-members"
        linkAs={MockLink}
        toolbar={
          <ListToolbar
            state={{}}
            linkAs={MockLink}
            placeholder="Search members…"
            sorts={[{ label: "Name" }, { value: "role", label: "Role" }]}
            filters={[
              {
                param: "role",
                label: "Role",
                options: [
                  { value: "owner", label: "Owner" },
                  { value: "admin", label: "Admin" },
                  { value: "member", label: "Member" },
                ],
              },
            ]}
          />
        }
        columns={[
          { id: "name", header: "Name", sortable: true },
          { id: "role", header: "Role", sortable: true },
          { id: "status", header: "Sign-in" },
          { id: "last", header: "Last active" },
          { id: "actions", header: "", align: "right" },
        ]}
        rows={MEMBERS.map((m) => ({
          id: m.email,
          cells: {
            name: (
              <span className="flex min-w-0 items-center gap-3">
                <UserAvatar
                  name={m.name}
                  email={m.email}
                  className="size-8 rounded-full"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-2 truncate font-medium">
                    {m.name || m.email}
                    {m.you && <Badge variant="secondary">You</Badge>}
                  </span>
                  {m.name && (
                    <span className="truncate text-muted-foreground">
                      {m.email}
                    </span>
                  )}
                </span>
              </span>
            ),
            role: (
              <Badge variant="outline" className="font-normal">
                {m.role}
              </Badge>
            ),
            status: m.invited ? (
              <StatusBadge tone="info">Invited</StatusBadge>
            ) : m.passkey ? (
              <StatusBadge tone="success">Passkey</StatusBadge>
            ) : (
              <StatusBadge tone="warning">Password only</StatusBadge>
            ),
            last: <span className="text-muted-foreground">{m.last}</span>,
            actions: m.you ? null : (
              <RowActions
                label={`Actions for ${m.name || m.email}`}
                linkAs={MockLink}
                actions={
                  m.invited
                    ? [
                        {
                          label: "Resend invitation",
                          action: save,
                          success: "Invitation sent",
                        },
                        {
                          label: "Revoke invitation",
                          action: save,
                          destructive: true,
                          confirm: `The invitation of ${m.email} will be revoked.`,
                        },
                      ]
                    : [
                        { label: "Make admin", action: save },
                        { label: "Make member", action: save },
                        {
                          label: "Remove from organization",
                          action: save,
                          destructive: true,
                          confirm: `${m.name} loses access to Acme and all its tenants.`,
                        },
                      ]
                }
              />
            ),
          },
          sortValues: { name: m.name || m.email },
        }))}
        empty="No members yet"
      />
    </MockConsole>
  )
}
