import { LogTable } from "@/components/opngw/log-table"

/** Skeleton rows matching the columns while the first page of records loads. */
export default function LogTableLoading() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <LogTable
        loading
        rows={[]}
        columns={[{ label: "Time" }, { label: "Status" }, { label: "Message" }]}
      />
    </div>
  )
}
