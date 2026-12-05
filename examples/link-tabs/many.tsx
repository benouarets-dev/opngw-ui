import { LinkTabs } from "@/components/opngw/link-tabs"

const tabs = [
  "Overview",
  "Deployments",
  "Domains",
  "Environment",
  "Storage",
  "Logs",
  "Analytics",
  "Firewall",
  "Integrations",
  "Settings",
]

/** More tabs than fit: the row scrolls sideways without a visible scrollbar. */
export default function LinkTabsMany() {
  return (
    <div className="w-full max-w-md pt-2">
      <LinkTabs
        value="logs"
        label="Project"
        tabs={tabs.map((label) => ({
          value: label.toLowerCase(),
          label,
          href: "#",
          badge: label === "Firewall" ? 12 : undefined,
        }))}
      />
    </div>
  )
}
