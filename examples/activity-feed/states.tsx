import { ActivityFeed } from "@/components/opngw/activity-feed"

/** The loading skeleton and the empty state side by side. */
export default function ActivityFeedStates() {
  return (
    <div className="grid w-full max-w-3xl gap-8 sm:grid-cols-2">
      <ActivityFeed days={[]} loading />
      <ActivityFeed
        days={[{ label: "Today", events: [] }]}
        empty="Nothing happened in this project yet."
      />
    </div>
  )
}
