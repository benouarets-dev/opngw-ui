"use client"

import { CronEditor } from "@/components/opngw/cron-editor"

export default function CronEditorDemo() {
  return (
    <CronEditor
      defaultValue="0 9 * * 1-5"
      now={new Date("2026-12-05T08:00:00Z")}
      className="w-full max-w-md"
    />
  )
}
