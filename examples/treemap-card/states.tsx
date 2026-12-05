"use client"

import { TreemapCard } from "@/components/opngw/treemap-card"

import { buckets } from "../dashboards"

const labels = {
  empty: "Keine Daten",
  item: "Bucket",
  value: "Belegt",
  share: "Anteil",
  viewTable: "Als Tabelle",
  viewChart: "Als Diagramm",
  loading: "Diagramm wird geladen",
  summary: "{title}: {total} insgesamt. {items}",
}

/**
 * German labels and numbers: storage in GB with a decimal comma, then the same card while its
 * data loads and after it failed to load.
 */
export default function TreemapCardStates() {
  const format = new Intl.NumberFormat("de", { maximumFractionDigits: 1 })
  return (
    <div className="grid w-full max-w-3xl gap-4">
      <TreemapCard
        title="Speicher"
        description="450 GB in 7 Buckets"
        data={buckets.map((b) => ({ ...b, value: b.value + 0.4 }))}
        locale="de"
        formatValue={(v) => `${format.format(v)} GB`}
        labels={labels}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TreemapCard title="Speicher" data={[]} loading labels={labels} />
        <TreemapCard
          title="Speicher"
          data={[]}
          error="Die Belegung konnte nicht geladen werden."
          labels={labels}
        />
      </div>
    </div>
  )
}
