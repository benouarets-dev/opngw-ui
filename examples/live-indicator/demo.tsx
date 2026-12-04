import { LiveIndicator } from "@/components/opngw/live-indicator"

export default function LiveIndicatorDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <LiveIndicator state="connected" />
      <LiveIndicator state="connecting" />
      <LiveIndicator state="offline" />
    </div>
  )
}
