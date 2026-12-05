import { ActivityFeed } from "@/components/opngw/activity-feed"
import { activity } from "@/examples/gaps"

/** A day-grouped audit log with people, system events and detail. */
export default function ActivityFeedDemo() {
  return <ActivityFeed days={activity} className="w-full max-w-xl" />
}
