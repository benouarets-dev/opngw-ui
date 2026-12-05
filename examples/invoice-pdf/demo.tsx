"use client"

import * as React from "react"

import {
  fetchDocumentFonts,
  renderBusinessDocument,
} from "@/components/opngw/invoice-pdf"
import { PdfViewer } from "@/components/opngw/pdf-viewer"
import { LONG_INVOICE } from "@/examples/business"

/** A blob URL of the rendered sample, made once the first viewer subscribes. */
function pdfStore(render: () => Promise<Uint8Array>) {
  let url: string | undefined
  let started = false
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => url,
    subscribe(listener: () => void) {
      listeners.add(listener)
      if (!started) {
        started = true
        void render().then((bytes) => {
          url = URL.createObjectURL(
            new Blob([bytes as BlobPart], { type: "application/pdf" })
          )
          for (const l of listeners) l()
        })
      }
      return () => listeners.delete(listener)
    },
  }
}

const store = pdfStore(async () =>
  renderBusinessDocument(LONG_INVOICE, {
    fonts: await fetchDocumentFonts().catch(() => undefined),
  })
)

/**
 * `renderBusinessDocument` turns an invoice with 40 positions into a multi-page DIN 5008 PDF in the
 * Modern template: letterhead on every page, repeated table header with Übertrag, totals per VAT
 * rate, Skonto, GiroCode and the embedded ZUGFeRD XML.
 */
export default function InvoicePdfDemo() {
  const src = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => undefined
  )
  return src ? (
    <PdfViewer
      src={src}
      title="Rechnung RE-2026-0044.pdf"
      className="w-full"
      viewportClassName="h-[40rem]"
    />
  ) : (
    <div className="flex h-[40rem] w-full items-center justify-center rounded-lg border text-sm text-muted-foreground">
      Rendering…
    </div>
  )
}
