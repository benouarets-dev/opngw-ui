"use client"

import {
  CreditCardIcon,
  KeyRoundIcon,
  ScrollTextIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"

import { type ApiKey, ApiKeys } from "@/components/opngw/api-keys"
import { AuditLog } from "@/components/opngw/audit-log"
import { InlineEdit } from "@/components/opngw/inline-edit"
import { PageHeader } from "@/components/opngw/page-header"
import { ProfilePage } from "@/components/opngw/profile-page"
import { SaveBar } from "@/components/opngw/save-bar"
import {
  SettingsLayout,
  SettingsSection,
} from "@/components/opngw/settings-layout"
import {
  TeamMembers,
  type TeamInvite,
  type TeamMember,
} from "@/components/opngw/team-invite"
import { UsageBilling } from "@/components/opngw/usage-billing"
import { Input } from "@/components/ui/input"
import {
  NOW,
  apiKeys,
  apiScopes,
  auditEvents,
  invoices,
  pendingInvites,
  plans,
  profile,
  roles,
  team,
  usage,
} from "@/examples/page-kit"

import { MockConsole } from "./mock"

const ITEMS = [
  { id: "general", label: "General", group: "Team", icon: SettingsIcon },
  {
    id: "members",
    label: "Members",
    group: "Team",
    icon: UsersIcon,
    badge: team.length,
  },
  {
    id: "billing",
    label: "Usage & billing",
    group: "Team",
    icon: CreditCardIcon,
  },
  { id: "keys", label: "API keys", group: "Team", icon: KeyRoundIcon },
  { id: "audit", label: "Audit log", group: "Team", icon: ScrollTextIcon },
  { id: "account", label: "Account", group: "You", icon: UserIcon },
]

/**
 * Team settings with a section navigation: general settings with a sticky save bar and inline
 * edits, members and invitations, usage and billing, API keys, the audit log and the account page.
 */
export default function PageSettingsBlock() {
  const [section, setSection] = React.useState("general")
  const [saved, setSaved] = React.useState({ name: "Acme", slug: "acme" })
  const [draft, setDraft] = React.useState(saved)
  const [region, setRegion] = React.useState("eu-central")
  const [members, setMembers] = React.useState<TeamMember[]>(
    team.map((m) => ({ ...m }))
  )
  const [invites, setInvites] = React.useState<TeamInvite[]>(pendingInvites)
  const [keys, setKeys] = React.useState<ApiKey[]>(apiKeys)
  const dirty = draft.name !== saved.name || draft.slug !== saved.slug
  return (
    <MockConsole pathname="/t/acme-production/settings">
      <PageHeader title="Settings" description="Team acme." variant="compact" />
      <SettingsLayout items={ITEMS} active={section} onSelect={setSection}>
        {section === "general" && (
          <>
            <SettingsSection
              title="Team"
              description="The name and URL of the team."
              footer="The URL changes for everyone."
            >
              <div className="grid max-w-md gap-4">
                <label className="grid gap-1.5 text-sm">
                  Name
                  <Input
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                  />
                </label>
                <label className="grid gap-1.5 text-sm">
                  URL
                  <Input
                    value={draft.slug}
                    onChange={(e) =>
                      setDraft({ ...draft, slug: e.target.value })
                    }
                  />
                </label>
              </div>
            </SettingsSection>
            <SettingsSection
              title="Defaults"
              description="Click a value to change it."
            >
              <dl className="grid grid-cols-[8rem_1fr] items-center gap-y-2 text-sm">
                <dt className="text-muted-foreground">Region</dt>
                <dd>
                  <InlineEdit
                    label="Region"
                    type="select"
                    value={region}
                    onSave={setRegion}
                    options={[
                      { value: "eu-central", label: "Frankfurt" },
                      { value: "eu-west", label: "Dublin" },
                      { value: "us-east", label: "Virginia" },
                    ]}
                  />
                </dd>
              </dl>
            </SettingsSection>
            <SaveBar
              dirty={dirty}
              count={
                Number(draft.name !== saved.name) +
                Number(draft.slug !== saved.slug)
              }
              onSave={() => setSaved(draft)}
              onDiscard={() => setDraft(saved)}
            />
          </>
        )}
        {section === "members" && (
          <TeamMembers
            members={members}
            invites={invites}
            roles={roles}
            me="u1"
            seats={10}
            now={NOW}
            onRoleChange={(id, role) =>
              setMembers((m) =>
                m.map((x) => (x.id === id ? { ...x, role } : x))
              )
            }
            onRemove={(id) => setMembers((m) => m.filter((x) => x.id !== id))}
            onRevoke={(id) => setInvites((i) => i.filter((x) => x.id !== id))}
            onResend={() => {}}
            onInvite={({ emails, role }) =>
              setInvites((i) => [
                ...i,
                ...emails.map((email) => ({
                  id: email,
                  email,
                  role,
                  sentAt: new Date(NOW).toISOString(),
                  expiresAt: new Date(NOW + 7 * 86_400_000).toISOString(),
                })),
              ])
            }
          />
        )}
        {section === "billing" && (
          <UsageBilling
            plans={plans}
            currentPlan="pro"
            renewsAt="2027-01-01"
            seats={{ used: members.length, total: 10 }}
            usage={usage}
            period="Dec 1 – Dec 31"
            estimate="$212.40"
            card={{ brand: "Visa", last4: "4242", exp: "08/28" }}
            invoices={invoices}
            onChoosePlan={() => {}}
            onUpdatePayment={() => {}}
          />
        )}
        {section === "keys" && (
          <ApiKeys
            keys={keys}
            scopes={apiScopes}
            now={NOW}
            onCreate={({ name, scopes }) => {
              const secret = "opngw_live_newKeyXk29fQ7mLw81vRt3"
              setKeys((k) => [
                {
                  id: `${name}-${k.length}`,
                  name,
                  prefix: secret.slice(0, 15),
                  scopes,
                  createdAt: new Date(NOW).toISOString(),
                  createdBy: "Mara Lindqvist",
                  lastUsedAt: null,
                  expiresAt: null,
                },
                ...k,
              ])
              return secret
            }}
            onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
          />
        )}
        {section === "audit" && (
          <AuditLog events={auditEvents} pageSize={10} onExport={() => {}} />
        )}
        {section === "account" && (
          <ProfilePage
            values={{
              name: profile.name,
              email: profile.email,
              username: profile.username,
              bio: profile.bio,
              timezone: profile.timezone,
              language: profile.language,
            }}
            onSave={() => {}}
            sessions={profile.sessions}
            onRevoke={() => {}}
            onDelete={() => {}}
            now={NOW}
          />
        )}
      </SettingsLayout>
    </MockConsole>
  )
}
