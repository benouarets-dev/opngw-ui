"use client"

import { DocumentEditor } from "@/components/opngw/document-editor"
import { SAMPLE_LETTER } from "@/examples/documents"

/** A business letter on US Letter paper with one-inch margins, Georgia and a letterhead. */
export default function DocumentEditorLetter() {
  return (
    <DocumentEditor
      defaultValue={SAMPLE_LETTER}
      defaultPageSize="letter"
      defaultMargins={{ top: 72, right: 72, bottom: 72, left: 72 }}
      defaultZoom="fit"
      fontFamily="Georgia, 'Times New Roman', serif"
      fontSize={11}
      header={
        <span className="font-semibold tracking-[0.2em] uppercase">
          Northwind Goods
        </span>
      }
      footer={false}
      className="h-[44rem] w-full"
    />
  )
}
