"use client"

import { SiteDocumentation } from "@/components/opngw/site-documentation"
import { defects, photos } from "@/examples/trades"

/** Filter by tag, open a photo, annotate it with arrows, circles and text, and track defects. */
export default function SiteDocumentationDemo() {
  return (
    <SiteDocumentation
      photos={photos}
      defects={defects}
      author="Jonas Kraus"
      className="w-full"
    />
  )
}
