import { WorkReportSummary } from "@/components/opngw/work-report"
import { employees, jobs, photos } from "@/examples/trades"

// A fictional signature stroke as an SVG data URL.
const signature = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80"><path d="M10 55c20-30 30-40 38-20s6 30 18 5 20-35 26-10 10 25 24 0 18-20 30 5 16 15 34-10 20-10 30 0" fill="none" stroke="#1f2937" stroke-width="2.5" stroke-linecap="round"/></svg>'
)}`

/**
 * The submitted report as the office sees it: people with hours and the total, work done,
 * materials, photos, notes and the customer's signature, read-only.
 */
export default function WorkReportSummaryExample() {
  return (
    <WorkReportSummary
      job={jobs[0]!}
      people={employees}
      report={{
        jobId: jobs[0]!.id,
        date: "2026-12-08",
        workers: [
          { resourceId: "jonas", hours: 7.5 },
          { resourceId: "deniz", hours: 6 },
        ],
        activities: [
          "Old supply lines removed",
          "Supply lines replaced, pressure test 10 bar",
          "Wall openings closed",
        ],
        materials: [
          { id: "m-1", name: "Multilayer pipe 16×2", quantity: 18, unit: "m" },
          {
            id: "m-2",
            name: "Press fitting elbow 16",
            quantity: 9,
            unit: "pcs",
          },
        ],
        photos: photos
          .slice(2, 4)
          .map(({ id, src, alt }) => ({ id, src, alt })),
        notes: "Tiling starts on Thursday; the customer keeps the old tap.",
        signature: {
          dataUrl: signature,
          name: "Petra Lindner",
          signedAt: "2026-12-08T16:40",
        },
      }}
      className="w-full max-w-2xl"
    />
  )
}
