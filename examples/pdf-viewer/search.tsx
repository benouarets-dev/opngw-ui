"use client"

import { PdfViewer } from "@/components/opngw/pdf-viewer"

/** Text search: ⌘F (Ctrl+F) inside the viewer, Enter and Shift+Enter for the next and previous match. */
export default function PdfViewerSearch() {
  return (
    <PdfViewer
      src="/examples/quarterly-report.pdf"
      title="Quarterly report Q4 2026.pdf"
      thumbnails={false}
      className="w-full"
      viewportClassName="h-[30rem]"
    />
  )
}
