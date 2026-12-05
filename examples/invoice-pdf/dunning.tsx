"use client"

import * as React from "react"

import {
  fetchDocumentFonts,
  renderBusinessDocument,
} from "@/components/opngw/invoice-pdf"
import { PdfViewer } from "@/components/opngw/pdf-viewer"
import { SAMPLE_DUNNING } from "@/examples/business"

let url: string | undefined
let started = false
const listeners = new Set<() => void>()

/** Renders the reminder once, when the first viewer subscribes. */
function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!started) {
    started = true
    void (async () => {
      const bytes = await renderBusinessDocument(SAMPLE_DUNNING, {
        fonts: await fetchDocumentFonts().catch(() => undefined),
      })
      url = URL.createObjectURL(
        new Blob([bytes as BlobPart], { type: "application/pdf" })
      )
      for (const l of listeners) l()
    })()
  }
  return () => listeners.delete(listener)
}

/**
 * A first payment reminder (Zahlungserinnerung) derived from an overdue invoice: a single DIN 5008
 * page in German with the original invoice, the open amount and a new due date.
 */
export default function InvoicePdfDunning() {
  const src = React.useSyncExternalStore(
    subscribe,
    () => url,
    () => undefined
  )
  return src ? (
    <PdfViewer
      src={src}
      title="Zahlungserinnerung MA-2026-0002.pdf"
      className="w-full"
      viewportClassName="h-[40rem]"
    />
  ) : (
    <div className="flex h-[40rem] w-full items-center justify-center rounded-lg border text-sm text-muted-foreground">
      Rendering…
    </div>
  )
}
