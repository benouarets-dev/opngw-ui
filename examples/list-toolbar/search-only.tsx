import { ListToolbar } from "@/components/opngw/list-toolbar"

/**
 * A list with an active search and a non-default sort, no view toggle, and German texts via
 * `labels`.
 */
export default function ListToolbarSearchOnly() {
  return (
    <div className="flex w-full items-center gap-2">
      <ListToolbar
        state={{ q: "invoice", sort: "newest" }}
        sorts={[{ label: "Name" }, { value: "newest", label: "Neueste" }]}
        labels={{
          search: "Suchen…",
          filter: "Filtern und sortieren",
          sortBy: "Sortieren nach",
        }}
      />
    </div>
  )
}
