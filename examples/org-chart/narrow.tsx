import { OrgChart } from "@/components/opngw/org-chart"
import { PEOPLE } from "@/examples/agents"

/**
 * In a narrow container (a sidebar, a phone) the chart becomes an indented list of the same
 * tree, with the same keys; the engineering team starts folded.
 */
export default function OrgChartNarrow() {
  return (
    <OrgChart
      people={PEOPLE}
      defaultCollapsed={["forge"]}
      className="w-full max-w-sm"
    />
  )
}
