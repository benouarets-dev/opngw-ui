"use client"

import * as React from "react"

import {
  PageSkeleton,
  type PageSkeletonType,
} from "@/components/opngw/page-skeletons"
import { Button } from "@/components/ui/button"

const TYPES: PageSkeletonType[] = [
  "list",
  "table",
  "detail",
  "dashboard",
  "settings",
  "form",
  "cards",
  "split",
]

/** Every page type: pick one to see its skeleton. */
export default function PageSkeletonsAll() {
  const [type, setType] = React.useState<PageSkeletonType>("list")
  return (
    <div className="flex w-full flex-col gap-4">
      <div role="group" aria-label="Page type" className="flex flex-wrap gap-1">
        {TYPES.map((t) => (
          <Button
            key={t}
            size="xs"
            variant={t === type ? "default" : "outline"}
            aria-pressed={t === type}
            onClick={() => setType(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <PageSkeleton type={type} rows={5} />
    </div>
  )
}
