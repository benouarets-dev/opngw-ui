"use client"

import { SignaturePad } from "@/components/opngw/signature-pad"
import { WorkReport } from "@/components/opngw/work-report"
import { employees, jobs, photos } from "@/examples/trades"

/** Fill in hours and the work done, let the customer sign, then submit to see the summary. */
export default function WorkReportDemo() {
  return (
    <WorkReport
      job={jobs[0]!}
      people={employees}
      defaultValue={{
        date: "2026-12-08",
        workers: [
          { resourceId: "jonas", hours: 7.5 },
          { resourceId: "deniz", hours: 7.5 },
        ],
        activities: ["Supply lines replaced, pressure test 10 bar"],
        materials: [
          { id: "m-1", name: "Multilayer pipe 16×2", quantity: 18, unit: "m" },
        ],
        photos: photos
          .slice(2, 4)
          .map(({ id, src, alt }) => ({ id, src, alt })),
      }}
      signature={({ name, onSign, onCancel }) => (
        <SignaturePad
          name={name}
          modes={["draw", "type"]}
          onAdopt={(image) => onSign(image.dataUrl)}
          onCancel={onCancel}
        />
      )}
      className="w-full max-w-2xl"
    />
  )
}
