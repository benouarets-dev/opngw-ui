import { Breadcrumbs } from "@/components/opngw/breadcrumbs"
import { LinkTabs } from "@/components/opngw/link-tabs"
import { PageHeader } from "@/components/opngw/page-header"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"

/** Breadcrumbs above, actions on the right and link tabs at the bottom (a resource page). */
export default function PageHeaderWithTabs() {
  return (
    <div className="w-full">
      <PageHeader
        title="api"
        badge={<StatusBadge tone="success">Ready</StatusBadge>}
        description="REST API on Workers, deployed from main."
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "acme", href: "#acme" },
              { label: "Applications", href: "#apps" },
              { label: "api" },
            ]}
          />
        }
        tabs={
          <LinkTabs
            value="overview"
            label="Application"
            tabs={[
              { value: "overview", label: "Overview", href: "#" },
              {
                value: "deployments",
                label: "Deployments",
                href: "#",
                badge: 3,
              },
              { value: "logs", label: "Logs", href: "#" },
              { value: "settings", label: "Settings", href: "#" },
            ]}
          />
        }
      >
        <Button variant="outline">Visit</Button>
        <Button>Redeploy</Button>
      </PageHeader>
    </div>
  )
}
