"use client"

import { StatusPage } from "@/components/opngw/status-page"

import { statusComponents } from "../page-kit"

/** Everything operational, without uptime bars: a compact status widget. */
export default function StatusPageAllGood() {
  return (
    <StatusPage
      className="w-full max-w-xl"
      showUptime={false}
      components={statusComponents.map((c) => ({
        ...c,
        status: "operational",
      }))}
    />
  )
}
