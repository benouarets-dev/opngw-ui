import { CrmTimeline } from "@/components/opngw/crm-timeline"
import { activitiesOf, FEATURED, NOW, USERS } from "@/examples/crm"

/** Read-only and compact, filtered to calls and meetings at first: the deal's timeline in a side panel. */
export default function CrmTimelineCompact() {
  return (
    <CrmTimeline
      className="w-full max-w-md"
      activities={activitiesOf({ companyId: FEATURED.company.id }).slice(0, 20)}
      users={USERS}
      now={NOW}
      composer="none"
      density="compact"
      defaultFilter={["call", "meeting"]}
      locale="de-DE"
    />
  )
}
