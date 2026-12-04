import { LogFooter, LogTable } from "@/components/opngw/log-table"

const ROWS = [
  { at: "12:00:00", status: 200, method: "GET", path: "/", tone: "success" },
  {
    at: "11:59:13",
    status: 404,
    method: "GET",
    path: "/favicon.png",
    tone: "warning",
  },
  {
    at: "11:58:26",
    status: 500,
    method: "POST",
    path: "/api/checkout",
    tone: "danger",
  },
  {
    at: "11:57:39",
    status: 304,
    method: "GET",
    path: "/assets/app.js",
    tone: "success",
  },
] as const

export default function LogTableDemo() {
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      <LogTable
        columns={[
          { label: "Time" },
          { label: "Status", align: "right" },
          { label: "Method" },
          { label: "Path", className: "max-w-60" },
        ]}
        rows={ROWS.map((r, i) => ({
          key: String(i),
          tone: r.tone,
          toneLabel: String(r.status),
          cells: [r.at, r.status, r.method, r.path],
        }))}
      />
      <div className="flex items-center justify-between gap-2 border-t px-3 py-1.5 font-mono text-xs text-muted-foreground">
        <LogFooter shown="4" olderHref="#" />
      </div>
    </div>
  )
}
