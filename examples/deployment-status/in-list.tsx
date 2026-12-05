import { DeploymentDot } from "@/components/opngw/deployment-status"

const rows = [
  { id: "d_91", status: "rolling_out", label: "Rolling out", ago: "now" },
  { id: "d_90", status: "succeeded", label: "Succeeded", ago: "2h" },
  { id: "d_89", status: "failed", label: "Failed", ago: "5h" },
  { id: "d_88", status: "superseded", label: "Superseded", ago: "1d" },
] as const

/** Dots in a dense deployment list; the label is a tooltip and read by screen readers. */
export default function DeploymentStatusInList() {
  return (
    <ul className="w-full max-w-sm divide-y rounded-lg border text-sm">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center gap-3 px-3 py-2">
          <DeploymentDot status={row.status} label={row.label} />
          <code className="font-mono text-xs">{row.id}</code>
          <span className="ml-auto text-xs text-muted-foreground">
            {row.ago}
          </span>
        </li>
      ))}
    </ul>
  )
}
