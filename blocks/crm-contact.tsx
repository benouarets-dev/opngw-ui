"use client"

import {
  ArrowLeftIcon,
  Building2Icon,
  CalendarIcon,
  MailIcon,
  PhoneIcon,
  Trash2Icon,
  UserPlusIcon,
} from "lucide-react"
import * as React from "react"

import {
  type CrmActivity,
  type CrmObjectType,
  formatDate,
  type LifecycleStage,
} from "@/components/opngw/crm"
import { CrmAssociations } from "@/components/opngw/crm-associations"
import {
  CrmPropertiesPanel,
  type PropertyDef,
} from "@/components/opngw/crm-properties-panel"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CrmTimeline } from "@/components/opngw/crm-timeline"
import {
  activitiesOf,
  associationSections,
  COMPANIES,
  COMPANY_RELATIONS,
  CONTACT_HISTORY,
  CONTACT_PROPERTIES,
  CONTACTS,
  contactValues,
  CrmFrame,
  DEALS,
  FEATURED,
  fullNameOf,
  LOCALE,
  logActivity,
  ME,
  NOW,
  PROPERTY_GROUPS,
  USERS,
} from "@/examples/crm"

import { MockLink } from "./mock"

let seq = 0

/**
 * A contact record (HubSpot / Attio record page): the header with lifecycle stage, owner and
 * actions, the properties panel on the left, the timeline with composer, pinned notes and
 * comments in the middle, and the associated company, deals and tickets on the right.
 */
export default function CrmContactBlock() {
  const c = FEATURED.contact
  const [properties, setProperties] =
    React.useState<PropertyDef[]>(CONTACT_PROPERTIES)
  const [values, setValues] = React.useState(() => contactValues(c))
  const [activities, setActivities] = React.useState<CrmActivity[]>(() =>
    activitiesOf({ contactId: c.id })
  )
  const [sections, setSections] = React.useState(() =>
    associationSections("contact")
  )
  const [followed, setFollowed] = React.useState(true)
  const [starred, setStarred] = React.useState(false)
  const timeline = React.useRef<HTMLDivElement>(null)
  const patch = (
    type: CrmObjectType,
    fn: (s: (typeof sections)[number]) => (typeof sections)[number]
  ) => setSections((list) => list.map((s) => (s.type === type ? fn(s) : s)))
  const focusComposer = () =>
    timeline.current?.querySelector<HTMLElement>("[role=tab]")?.focus()

  return (
    <CrmFrame current="Contacts">
      <CrmRecordHeader
        back={
          <MockLink
            href="/crm/contacts"
            className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" /> Contacts
          </MockLink>
        }
        type="person"
        name={String(values.name)}
        email={String(values.email)}
        subtitle={`${String(values.title ?? "")} at ${FEATURED.company.name}`}
        lifecycle={values.lifecycle as LifecycleStage}
        ownerId={String(values.owner)}
        users={USERS}
        onOwnerChange={(owner) => setValues((v) => ({ ...v, owner }))}
        tags={c.tags}
        properties={[
          { label: "Email", value: String(values.email), icon: MailIcon },
          {
            label: "Phone",
            value: String(values.phone ?? "—"),
            icon: PhoneIcon,
          },
          {
            label: "Company",
            value: FEATURED.company.name,
            icon: Building2Icon,
          },
          { label: "Lead score", value: String(values.score) },
          {
            label: "Last activity",
            value: formatDate(activities[0]?.at ?? NOW, LOCALE),
            icon: CalendarIcon,
          },
        ]}
        followed={followed}
        onFollowChange={setFollowed}
        starred={starred}
        onStarChange={setStarred}
        onEmail={focusComposer}
        onCall={focusComposer}
        onMeeting={focusComposer}
        onTask={focusComposer}
        actions={[
          {
            label: "Enroll in sequence",
            icon: UserPlusIcon,
            onSelect: () => {},
          },
          {
            label: "Delete contact",
            icon: Trash2Icon,
            destructive: true,
            separated: true,
            onSelect: () => {},
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_20rem]">
        <aside className="rounded-xl border bg-card p-3 lg:self-start">
          <CrmPropertiesPanel
            title="About this contact"
            layout="stacked"
            searchable
            properties={properties}
            values={values}
            onChange={(key, value) =>
              setValues((v) => ({ ...v, [key]: value }))
            }
            groups={PROPERTY_GROUPS}
            users={USERS}
            relations={COMPANY_RELATIONS}
            history={CONTACT_HISTORY}
            onCreateProperty={(def) => setProperties((p) => [...p, def])}
          />
        </aside>
        <div ref={timeline} className="min-w-0">
          <CrmTimeline
            activities={activities}
            users={USERS}
            now={NOW}
            onLog={(draft) =>
              setActivities((l) => [
                logActivity(draft, { contactId: c.id, companyId: c.companyId }),
                ...l,
              ])
            }
            onPinChange={(id, pinned) =>
              setActivities((l) =>
                l.map((a) => (a.id === id ? { ...a, pinned } : a))
              )
            }
            onTaskDone={(id, done) =>
              setActivities((l) =>
                l.map((a) => (a.id === id ? { ...a, done } : a))
              )
            }
            onComment={(id, body) =>
              setActivities((l) =>
                l.map((a) =>
                  a.id === id
                    ? {
                        ...a,
                        comments: [
                          ...(a.comments ?? []),
                          { id: `c-${++seq}`, authorId: ME.id, at: NOW, body },
                        ],
                      }
                    : a
                )
              )
            }
          />
        </div>
        <aside className="lg:col-span-2 xl:col-span-1">
          <CrmAssociations
            sections={sections}
            linkAs={MockLink}
            onRemove={(type, id) =>
              patch(type, (s) => ({
                ...s,
                items: s.items.filter((i) => i.id !== id),
              }))
            }
            onRoleChange={(type, id, role) =>
              patch(type, (s) => ({
                ...s,
                items: s.items.map((i) =>
                  i.id === id ? { ...i, role: role ?? undefined } : i
                ),
              }))
            }
            onPrimaryChange={(type, id) =>
              patch(type, (s) => ({
                ...s,
                items: s.items.map((i) => ({ ...i, primary: i.id === id })),
              }))
            }
            onAdd={(type, id) =>
              patch(type, (s) => ({
                ...s,
                items: [
                  ...s.items,
                  {
                    id,
                    name:
                      COMPANIES.find((x) => x.id === id)?.name ??
                      DEALS.find((x) => x.id === id)?.name ??
                      fullNameOf(CONTACTS.find((x) => x.id === id)),
                  },
                ],
              }))
            }
          />
        </aside>
      </div>
    </CrmFrame>
  )
}
