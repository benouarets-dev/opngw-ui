"use client"

import * as React from "react"

import { PdfViewer } from "@/components/opngw/pdf-viewer"
import {
  type SignatureImage,
  stampSignedPdf,
} from "@/components/opngw/signed-pdf"
import { Button } from "@/components/ui/button"
import {
  SAMPLE_ENVELOPE,
  SAMPLE_PDF,
  SAMPLE_PDF_NAME,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

/** A typed signature as a PNG, made in the browser for the example. */
function typed(text: string): SignatureImage {
  const canvas = document.createElement("canvas")
  canvas.width = 360
  canvas.height = 90
  const ctx = canvas.getContext("2d")!
  ctx.font = "italic 48px 'Snell Roundhand', 'Segoe Script', cursive"
  ctx.fillStyle = "#1d4ed8"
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

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(iso)) + " UTC"

/**
 * A declined envelope with a German certificate: only Maya signed, Daniel declined, so his
 * fields stay empty and the audit trail ends with the decline. Dates via `formatTime`.
 */
export default function SignedPdfDeclinedGerman() {
  const [url, setUrl] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const stamp = async () => {
    setBusy(true)
    const maya = typed("Maya Fischer")
    const initials = typed("MF")
    const signatures: Record<string, SignatureImage> = { "f-sig-p": maya }
    for (const page of [1, 2, 3]) signatures[`f-ini-p${page}`] = initials
    const bytes = new Uint8Array(await (await fetch(SAMPLE_PDF)).arrayBuffer())
    const at = "2026-12-05T10:00:00Z"
    const signed = await stampSignedPdf(
      bytes,
      SAMPLE_TEMPLATE,
      { "f-name-p": "Maya Fischer", "f-date-p": "05.12.2026" },
      signatures,
      {
        envelopeId: SAMPLE_ENVELOPE.id,
        title: SAMPLE_ENVELOPE.title,
        documentName: SAMPLE_PDF_NAME,
        sender: SAMPLE_ENVELOPE.sender,
        recipients: SAMPLE_ENVELOPE.recipients.map((r, i) =>
          i === 0 ? { ...r, signedAt: at, ip: "203.0.113.24" } : r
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
            action: "declined",
            at: "2026-12-05T11:20:00Z",
            actor: {
              name: "Daniel Okafor",
              email: "daniel.okafor@acme.example",
            },
            ip: "198.51.100.61",
          },
        ],
      },
      {
        formatTime,
        labels: {
          title: "Abschlusszertifikat",
          subtitle: "Prüfpfad des elektronischen Signaturvorgangs",
          envelope: "Umschlag",
          document: "Dokument",
          pages: "Seiten",
          hash: "SHA-256 des Originaldokuments",
          sender: "Absender",
          completed: "Abgeschlossen",
          signers: "Empfänger",
          role: {
            signer: "Unterzeichner",
            approver: "Genehmiger",
            viewer: "Betrachter",
            cc: "Erhält eine Kopie",
          },
          signedAt: "Unterschrieben",
          notSigned: "Nicht unterschrieben",
          ip: "IP",
          events: "Ereignisse",
          actions: {
            created: "Umschlag erstellt",
            sent: "Zur Unterschrift gesendet",
            opened: "Geöffnet",
            signed: "Unterschrieben",
            approved: "Genehmigt",
            declined: "Abgelehnt",
            reminded: "Erinnerung gesendet",
            resent: "Erneut gesendet",
            completed: "Abgeschlossen",
            voided: "Storniert",
            expired: "Abgelaufen",
          },
          notice:
            "Einfache elektronische Signatur (eIDAS Art. 3 Nr. 10). Dieses Zertifikat dokumentiert den Ablauf; es ersetzt keine qualifizierte Signatur.",
          attachment: "Anhang: {name}",
          page: "Seite {n} von {count}",
        },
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
          {busy ? "Wird gestempelt…" : "Abgelehnten Umschlag stempeln"}
        </Button>
      </div>
      {url && (
        <PdfViewer
          key={url}
          src={url}
          title="Dienstleistungsvertrag (abgelehnt).pdf"
          badge="Abgelehnt"
          initialPage={4}
          viewportClassName="h-[36rem]"
        />
      )}
    </div>
  )
}
