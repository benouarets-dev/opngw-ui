import { SprintHeader } from "@/components/opngw/sprint-header"
import { Button } from "@/components/ui/button"

export default function SprintHeaderDemo() {
  return (
    <SprintHeader
      name="WEB Sprint 14"
      dates="Dec 2 – Dec 13"
      remaining="6 days left"
      goal="Customers can pay with a saved card, and search forgives typos."
      progress={{ todo: 6, inProgress: 15, done: 8 }}
      actions={<Button variant="outline">Complete sprint</Button>}
      className="w-full"
    />
  )
}
