"use client"

import * as React from "react"

import { PdfViewer } from "@/components/opngw/pdf-viewer"
import {
  stampSignedPdf,
  type SignatureImage,
} from "@/components/opngw/signed-pdf"
import { Button } from "@/components/ui/button"
import {
  SAMPLE_ENVELOPE,
  SAMPLE_PDF,
  SAMPLE_PDF_NAME,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

/** A typed signature as a PNG, made in the browser for the example. */
function typed(text: string, color: string): SignatureImage {
  const canvas = document.createElement("canvas")
  canvas.width = 360
  canvas.height = 90
  const ctx = canvas.getContext("2d")!
  ctx.font = "italic 48px 'Snell Roundhand', 'Segoe Script', cursive"
  ctx.fillStyle = color
  ctx.textBaseline = "middle"
  ctx.fillText(text, 12, 45)
  return {
    kind: "typed",
    dataUrl: canvas.toDataURL("image/png"),
    width: 360,
    height: 90,
    text,
  }
}

/**
 * `stampSignedPdf` on the sample agreement with values for both signers: the stamped pages and
 * the appended audit certificate, shown in the PDF viewer.
 */
export default function SignedPdfDemo() {
  const [url, setUrl] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const stamp = async () => {
    setBusy(true)
    const maya = typed("Maya Fischer", "#1d4ed8")
    const daniel = typed("Daniel Okafor", "#111827")
    const mi = typed("MF", "#1d4ed8")
    const di = typed("DO", "#111827")
    const signatures: Record<string, SignatureImage> = {
      "f-sig-p": maya,
      "f-sig-c": daniel,
    }
    for (const page of [1, 2, 3]) {
      signatures[`f-ini-p${page}`] = mi
      signatures[`f-ini-c${page}`] = di
    }
    const bytes = new Uint8Array(await (await fetch(SAMPLE_PDF)).arrayBuffer())
    const at = "2026-12-05T10:00:00Z"
    const signed = await stampSignedPdf(
      bytes,
      SAMPLE_TEMPLATE,
      {
        "f-plan": "Premium (24x7)",
        "f-billing": "billing@acme.example",
        "f-schedules": true,
        "f-name-p": "Maya Fischer",
        "f-date-p": "2026-12-05",
        "f-name-c": "Daniel Okafor",
        "f-date-c": "2026-12-05",
      },
      signatures,
      {
        envelopeId: SAMPLE_ENVELOPE.id,
        title: SAMPLE_ENVELOPE.title,
        documentName: SAMPLE_PDF_NAME,
        sender: SAMPLE_ENVELOPE.sender,
        recipients: SAMPLE_ENVELOPE.recipients.map((r) =>
          r.role === "signer" ? { ...r, signedAt: at, ip: "203.0.113.24" } : r
        ),
        events: [
          ...SAMPLE_ENVELOPE.events,
          {
            id: "x1",
            action: "signed",
            at,
            actor: {
              name: "Maya Fischer",
              email: "maya.fischer@northwind.example",
            },
            ip: "203.0.113.24",
          },
          {
            id: "x2",
            action: "signed",
            at,
            actor: {
              name: "Daniel Okafor",
              email: "daniel.okafor@acme.example",
            },
            ip: "198.51.100.61",
          },
          { id: "x3", action: "completed", at },
        ],
      }
    )
    setUrl(
      URL.createObjectURL(
        new Blob([signed.slice().buffer], { type: "application/pdf" })
      )
    )
    setBusy(false)
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <div>
        <Button onClick={stamp} disabled={busy}>
          {busy ? "Stamping…" : "Stamp the sample agreement"}
        </Button>
      </div>
      {url && (
        <PdfViewer
          key={url}
          src={url}
          title="Service agreement (signed).pdf"
          badge="Signed"
          initialPage={3}
          viewportClassName="h-[36rem]"
        />
      )}
    </div>
  )
}
