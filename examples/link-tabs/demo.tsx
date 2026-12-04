import { LinkTabs } from "@/components/opngw/link-tabs"

export default function LinkTabsDemo() {
  return (
    <div className="w-full pt-2">
      <LinkTabs
        value="deployments"
        label="Application"
        tabs={[
          { value: "overview", label: "Overview", href: "#" },
          { value: "deployments", label: "Deployments", href: "#", badge: 3 },
          { value: "logs", label: "Logs", href: "#" },
          { value: "settings", label: "Settings", href: "#" },
        ]}
      />
    </div>
  )
}
