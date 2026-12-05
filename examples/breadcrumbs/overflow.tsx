"use client"

import { Breadcrumbs } from "@/components/opngw/breadcrumbs"
import { trail } from "@/examples/standard"

/** All steps allowed, but the box is narrow: the middle collapses when it does not fit. */
export default function BreadcrumbsOverflow() {
  return (
    <div className="w-full max-w-xs resize-x overflow-hidden rounded-md border p-2">
      <Breadcrumbs items={trail} maxItems={10} />
    </div>
  )
}
