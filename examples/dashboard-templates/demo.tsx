"use client"

import * as React from "react"

import {
  type DashboardTemplate,
  TemplateGallery,
} from "@/components/opngw/dashboard-templates"

/** The template gallery: filter by category, search, start from a template or blank. */
export default function DashboardTemplatesDemo() {
  const [picked, setPicked] = React.useState<
    DashboardTemplate | null | undefined
  >()
  return (
    <div className="flex w-full max-w-5xl flex-col gap-3">
      <TemplateGallery onSelect={setPicked} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {picked === undefined
          ? "Pick a template."
          : picked === null
            ? "Blank dashboard created."
            : `Created “${picked.title}” with ${picked.widgets.length} widgets.`}
      </p>
    </div>
  )
}
