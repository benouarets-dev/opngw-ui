import type { PDFDocument, PDFFont, PDFImage, PDFPage } from "pdf-lib"

/**
 * The shared model of the signing items and `stampSignedPdf`, which turns a document, its template
 * and the collected values into the signed PDF with an audit certificate page.
 *
 * Coordinates: every field sits on a page (1-based) at `x`/`y` with `width`/`height`, all in PDF
 * points (1/72 inch), measured from the top-left corner of the page's visible area (its crop box)
 * at rotation 0, y growing downwards. They do not depend on the zoom of any editor or viewer.
 *
 * Legal status: this produces a simple electronic signature (SES). It is not an advanced (AES) or
 * qualified electronic signature (QES): nobody verified the signers' identities and the
 * timestamps come from the application, not from a trusted timestamp authority. Legal validity
 * and a trusted timestamp or certificate need a trust service provider.
 */

/** The kinds of fields a template can hold. */
export type SigningFieldType =
  | "signature"
  | "initials"
  | "date"
  | "name"
  | "email"
  | "text"
  | "checkbox"
  | "radio"
  | "dropdown"
  | "attachment"
  | "stamp"

/** Every field type, in palette order. */
export const SIGNING_FIELD_TYPES: SigningFieldType[] = [
  "signature",
  "initials",
  "date",
  "name",
  "email",
  "text",
  "checkbox",
  "radio",
  "dropdown",
  "attachment",
  "stamp",
]

/** What a recipient does with the envelope: only signers and approvers fill fields. */
export type SigningRole = "signer" | "approver" | "viewer" | "cc"

/** A person who receives the envelope. */
export interface SigningRecipient {
  id: string
  name: string
  email: string
  role: SigningRole
  /** Any CSS colour; fields of this recipient are drawn in it. */
  color: string
  /** Optional code the recipient must enter before opening the document. */
  accessCode?: string
}

/** Size of a page in PDF points. */
export interface SigningPageSize {
  width: number
  height: number
}

/** How a text field's value is checked. */
export type SigningValidation = "none" | "email" | "number" | "regex"

/** One field on a page; see the module docs for the coordinate model. */
export interface SigningField {
  id: string
  type: SigningFieldType
  recipientId: string
  /** 1-based page number. */
  page: number
  x: number
  y: number
  width: number
  height: number
  required: boolean
  readOnly?: boolean
  /** Shown in the editor and as the signer's placeholder. */
  label?: string
  /** Initial value (text, choice, `"true"` for a checked box). */
  defaultValue?: string
  /** Choices of radio and dropdown fields. */
  options?: string[]
  validation?: SigningValidation
  /** Regular expression for `validation: "regex"`. */
  pattern?: string
  /** Font size in points; defaults to about 65 % of the field height, at most 11. */
  fontSize?: number
}

/** A prepared document: page sizes and fields. This is the JSON the field editor emits. */
export interface SigningTemplate {
  version: 1
  pages: SigningPageSize[]
  fields: SigningField[]
}

/** The value of a field: text and choices as strings, checkboxes as booleans. */
export type SigningValue = string | boolean

/** An adopted signature, initials or seal. */
export interface SignatureImage {
  kind: "drawn" | "typed" | "uploaded"
  /** PNG data URL, trimmed to the ink, transparent background. */
  dataUrl: string
  /** Pixel size of the PNG. */
  width: number
  height: number
  /** SVG path data of the strokes of a drawn signature, in the PNG's pixel space. */
  path?: string
  /** The typed text and its font family. */
  text?: string
  font?: string
}

/** What happened to an envelope, for the audit trail. */
export type SigningAuditAction =
  | "created"
  | "sent"
  | "opened"
  | "signed"
  | "approved"
  | "declined"
  | "reminded"
  | "resent"
  | "completed"
  | "voided"
  | "expired"

/** One audit trail entry. */
export interface SigningAuditEvent {
  id: string
  action: SigningAuditAction
  /** ISO 8601 timestamp. */
  at: string
  actor?: { name: string; email: string }
  ip?: string
  userAgent?: string
  detail?: string
}

