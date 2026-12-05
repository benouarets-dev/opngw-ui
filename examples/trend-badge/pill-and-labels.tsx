import { TrendBadge } from "@/components/opngw/trend-badge"

const DE = {
  up: "Gestiegen",
  down: "Gesunken",
  flat: "Unverändert",
  better: "besser",
  worse: "schlechter",
}

/**
 * The `pill` variant in German: costs falling are good, latency rising is bad, a neutral
 * `goodDirection="none"` for figures without a verdict.
 */
export default function TrendBadgePillAndLabels() {
  return (
    <dl className="grid grid-cols-[auto_auto] items-center gap-x-6 gap-y-3 text-sm">
      <dt className="text-muted-foreground">Kosten</dt>
      <dd>
        <TrendBadge
          variant="pill"
          value="−8,4 %"
          direction="down"
          goodDirection="down"
          labels={DE}
        />
      </dd>
      <dt className="text-muted-foreground">p95-Latenz</dt>
      <dd>
        <TrendBadge
          variant="pill"
          value="+32 ms"
          direction="up"
          goodDirection="down"
          labels={DE}
        />
      </dd>
      <dt className="text-muted-foreground">Deployments</dt>
      <dd>
        <TrendBadge
          variant="pill"
          value="+3"
          direction="up"
          goodDirection="none"
          labels={DE}
        />
      </dd>
      <dt className="text-muted-foreground">Fehlerquote</dt>
      <dd>
        <TrendBadge variant="pill" value="0 %" direction="flat" labels={DE} />
      </dd>
    </dl>
  )
}
