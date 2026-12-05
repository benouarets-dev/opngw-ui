"use client"

import * as React from "react"

import { AddressBookNav, ContactsList } from "@/components/opngw/contacts-list"
import { mergeContacts } from "@/components/opngw/groupware-shared"
import { gwBooks, gwContacts } from "@/examples/groupware"

/** Address books and an A–Z list with search, selection and "Merge duplicates" (two sets in the mock). */
export default function ContactsListDemo() {
  const [contacts, setContacts] = React.useState(gwContacts)
  const [current, setCurrent] = React.useState("all")
  const [open, setOpen] = React.useState<string>()
  const [selected, setSelected] = React.useState<string[]>([])
  const shown = contacts.filter((c) =>
    current === "all"
      ? true
      : current === "starred"
        ? c.starred
        : current.startsWith("book:")
          ? c.bookId === current.slice(5)
          : contacts
              .find((g) => g.id === current.slice(6))
              ?.members?.includes(c.id)
  )
  return (
    <div className="flex h-[32rem] w-full overflow-hidden rounded-xl border">
      <AddressBookNav
        books={gwBooks}
        groups={contacts.filter((c) => c.kind === "group")}
        current={current}
        onSelect={setCurrent}
        className="hidden w-52 shrink-0 border-r p-3 sm:flex"
      />
      <ContactsList
        contacts={shown}
        activeId={open}
        onOpen={setOpen}
        selected={selected}
        onSelectedChange={setSelected}
        onMergeDuplicates={(sets) =>
          setContacts((all) =>
            sets.reduce(
              (acc, set) => [
                ...acc.filter((c) => !set.includes(c)),
                mergeContacts(set),
              ],
              all
            )
          )
        }
        onImport={() => {}}
        onExport={() => {}}
        onDelete={(ids) =>
          setContacts((all) => all.filter((c) => !ids.includes(c.id)))
        }
        className="min-w-0 flex-1"
      />
    </div>
  )
}
