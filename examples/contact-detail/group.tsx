"use client"

import * as React from "react"

import { ContactDetail } from "@/components/opngw/contact-detail"
import { gwBooks, gwContacts } from "@/examples/groupware"

/**
 * A group instead of a person: its members link to their cards. Without edit, delete and star
 * handlers the card is read-only.
 */
export default function ContactDetailGroup() {
  const [id, setId] = React.useState("g-platform")
  const contact = gwContacts.find((c) => c.id === id)!
  return (
    <div className="w-full max-w-2xl rounded-xl border">
      <ContactDetail
        contact={contact}
        books={gwBooks}
        contacts={gwContacts}
        onOpenContact={setId}
        locale="en-GB"
      />
    </div>
  )
}
