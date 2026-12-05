"use client"

import { CronEditor } from "@/components/opngw/cron-editor"

/**
 * German labels, `de-DE` dates for the next runs and the presets of a backup job instead of
 * the defaults; the expression starts on the first of each month.
 */
export default function CronEditorGerman() {
  return (
    <CronEditor
      defaultValue="30 2 1 * *"
      now={new Date("2026-12-05T08:00:00Z")}
      locale="de-DE"
      presets={[
        { label: "Jede Nacht um 2:30", value: "30 2 * * *" },
        { label: "Sonntags um 3:00", value: "0 3 * * 0" },
        { label: "Am Monatsersten", value: "30 2 1 * *" },
      ]}
      labels={{
        expression: "Zeitplan (cron)",
        fields: ["Minute", "Stunde", "Tag", "Monat", "Wochentag"],
        invalid: "Kein gültiger Cron-Ausdruck: fünf Felder, z. B. 0 7 * * 1-5",
        next: "Nächste Ausführungen",
        utc: "UTC",
      }}
      className="w-full max-w-md"
    />
  )
}
