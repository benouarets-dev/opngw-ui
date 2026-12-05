"use client"

import { DocumentEditor } from "@/components/opngw/document-editor"
import { SAMPLE_REPORT } from "@/examples/documents"

/** Upload hook for the demo: the picked file is shown from a local object URL. */
async function upload(file: File) {
  return URL.createObjectURL(file)
}

/**
 * A three-page report on A4 sheets: type, format and watch the text flow onto the next page.
 * ⌘Enter inserts a page break, ⌘F finds, ⌘H replaces, ⌘P prints the sheets.
 */
export default function DocumentEditorDemo() {
  return (
    <DocumentEditor
      defaultValue={SAMPLE_REPORT}
      defaultZoom="fit"
      onUploadImage={upload}
      header={({ page }) =>
        page > 1 ? (
          <>
            <span>Platform review, autumn 2026</span>
            <span>Infrastructure team</span>
          </>
        ) : null
      }
      className="h-[44rem] w-full"
    />
  )
}
