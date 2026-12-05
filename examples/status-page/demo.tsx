"use client"

import { StatusPage } from "@/components/opngw/status-page"

import { NOW, incidents, maintenances, statusComponents } from "../page-kit"

/** A public status page: overall banner, maintenance, incidents, uptime and subscribe. */
export default function StatusPageDemo() {
  return (
    <StatusPage
      className="w-full max-w-3xl"
      components={statusComponents}
      incidents={incidents}
      maintenances={maintenances}
      updatedAt={new Date(NOW).toISOString()}
      onSubscribe={() => {}}
    />
  )
}
