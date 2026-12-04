import { StatusDot } from "@/components/opngw/status-badge"

/** `StatusDot` alone, for dense lists and cards. */
export default function StatusBadgeDots() {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      <li className="flex items-center gap-2">
        <StatusDot tone="success" /> runner-fsn1-01
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="warning" pulse /> runner-fsn1-02
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="neutral" /> runner-nbg1-01
      </li>
    </ul>
  )
}
