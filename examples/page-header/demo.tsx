import { PageHeader } from "@/components/opngw/page-header"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"

export default function PageHeaderDemo() {
  return (
    <div className="w-full">
      <PageHeader
        title="shop"
        badge={<StatusBadge tone="success">Live</StatusBadge>}
        description="Next.js storefront with an API and a nightly workflow."
        docs="https://opngw.com/docs"
        meta={
          <>
            <span>production</span>
            <span>Created 3 days ago</span>
            <span className="font-mono text-xs">app_8f2k1c</span>
          </>
        }
      >
        <Button variant="outline">Logs</Button>
        <Button>Deploy</Button>
      </PageHeader>
    </div>
  )
}
