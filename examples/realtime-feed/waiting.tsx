import { RealtimeFeed } from "@/components/opngw/realtime-feed"

import { NOW } from "../analytics"

/**
 * No visitors yet and the stream offline, in German: the empty feed waits, the minute chart is
 * flat and the live indicator says the connection is lost.
 */
export default function RealtimeFeedWaiting() {
  return (
    <RealtimeFeed
      className="w-full"
      visits={[]}
      now={NOW}
      liveState="offline"
      locale="de"
      labels={{
        activeVisitors: "Aktuelle Besucher",
        perMinute: "Seitenaufrufe pro Minute",
        chartSummary:
          "{total} Seitenaufrufe in den letzten {minutes} Minuten, höchstens {max} pro Minute",
        activePages: "Aktive Seiten",
        feed: "Letzte Aktivität",
        direct: "Direkt",
        empty: "Warte auf Besucher …",
        pageview: "Seitenaufruf",
        row: "{what} von {page} über {from}, {country}, {device}, {when}",
        desktop: "Desktop",
        mobile: "Mobil",
        tablet: "Tablet",
        minutesAgo: "−{minutes} Min.",
        now: "jetzt",
        visitors: "Besucher",
      }}
    />
  )
}
