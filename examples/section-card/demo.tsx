import { SectionCard } from "@/components/opngw/section-card"
import { StatusBadge } from "@/components/opngw/status-badge"

export default function SectionCardDemo() {
  const domains = [
    { host: "shop.example.com", tone: "success" as const, state: "Valid" },
    { host: "api.example.com", tone: "warning" as const, state: "Renewing" },
  ]
  return (
    <SectionCard
      className="w-full max-w-lg"
      title="Domains"
      description="Hosts that route to this application."
      href="#"
      hrefLabel="All domains"
      flush
    >
      <ul className="divide-y">
        {domains.map((d) => (
          <li
            key={d.host}
            className="flex items-center justify-between px-4 py-3"
          >
            <span className="font-mono text-xs">{d.host}</span>
            <StatusBadge tone={d.tone}>{d.state}</StatusBadge>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
