"use client"

import { PdfViewer } from "@/components/opngw/pdf-viewer"

/** A three-page report: thumbnails, page field, zoom, rotation and full screen. */
export default function PdfViewerDemo() {
  return (
    <PdfViewer
      src="/examples/quarterly-report.pdf"
      title="Quarterly report Q4 2026.pdf"
      badge="Final"
      className="w-full"
      viewportClassName="h-[36rem]"
    />
  )
}
