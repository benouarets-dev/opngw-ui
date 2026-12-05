"use client"

import { MasterDetail } from "@/components/opngw/master-detail"
import { StatusBadge } from "@/components/opngw/status-badge"

import { projects } from "../page-kit"

const TONE = { ready: "success", building: "info", error: "danger" } as const

/** Projects on the left, the selected one on the right; on phones one at a time. */
export default function MasterDetailDemo() {
  return (
    <MasterDetail
      className="h-96 w-full"
      defaultSelected="p1"
      items={projects.map((p) => ({
        id: p.id,
        title: p.name,
        subtitle: p.description,
        meta: <StatusBadge tone={TONE[p.status]}>{p.status}</StatusBadge>,
      }))}
      renderDetail={(id) => {
        const p = projects.find((x) => x.id === id)!
        return (
          <div className="flex flex-col gap-2 p-6">
            <h2 className="text-xl font-semibold">{p.name}</h2>
            <p className="text-sm text-muted-foreground">{p.description}</p>
            <p className="text-sm">Region: {p.region}</p>
          </div>
        )
      }}
    />
  )
}
