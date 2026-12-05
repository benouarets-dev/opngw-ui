import { LiveIndicator } from "@/components/opngw/live-indicator"

/** The three connection states with the default labels. */
export default function LiveIndicatorDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <LiveIndicator state="connected" />
      <LiveIndicator state="connecting" />
      <LiveIndicator state="offline" />
    </div>
  )
}
