"use client"

import * as React from "react"

import { DrilldownPie } from "@/components/opngw/drilldown-pie"

/** Controlled path with more than five slices (the rest fold into "Other"). */
export default function DrilldownPieControlled() {
  const [path, setPath] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <DrilldownPie
        title="Storage by bucket"
        path={path}
        onPathChange={setPath}
        formatValue={(v) => `${v} GB`}
        data={[
          {
            key: "media",
            label: "media",
            children: [
              { key: "img", label: "images", value: 420 },
              { key: "vid", label: "videos", value: 880 },
            ],
          },
          { key: "backups", label: "backups", value: 640 },
          { key: "logs", label: "logs", value: 210 },
          { key: "exports", label: "exports", value: 90 },
          { key: "tmp", label: "tmp", value: 40 },
          { key: "cache", label: "cache", value: 30 },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        Path: {path.join(" / ") || "(root)"}
      </p>
    </div>
  )
}
