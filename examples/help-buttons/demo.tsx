"use client"

import { HelpButtons } from "@/components/opngw/help-buttons"

export default function HelpButtonsDemo() {
  return (
    <div className="flex items-center gap-1.5">
      <HelpButtons docsUrl="https://opngw.com/docs" />
    </div>
  )
}
