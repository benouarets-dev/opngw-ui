import { StatusBadge, StatusDot } from "@/components/opngw/status-badge"

/** `icon` swaps the dot for the tone's icon; a lone `StatusDot` gets a `label` for screen readers. */
export default function StatusBadgeIcons() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="success" icon>
          Healthy
        </StatusBadge>
        <StatusBadge tone="warning" icon>
          Degraded
        </StatusBadge>
        <StatusBadge tone="danger" icon>
          Failed
        </StatusBadge>
        <StatusBadge tone="info" icon>
          Scheduled
        </StatusBadge>
        <StatusBadge tone="neutral" icon>
          Stopped
        </StatusBadge>
      </div>
      <p className="flex items-center gap-2 text-sm">
        <StatusDot tone="success" label="Online" /> runner-fsn1-01
      </p>
    </div>
  )
}
