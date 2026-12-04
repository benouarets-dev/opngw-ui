import { LogTable } from "@/components/opngw/log-table"

/** Filters are set and nothing matches: a hint and a link that clears them. */
export default function LogTableNoMatch() {
  return (
    <div className="h-48 w-full rounded-xl border">
      <LogTable columns={[{ label: "Time" }]} rows={[]} clearHref="#" />
    </div>
  )
}
