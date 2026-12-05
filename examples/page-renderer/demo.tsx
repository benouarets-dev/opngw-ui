"use client"

import { PageRenderer } from "@/components/opngw/page-renderer"
import { PRODUCT_PAGE } from "@/examples/sections"

/** A product launch page rendered from a JSON list of sections (type + props). */
export default function PageRendererDemo() {
  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <PageRenderer sections={PRODUCT_PAGE} />
    </div>
  )
}
