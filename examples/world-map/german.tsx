import { WorldMap } from "@/components/opngw/world-map"

import { queryAnalytics } from "../analytics"

const { countries } = queryAnalytics({
  range: "7d",
  filters: [],
  granularity: "day",
})

/**
 * Seven days in German on the server with Germany selected: country names, numbers and the
 * accessible summary follow `locale` and the labels.
 */
export default function WorldMapGerman() {
  return (
    <WorldMap
      className="w-full max-w-3xl"
      data={countries}
      selected={["DE"]}
      locale="de"
      labels={{
        metric: "Besucher",
        less: "Weniger",
        more: "Mehr",
        summary:
          "Karte der {metric} nach Land: {count} Länder, die meisten aus {top} ({topValue})",
        country: "{country}: {value} {metric}",
        noData: "Keine Daten",
      }}
    />
  )
}
