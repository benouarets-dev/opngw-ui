import { OrgChart } from "@/components/opngw/org-chart"
import { PEOPLE } from "@/examples/agents"

/**
 * The whole company: the founder at the top, the operator and the twelve agents below with
 * their state. Drag to pan, Ctrl + wheel to zoom, arrow keys to move through the tree.
 */
export default function OrgChartDemo() {
  return <OrgChart people={PEOPLE} defaultSelected="forge" className="w-full" />
}
