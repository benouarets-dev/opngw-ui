"use client"

import {
  Building2Icon,
  CalendarIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  Trash2Icon,
  UserPlusIcon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  fullName,
  type LifecycleStage,
} from "@/components/opngw/crm"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { FEATURED, LOCALE, USERS } from "@/examples/crm"

/** A person: lifecycle stage, owner with reassign, key properties, follow and favorite, and every quick action. */
export default function CrmRecordHeaderDemo() {
  const c = FEATURED.contact
  const [owner, setOwner] = React.useState(c.ownerId)
  const [followed, setFollowed] = React.useState(true)
  const [starred, setStarred] = React.useState(false)
  const [log, setLog] = React.useState("")
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-3">
      <CrmRecordHeader
        type="person"
        name={fullName(c)}
        email={c.email}
        subtitle={`${c.title} at ${FEATURED.company.name}`}
        lifecycle={c.lifecycle as LifecycleStage}
        ownerId={owner}
        users={USERS}
        onOwnerChange={setOwner}
        tags={c.tags}
        properties={[
          { label: "Email", value: c.email, icon: MailIcon },
          { label: "Phone", value: c.phone, icon: PhoneIcon },
          {
            label: "Company",
            value: FEATURED.company.name,
            icon: Building2Icon,
          },
          { label: "City", value: c.city, icon: MapPinIcon },
          {
            label: "Last activity",
            value: formatDate(c.lastActivityAt!, LOCALE),
            icon: CalendarIcon,
          },
        ]}
        followed={followed}
        onFollowChange={setFollowed}
        starred={starred}
        onStarChange={setStarred}
        onEmail={() => setLog("Email")}
        onCall={() => setLog("Call")}
        onMeeting={() => setLog("Meeting")}
        onTask={() => setLog("Task")}
        actions={[
          {
            label: "Enroll in sequence",
            icon: UserPlusIcon,
            onSelect: () => setLog("Enroll"),
          },
          {
            label: "Delete contact",
            icon: Trash2Icon,
            destructive: true,
            separated: true,
            onSelect: () => setLog("Delete"),
          },
        ]}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {log && `Action: ${log}`}
      </p>
    </div>
  )
}
