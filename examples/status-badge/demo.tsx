import { StatusBadge } from "@/components/opngw/status-badge"

export default function StatusBadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge tone="success">Live</StatusBadge>
      <StatusBadge tone="warning" pulse>
        Building
      </StatusBadge>
      <StatusBadge tone="danger">Failed</StatusBadge>
      <StatusBadge tone="info">Queued</StatusBadge>
      <StatusBadge tone="neutral">Sleeping</StatusBadge>
    </div>
  )
}