/** The envelope facts printed on the audit certificate. */
export interface SigningAudit {
  envelopeId: string
  title: string
  /** File name of the original document. */
  documentName?: string
  sender?: { name: string; email: string }
  recipients: (SigningRecipient & { signedAt?: string; ip?: string })[]
  events: SigningAuditEvent[]
}

/** The texts of the audit certificate; `{n}` and `{count}` are filled in. */
export interface SignedPdfLabels {
  title: string
  subtitle: string
  envelope: string
  document: string
  pages: string
  hash: string
  sender: string
  completed: string
  signers: string
  role: Record<SigningRole, string>
  signedAt: string
  notSigned: string
  ip: string
  events: string
  actions: Record<SigningAuditAction, string>
  notice: string
  attachment: string
  page: string
}

/** The legal note printed on every audit certificate. */
export const SES_NOTICE =
  "This document was signed with a simple electronic signature (SES) in the sense of Article 3(10) of Regulation (EU) No 910/2014 (eIDAS); comparable rules are the U.S. ESIGN Act and UETA. It is not an advanced (AES) or qualified electronic signature (QES): the signers' identities were not verified by a trust service provider, and the timestamps come from the signing application, not from a qualified timestamp authority. Whether it is legally sufficient depends on the jurisdiction and the kind of document. For a qualified signature, a trusted timestamp or a signing certificate, use a qualified trust service provider."

export const SIGNED_PDF_LABELS: SignedPdfLabels = {
  title: "Certificate of completion",
  subtitle: "Audit trail of the electronic signature process",
  envelope: "Envelope",
  document: "Document",
  pages: "Pages",
  hash: "SHA-256 of the original document",
  sender: "Sender",
  completed: "Completed",
  signers: "Recipients",
  role: {
    signer: "Signer",
    approver: "Approver",
    viewer: "Viewer",
    cc: "Receives a copy",
  },
  signedAt: "Signed",
  notSigned: "Not signed",
  ip: "IP",
  events: "Events",
  actions: {
    created: "Envelope created",
    sent: "Sent for signature",
    opened: "Opened",
    signed: "Signed",
    approved: "Approved",
    declined: "Declined",
    reminded: "Reminder sent",
    resent: "Resent",
    completed: "Completed",
    voided: "Voided",
    expired: "Expired",
  },
  notice: SES_NOTICE,
  attachment: "Attachment: {name}",
  page: "Page {n} of {count}",
}

/** Options of `stampSignedPdf`. */
export interface StampOptions {
  labels?: Partial<SignedPdfLabels>
  /** Formats audit timestamps; default `2026-12-05 14:03:22 UTC`. */
  formatTime?: (iso: string) => string
  /** Leave out the certificate page. */
  certificate?: boolean
}

