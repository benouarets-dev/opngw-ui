import { DetailList } from "@/components/opngw/detail-list"

/** Labels stay while the values load; an empty list says so. */
export default function DetailListLoading() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <DetailList
        title="Database"
        loading
        items={[
          { label: "Engine", value: null },
          { label: "Region", value: null },
          { label: "Storage", value: null },
          { label: "Created", value: null },
        ]}
      />
      <DetailList
        title="Backups"
        items={[]}
        labels={{ empty: "No backups yet. The first runs tonight at 02:00." }}
      />
    </div>
  )
}
