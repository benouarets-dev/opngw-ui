"use client"

import * as React from "react"

import { ContactDetail, ContactEditor } from "@/components/opngw/contact-detail"
import { gwBooks, gwContacts } from "@/examples/groupware"

/** Grace's card with phones, address, birthday and groups; "Edit" opens the vCard 4 editor. */
export default function ContactDetailDemo() {
  const [contact, setContact] = React.useState(
    gwContacts.find((c) => c.emails?.[0]?.value === "grace@opngw.com")!
  )
  const [editing, setEditing] = React.useState(false)
  return (
    <div className="w-full max-w-2xl rounded-xl border">
      {editing ? (
        <ContactEditor
          defaultValue={contact}
          books={gwBooks}
          groups={gwContacts.filter((c) => c.kind === "group")}
          onSave={(c) => {
            setContact(c)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <ContactDetail
          contact={contact}
          books={gwBooks}
          contacts={gwContacts}
          locale="en-GB"
          onCompose={() => {}}
          onEdit={() => setEditing(true)}
          onToggleStar={() =>
            setContact((c) => ({ ...c, starred: !c.starred }))
          }
        />
      )}
    </div>
  )
}
