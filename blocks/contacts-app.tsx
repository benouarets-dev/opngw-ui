"use client"

import { ContactIcon } from "lucide-react"
import * as React from "react"

import { ContactsSection, gwContacts } from "@/examples/groupware-apps"

/**
 * A contacts app: personal, work and a shared read-only address book, favourites and groups;
 * a searchable A–Z list with multi-select, duplicate merging and vCard import and export; and
 * vCard 4 cards with quick actions and a full editor.
 */
export default function ContactsAppBlock() {
  const [contacts, setContacts] = React.useState(gwContacts)
  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        <ContactIcon className="size-5" /> Contacts
      </header>
      <ContactsSection
        contacts={contacts}
        onContactsChange={setContacts}
        onCompose={(to) => {
          window.location.href = `mailto:${to.email}`
        }}
        className="min-h-0 flex-1"
      />
    </div>
  )
}
