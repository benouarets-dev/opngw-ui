import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"

/** A row of figures under the description (an overview page). */
export default function PageHeaderWithStats() {
  return (
    <div className="w-full">
      <PageHeader
        title="Overview"
        description="Everything running in acme-production."
        stats={[
          { label: "Applications", value: "12", hint: "3 deploying" },
          {
            label: "Requests (24 h)",
            value: "8.4M",
            hint: "+12 % vs. yesterday",
          },
          {
            label: "Error rate",
            value: "0.21 %",
            hint: "Below the 1 % budget",
          },
          { label: "Spend (MTD)", value: "€184", hint: "of €250 limit" },
        ]}
      >
        <Button>New application</Button>
      </PageHeader>
    </div>
  )
}
