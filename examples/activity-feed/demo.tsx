import { ActivityFeed } from "@/components/opngw/activity-feed"
import { activity } from "@/examples/gaps"

export default function ActivityFeedDemo() {
  return <ActivityFeed days={activity} className="w-full max-w-xl" />
}