/** `2026-12-05 14:03:22 UTC`: the same in every locale and time zone. */
export function formatUtc(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${date.toISOString().slice(0, 19).replace("T", " ")} UTC`
}

/** Hex SHA-256 of `bytes` via WebCrypto. */
export async function sha256Hex(
  bytes: Uint8Array | ArrayBuffer
): Promise<string> {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  const digest = await crypto.subtle.digest("SHA-256", data.slice().buffer)
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

/** Whether `value` counts as filled in for a field of `type`. */
export function hasValue(
  type: SigningFieldType,
  value: SigningValue | undefined
): boolean {
  if (type === "checkbox") return value === true
  return typeof value === "string" && value.trim() !== ""
}

/** Checks a text value against the field's validation; `true` when valid or empty. */
export function validateValue(field: SigningField, value: string): boolean {
  if (!value) return true
  switch (field.type === "email" ? "email" : field.validation) {
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    case "number":
      return /^-?\d+(?:[.,]\d+)?$/.test(value.trim())
    case "regex":
      try {
        return field.pattern
          ? new RegExp(`^(?:${field.pattern})$`).test(value)
          : true
      } catch {
        return true
      }
    default:
      return true
  }
}

/** The font size of a field in points. */
export function fieldFontSize(field: SigningField): number {
  return field.fontSize ?? Math.max(6, Math.min(11, field.height * 0.65))
}

/** Characters the standard PDF fonts cannot encode become `?`. */
function encodable(text: string, font: PDFFont): string {
  let out = ""
  for (const char of text.replace(/[\r\n\t]+/g, " ")) {
    try {
      font.encodeText(char)
      out += char
    } catch {
      out += "?"
    }
  }
  return out
}

/** Cuts `text` to `width` points, ending with an ellipsis when cut. */
function fit(text: string, font: PDFFont, size: number, width: number): string {
  if (font.widthOfTextAtSize(text, size) <= width) return text
  let cut = text
  while (cut && font.widthOfTextAtSize(`${cut}…`, size) > width) {
    cut = cut.slice(0, -1)
  }
  return cut ? `${cut}…` : ""
}

/** Splits `text` into lines of at most `width` points. */
function wrap(
  text: string,
  font: PDFFont,
  size: number,
  width: number
): string[] {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines.flatMap((l) =>
    font.widthOfTextAtSize(l, size) > width ? [fit(l, font, size, width)] : [l]
  )
}

function dataUrlBytes(dataUrl: string): { bytes: Uint8Array; png: boolean } {
  const [head, body = ""] = dataUrl.split(",")
  const binary = atob(body)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return { bytes, png: !/jpe?g/i.test(head) }
}

/**
 * Stamps the signer's input onto the original PDF and appends an audit certificate.
 *
 * - Signatures, initials and seals are drawn as images, fitted into their field and centred.
 * - Text, names, e-mails, dates and dropdown choices are written in Helvetica (characters outside
 *   its Latin character set become `?`); checkboxes get a check mark, radio groups their options
 *   with the chosen one filled; attachments their file name.
 * - The certificate page lists the envelope, the SHA-256 of the original bytes (WebCrypto), every
 *   recipient with status, time and IP, the event log, and the SES notice (`SES_NOTICE`).
 *
 * This is a simple electronic signature, not a qualified one; see the module docs.
 */
export async function stampSignedPdf(
  pdfBytes: Uint8Array | ArrayBuffer,
  template: SigningTemplate,
  values: Record<string, SigningValue>,
  signatures: Record<string, SignatureImage>,
  audit: SigningAudit,
  options: StampOptions = {}
): Promise<Uint8Array> {
  const labels = { ...SIGNED_PDF_LABELS, ...options.labels }
  const formatTime = options.formatTime ?? formatUtc
  const original =
    pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes)
  const hash = await sha256Hex(original)
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib")
  const doc = await PDFDocument.load(original.slice(), {
    updateMetadata: false,
  })
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const ink = rgb(0.07, 0.09, 0.15)
  const pages = doc.getPages()
  const images = new Map<string, PDFImage>()

  const embed = async (image: SignatureImage) => {
    const cached = images.get(image.dataUrl)
    if (cached) return cached
    const { bytes, png } = dataUrlBytes(image.dataUrl)
    const embedded = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
    images.set(image.dataUrl, embedded)
    return embedded
  }

  for (const field of template.fields) {
    const page = pages[field.page - 1]
    if (!page) continue
    const crop = page.getCropBox()
    const size = template.pages[field.page - 1]
    // Template sizes come from the same document; scale anyway if a page was swapped.
    const sx = size ? crop.width / size.width : 1
    const sy = size ? crop.height / size.height : 1
    const box = {
      x: crop.x + field.x * sx,
      y: crop.y + crop.height - (field.y + field.height) * sy,
      width: field.width * sx,
      height: field.height * sy,
    }
    const value = values[field.id]
    const fontSize = fieldFontSize(field) * Math.min(sx, sy)
    const text = (content: string) => {
      const line = fit(encodable(content, font), font, fontSize, box.width - 4)
      page.drawText(line, {
        x: box.x + 2,
        y: box.y + (box.height - fontSize * 0.7) / 2,
        size: fontSize,
        font,
        color: ink,
      })
    }

    switch (field.type) {
      case "signature":
      case "initials":
      case "stamp": {
        const image = signatures[field.id]
        if (!image) break
        const embedded = await embed(image)
        const scale = Math.min(
          box.width / embedded.width,
          box.height / embedded.height
        )
        const w = embedded.width * scale
        const h = embedded.height * scale
        page.drawImage(embedded, {
          x: box.x + (box.width - w) / 2,
          y: box.y + (box.height - h) / 2,
          width: w,
          height: h,
        })
        break
      }
      case "checkbox": {
        if (value !== true) break
        const s = Math.min(box.width, box.height)
        const x = box.x + (box.width - s) / 2
        const y = box.y + (box.height - s) / 2
        const thickness = Math.max(1, s / 8)
        page.drawLine({
          start: { x: x + s * 0.18, y: y + s * 0.5 },
          end: { x: x + s * 0.42, y: y + s * 0.24 },
          thickness,
          color: ink,
        })
        page.drawLine({
          start: { x: x + s * 0.42, y: y + s * 0.24 },
          end: { x: x + s * 0.84, y: y + s * 0.8 },
          thickness,
          color: ink,
        })
        break
      }
      case "radio": {
        const choices = field.options ?? []
        if (!choices.length) break
        const row = box.height / choices.length
        const r = Math.min(row * 0.32, 5)
        const size = Math.min(row * 0.62, 10)
        choices.forEach((choice, i) => {
          const cy = box.y + box.height - row * (i + 0.5)
          page.drawCircle({
            x: box.x + r + 1,
            y: cy,
            size: r,
            borderColor: ink,
            borderWidth: 0.7,
          })
          if (value === choice)
            page.drawCircle({
              x: box.x + r + 1,
              y: cy,
              size: r * 0.55,
              color: ink,
            })
          page.drawText(
            fit(encodable(choice, font), font, size, box.width - r * 2 - 6),
            {
              x: box.x + r * 2 + 5,
              y: cy - size * 0.35,
              size,
              font,
              color: ink,
            }
          )
        })
        break
      }
      case "attachment":
        if (typeof value === "string" && value) {
          text(labels.attachment.replace("{name}", value))
        }
        break
      default:
        if (typeof value === "string" && value) text(value)
    }
  }

  if (options.certificate !== false) {
    certificate(doc, pages[0], {
      font,
      bold,
      labels,
      formatTime,
      hash,
      audit,
      pages: pages.length,
      rgb,
    })
  }
  doc.setModificationDate(new Date())
  doc.setProducer("@opngw/signed-pdf")
  return doc.save()
}

/** Appends the audit certificate pages; they flow onto further pages when long. */
function certificate(
  doc: PDFDocument,
  first: PDFPage | undefined,
  ctx: {
    font: PDFFont
    bold: PDFFont
    labels: SignedPdfLabels
    formatTime: (iso: string) => string
    hash: string
    audit: SigningAudit
    pages: number
    rgb: typeof import("pdf-lib").rgb
  }
) {
  const { font, bold, labels, formatTime, hash, audit, rgb } = ctx
  const size = first ? first.getSize() : { width: 612, height: 792 }
  const W = Math.max(size.width, 420)
  const H = Math.max(size.height, 595)
  const M = 54
  const ink = rgb(0.07, 0.09, 0.15)
  const muted = rgb(0.4, 0.43, 0.5)
  const rule = rgb(0.85, 0.87, 0.9)
  const added: PDFPage[] = []
  let page = doc.addPage([W, H])
  added.push(page)
  let y = H - M
  const enc = (t: string, f: PDFFont = font) => encodable(t, f)

  const ensure = (needed: number) => {
    if (y - needed > M + 24) return
    page = doc.addPage([W, H])
    added.push(page)
    y = H - M
  }
  const line = (
    t: string,
    opts: {
      x?: number
      size?: number
      f?: PDFFont
      color?: ReturnType<typeof rgb>
      width?: number
    } = {}
  ) => {
    const s = opts.size ?? 9
    const f = opts.f ?? font
    const x = opts.x ?? M
    for (const part of wrap(enc(t, f), f, s, opts.width ?? W - x - M)) {
      ensure(s + 4)
      page.drawText(part, { x, y, size: s, font: f, color: opts.color ?? ink })
      y -= s + 3.5
    }
  }
  const divider = () => {
    y -= 4
    ensure(12)
    page.drawLine({
      start: { x: M, y },
      end: { x: W - M, y },
      thickness: 0.5,
      color: rule,
    })
    y -= 14
  }

  page.drawText(enc(labels.title, bold), {
    x: M,
    y,
    size: 18,
    font: bold,
    color: ink,
  })
  y -= 22
  line(labels.subtitle, { size: 10, color: muted })
  divider()

  const completed = [...audit.events]
    .reverse()
    .find((e) => e.action === "completed")
  const facts: [string, string][] = [
    [labels.envelope, `${audit.title} (${audit.envelopeId})`],
    ...(audit.documentName
      ? [[labels.document, audit.documentName] as [string, string]]
      : []),
    [labels.pages, String(ctx.pages)],
    [labels.hash, hash],
    ...(audit.sender
      ? [
          [labels.sender, `${audit.sender.name} <${audit.sender.email}>`] as [
            string,
            string,
          ],
        ]
      : []),
    ...(completed
      ? [[labels.completed, formatTime(completed.at)] as [string, string]]
      : []),
  ]
  for (const [key, value] of facts) {
    ensure(14)
    page.drawText(enc(key, bold), {
      x: M,
      y,
      size: 8.5,
      font: bold,
      color: muted,
    })
    line(value, { x: M + 150, size: key === labels.hash ? 7.5 : 9 })
    y -= 2
  }
  divider()

  page.drawText(enc(labels.signers, bold), {
    x: M,
    y,
    size: 11,
    font: bold,
    color: ink,
  })
  y -= 18
  for (const r of audit.recipients) {
    ensure(40)
    line(`${r.name} <${r.email}>`, { f: bold, size: 9.5 })
    const status = r.signedAt
      ? `${labels.signedAt}: ${formatTime(r.signedAt)}${r.ip ? ` · ${labels.ip} ${r.ip}` : ""}`
      : r.role === "signer" || r.role === "approver"
        ? labels.notSigned
        : ""
    line([labels.role[r.role], status].filter(Boolean).join(" · "), {
      color: muted,
      size: 8.5,
    })
    y -= 6
  }
  divider()

  page.drawText(enc(labels.events, bold), {
    x: M,
    y,
    size: 11,
    font: bold,
    color: ink,
  })
  y -= 18
  for (const event of audit.events) {
    ensure(30)
    const top = y
    page.drawText(enc(formatTime(event.at)), {
      x: M,
      y,
      size: 8.5,
      font,
      color: muted,
    })
    line(
      [
        labels.actions[event.action],
        event.actor ? `${event.actor.name} <${event.actor.email}>` : "",
      ]
        .filter(Boolean)
        .join(" · "),
      { x: M + 130, f: bold, size: 8.5 }
    )
    const meta = [
      event.detail,
      event.ip ? `${labels.ip} ${event.ip}` : "",
      event.userAgent ?? "",
    ].filter(Boolean)
    if (meta.length)
      line(meta.join(" · "), { x: M + 130, size: 7.5, color: muted })
    if (y === top) y -= 12
    y -= 5
  }
  divider()
  line(labels.notice, { size: 8, color: muted })

  added.forEach((p, i) => {
    p.drawText(
      enc(
        labels.page
          .replace("{n}", String(i + 1))
          .replace("{count}", String(added.length))
      ),
      { x: W - M - 60, y: 30, size: 7.5, font, color: muted }
    )
    p.drawText(enc(`${labels.hash}: ${hash.slice(0, 16)}…`), {
      x: M,
      y: 30,
      size: 7.5,
      font,
      color: muted,
    })
  })
}
