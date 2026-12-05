import { SearchField } from "@/components/opngw/search-field"

/** A search that already holds a query, with its own parameter name and no `/` shortcut. */
export default function SearchFieldWithQuery() {
  return (
    <div className="flex w-full max-w-md">
      <SearchField
        name="search"
        value="billing"
        label="Search invoices"
        placeholder="Search invoices…"
        shortcut={false}
      />
    </div>
  )
}
