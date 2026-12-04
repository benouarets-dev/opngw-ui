import { ResourceList } from "@/components/opngw/resource-list"

/** A search or filter is set and nothing matches. */
export default function ResourceListFiltered() {
  return (
    <div className="w-full">
      <ResourceList
        filtered
        columns={[{ id: "name", header: "Name" }]}
        rows={[]}
        empty="No applications yet"
      />
    </div>
  )
}
