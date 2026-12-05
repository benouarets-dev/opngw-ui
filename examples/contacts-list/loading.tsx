import { ContactsList } from "@/components/opngw/contacts-list"

/** While the address book loads: search and toolbar stay, skeleton rows stand in for contacts. */
export default function ContactsListLoading() {
  return (
    <div className="flex h-96 w-full max-w-md overflow-hidden rounded-xl border">
      <ContactsList contacts={[]} loading className="flex-1" />
    </div>
  )
}
