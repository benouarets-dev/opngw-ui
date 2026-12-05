import { Sparkline } from "@/components/opngw/sparkline"

const ROWS = [
  { name: "api-gateway", values: [42, 44, 41, 48, 52, 50, 57, 61] },
  { name: "auth", values: [12, 12, 13, 12, 11, 12, 12, 12] },
  { name: "billing", values: [8, 9, 14, 22, null, null, 19, 17] },
  { name: "search", values: [88, 84, 79, 76, 70, 66, 61, 58] },
]

/**
 * A trend column in a table, rendered on the server: a fixed 0 baseline for every row so the
 * lines compare, gaps where nothing was measured, the summary in German via `locale`.
 */
export default function SparklineInTable() {
  return (
    <table className="w-full max-w-md text-sm">
      <thead>
        <tr className="border-b text-left text-muted-foreground">
          <th className="py-2 font-medium">Dienst</th>
          <th className="py-2 font-medium">Anfragen/s (8 h)</th>
          <th className="py-2 text-right font-medium">Zuletzt</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.name} className="border-b last:border-0">
            <td className="py-2 font-mono text-xs">{row.name}</td>
            <td className="py-2">
              <Sparkline
                label={`${row.name}, Anfragen pro Sekunde`}
                values={row.values}
                min={0}
                max={100}
                kind="area"
                locale="de"
                labels={{
                  summary:
                    "{label}: {count} Werte, min. {min}, max. {max}, zuletzt {last}",
                  empty: "{label}: keine Daten",
                }}
              />
            </td>
            <td className="py-2 text-right tabular-nums">
              {row.values.at(-1)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
