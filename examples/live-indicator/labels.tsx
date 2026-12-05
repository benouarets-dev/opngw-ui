import { LiveIndicator } from "@/components/opngw/live-indicator"

/** All three states with German labels, as a page header would show them; rendered on the server. */
export default function LiveIndicatorLabels() {
  const labels = {
    connected: "Live",
    connecting: "Verbinde …",
    offline: "Getrennt",
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <LiveIndicator state="connected" labels={labels} />
      <LiveIndicator state="connecting" labels={labels} />
      <LiveIndicator state="offline" labels={labels} />
    </div>
  )
}
