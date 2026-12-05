// No "use client": the renderer runs in the browser and on the server (Node, edge runtimes).
import type { PDFDocument, PDFFont, PDFImage, PDFPage, RGB } from "pdf-lib"

import {
  type ArticleLine,
  type BusinessDocument,
  type DocumentLanguage,
  type DocumentType,
  documentAmounts,
  documentLocale,
  DUNNING_TYPES,
  dunningInterest,
  formatDate,
  formatMoney,
  INVOICE_TYPES,
} from "@/components/opngw/business-document"
import { toZugferdXml } from "@/components/opngw/e-invoice"

export { toXRechnungXml, toZugferdXml } from "@/components/opngw/e-invoice"

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts printed on the document; `{…}` placeholders are filled in. */
export interface InvoicePdfLabels {
  titles: Record<DocumentType, string>
  /** “Rechnungs-Nr.” … per type. */
  numberLabels: Record<DocumentType, string>
  /** “Rechnungsdatum” … per type. */
  dateLabels: Record<DocumentType, string>
  /** The heading: `{title}`, `{number}`. */
  heading: string
  /** The reference to the related document, per its type (“Angebots-Nr.”). */
  relatedLabels: Record<DocumentType, string>
  dueDate: string
  validUntil: string
  deliveryDate: string
  servicePeriod: string
  customerNumber: string
  reference: string
  buyerReference: string
  contactPerson: string
  ourReference: string
  position: string
  description: string
  quantity: string
  unitPrice: string
  discount: string
  vat: string
  total: string
  subtotal: string
  carryOver: string
  itemsTotal: string
  discountLine: string
  totalNet: string
  vatLine: string
  totalGross: string
  totalAmount: string
  downPayment: string
  amountDue: string
  smallBusinessNote: string
  paymentTerms: string
  transfer: string
  cashDiscount: string
  giroCode: string
  cancels: string
  invoiceNumber: string
  invoiceDate: string
  overdueSince: string
  openAmount: string
  fee: string
  interest: string
  dunningTotal: string
  payBy: string
  page: string
  continued: string
  phone: string
  email: string
  website: string
  taxId: string
  vatId: string
  owner: string
  managingDirector: string
  bank: string
  iban: string
  bic: string
  /** Printed names of the editor's unit values. */
  units: Record<string, string>
}

const DE: InvoicePdfLabels = {
  titles: {
    quote: "Angebot",
    "order-confirmation": "Auftragsbestätigung",
    "delivery-note": "Lieferschein",
    invoice: "Rechnung",
    "down-payment": "Abschlagsrechnung",
    "final-invoice": "Schlussrechnung",
    "credit-note": "Gutschrift",
    cancellation: "Stornorechnung",
    reminder: "Zahlungserinnerung",
    "dunning-1": "1. Mahnung",
    "dunning-2": "2. Mahnung",
  },
  numberLabels: {
    quote: "Angebots-Nr.",
    "order-confirmation": "Auftrags-Nr.",
    "delivery-note": "Lieferschein-Nr.",
    invoice: "Rechnungs-Nr.",
    "down-payment": "Rechnungs-Nr.",
    "final-invoice": "Rechnungs-Nr.",
    "credit-note": "Gutschrift-Nr.",
    cancellation: "Storno-Nr.",
    reminder: "Beleg-Nr.",
    "dunning-1": "Mahnungs-Nr.",
    "dunning-2": "Mahnungs-Nr.",
  },
  dateLabels: {
    quote: "Angebotsdatum",
    "order-confirmation": "Datum",
    "delivery-note": "Lieferscheindatum",
    invoice: "Rechnungsdatum",
    "down-payment": "Rechnungsdatum",
    "final-invoice": "Rechnungsdatum",
    "credit-note": "Datum",
    cancellation: "Datum",
    reminder: "Datum",
    "dunning-1": "Datum",
    "dunning-2": "Datum",
  },
  heading: "{title} Nr. {number}",
  relatedLabels: {
    quote: "Angebots-Nr.",
    "order-confirmation": "Auftrags-Nr.",
    "delivery-note": "Lieferschein-Nr.",
    invoice: "Zur Rechnung",
    "down-payment": "Zur Rechnung",
    "final-invoice": "Zur Rechnung",
    "credit-note": "Zur Gutschrift",
    cancellation: "Zum Storno",
    reminder: "Zur Erinnerung",
    "dunning-1": "Zur Mahnung",
    "dunning-2": "Zur Mahnung",
  },
  dueDate: "Fällig am",
  validUntil: "Gültig bis",
  deliveryDate: "Lieferdatum",
  servicePeriod: "Leistungszeitraum",
  customerNumber: "Ihre Kundennummer",
  reference: "Ihre Referenz",
  buyerReference: "Leitweg-ID",
  contactPerson: "Ihr Ansprechpartner",
  ourReference: "Unser Zeichen",
  position: "Pos.",
  description: "Beschreibung",
  quantity: "Menge",
  unitPrice: "Einzelpreis",
  discount: "Rabatt",
  vat: "USt.",
  total: "Gesamtpreis",
  subtotal: "Zwischensumme",
  carryOver: "Übertrag",
  itemsTotal: "Zwischensumme",
  discountLine: "abzgl. {percent} % Rabatt",
  totalNet: "Gesamtbetrag netto",
  vatLine: "zzgl. {rate} % USt. auf {base}",
  totalGross: "Gesamtbetrag brutto",
  totalAmount: "Gesamtbetrag",
  downPayment: "abzgl. Abschlagsrechnung {number} vom {date}",
  amountDue: "Zahlbetrag",
  smallBusinessNote: "Umsatzsteuer nicht erhoben gemäß §19 UStG.",
  paymentTerms: "Zahlungsbedingungen: {terms}",
  transfer:
    "Bitte überweisen Sie den Rechnungsbetrag unter Angabe der Rechnungsnummer auf das unten angegebene Konto. Der Rechnungsbetrag ist bis zum {dueDate} fällig.",
  cashDiscount:
    "Bei Zahlung bis zum {date} gewähren wir {percent} % Skonto ({amount}); zu zahlen sind dann {pay}.",
  giroCode: "Bezahlen per GiroCode",
  cancels: "Diese Stornorechnung hebt die Rechnung {number} vom {date} auf.",
  invoiceNumber: "Rechnungs-Nr.",
  invoiceDate: "Rechnungsdatum",
  overdueSince: "Fällig seit",
  openAmount: "Offener Betrag",
  fee: "Mahngebühr",
  interest: "Verzugszinsen ({rate} % p. a.)",
  dunningTotal: "Gesamtbetrag",
  payBy:
    "Bitte überweisen Sie den Gesamtbetrag bis zum {date} unter Angabe der Rechnungsnummer auf das unten angegebene Konto.",
  page: "{page}/{pages}",
  continued: "{title} {number} · Seite {page}",
  phone: "Tel.",
  email: "E-Mail",
  website: "Web",
  taxId: "Steuer-Nr.",
  vatId: "USt-IdNr.",
  owner: "Inhaber/-in",
  managingDirector: "Geschäftsführer",
  bank: "Bank",
  iban: "IBAN",
  bic: "BIC",
  units: {
    pcs: "Stk.",
    h: "Std.",
    day: "Tag",
    week: "Woche",
    month: "Monat",
    year: "pro Jahr",
    flat: "pauschal",
    km: "km",
    m: "m",
    "m²": "m²",
    kg: "kg",
    l: "l",
  },
}

const EN: InvoicePdfLabels = {
  titles: {
    quote: "Quote",
    "order-confirmation": "Order confirmation",
    "delivery-note": "Delivery note",
    invoice: "Invoice",
    "down-payment": "Down-payment invoice",
    "final-invoice": "Final invoice",
    "credit-note": "Credit note",
    cancellation: "Cancellation invoice",
    reminder: "Payment reminder",
    "dunning-1": "First reminder",
    "dunning-2": "Second reminder",
  },
  numberLabels: {
    quote: "Quote no.",
    "order-confirmation": "Order no.",
    "delivery-note": "Delivery note no.",
    invoice: "Invoice no.",
    "down-payment": "Invoice no.",
    "final-invoice": "Invoice no.",
    "credit-note": "Credit note no.",
    cancellation: "Cancellation no.",
    reminder: "Reminder no.",
    "dunning-1": "Reminder no.",
    "dunning-2": "Reminder no.",
  },
  dateLabels: {
    quote: "Quote date",
    "order-confirmation": "Date",
    "delivery-note": "Date",
    invoice: "Invoice date",
    "down-payment": "Invoice date",
    "final-invoice": "Invoice date",
    "credit-note": "Date",
    cancellation: "Date",
    reminder: "Date",
    "dunning-1": "Date",
    "dunning-2": "Date",
  },
  heading: "{title} {number}",
  relatedLabels: {
    quote: "Quote no.",
    "order-confirmation": "Order no.",
    "delivery-note": "Delivery note no.",
    invoice: "Invoice",
    "down-payment": "Invoice",
    "final-invoice": "Invoice",
    "credit-note": "Credit note",
    cancellation: "Cancellation",
    reminder: "Reminder",
    "dunning-1": "Reminder",
    "dunning-2": "Reminder",
  },
  dueDate: "Due date",
  validUntil: "Valid until",
  deliveryDate: "Delivery date",
  servicePeriod: "Service period",
  customerNumber: "Customer no.",
  reference: "Your reference",
  buyerReference: "Buyer reference",
  contactPerson: "Your contact",
  ourReference: "Our reference",
  position: "No.",
  description: "Description",
  quantity: "Qty",
  unitPrice: "Unit price",
  discount: "Disc.",
  vat: "VAT",
  total: "Amount",
  subtotal: "Subtotal",
  carryOver: "Carried forward",
  itemsTotal: "Subtotal",
  discountLine: "Less {percent} % discount",
  totalNet: "Total net",
  vatLine: "Plus {rate} % VAT on {base}",
  totalGross: "Total gross",
  totalAmount: "Total",
  downPayment: "Less down-payment invoice {number} of {date}",
  amountDue: "Amount due",
  smallBusinessNote: "No VAT charged under §19 UStG (small business).",
  paymentTerms: "Payment terms: {terms}",
  transfer:
    "Please transfer the amount to the account below, quoting the invoice number. The amount is due by {dueDate}.",
  cashDiscount:
    "Pay by {date} and deduct {percent} % ({amount}): {pay} to pay.",
  giroCode: "Pay with GiroCode",
  cancels: "This cancellation invoice cancels invoice {number} of {date}.",
  invoiceNumber: "Invoice no.",
  invoiceDate: "Invoice date",
  overdueSince: "Due since",
  openAmount: "Open amount",
  fee: "Reminder fee",
  interest: "Default interest ({rate} % p. a.)",
  dunningTotal: "Total",
  payBy:
    "Please transfer the total by {date} to the account below, quoting the invoice number.",
  page: "{page}/{pages}",
  continued: "{title} {number} · page {page}",
  phone: "Phone",
  email: "Email",
  website: "Web",
  taxId: "Tax no.",
  vatId: "VAT ID",
  owner: "Owner",
  managingDirector: "Managing director",
  bank: "Bank",
  iban: "IBAN",
  bic: "BIC",
  units: {
    pcs: "pcs",
    h: "h",
    day: "day",
    week: "week",
    month: "month",
    year: "per year",
    flat: "flat",
    km: "km",
    m: "m",
    "m²": "m²",
    kg: "kg",
    l: "l",
  },
}

/** The printed texts per document language. */
export const INVOICE_PDF_LABELS: Record<DocumentLanguage, InvoicePdfLabels> = {
  de: DE,
  en: EN,
}

/* ------------------------------------------------------------------------------------------------
 * Fonts
 * ---------------------------------------------------------------------------------------------- */

type FontBytes = Uint8Array | ArrayBuffer

/** TrueType/OpenType files of one family; subset and embedded via fontkit. */
export interface DocumentFonts {
  regular: FontBytes
  medium?: FontBytes
  semibold?: FontBytes
  bold?: FontBytes
  italic?: FontBytes
}

/**
 * Where the docs site serves Liberation Sans (Arial-metric, GPL with the font exception, shipped in
 * `pdfjs-dist/standard_fonts`); copy the files to the same paths, or pass your own TrueType URLs.
 * Note: some TrueType families (e.g. the Google Fonts builds of Inter and Source Sans 3) lose
 * glyphs in pdf-lib's fontkit subsetter; check yours before switching.
 */
export const DEFAULT_FONT_URLS: Partial<Record<keyof DocumentFonts, string>> = {
  regular: "/fonts/LiberationSans-Regular.ttf",
  bold: "/fonts/LiberationSans-Bold.ttf",
  italic: "/fonts/LiberationSans-Italic.ttf",
}

const fontCache = new Map<string, Promise<ArrayBuffer>>()

/** Loads font files by URL once (browser, or a runtime with `fetch` and absolute URLs). */
export async function fetchDocumentFonts(
  urls: Partial<Record<keyof DocumentFonts, string>> = DEFAULT_FONT_URLS
): Promise<DocumentFonts> {
  const load = (url: string) => {
    let pending = fontCache.get(url)
    if (!pending) {
      pending = fetch(url).then((r) => {
        if (!r.ok) throw new Error(`${url}: ${r.status}`)
        return r.arrayBuffer()
      })
      pending.catch(() => fontCache.delete(url))
      fontCache.set(url, pending)
    }
    return pending
  }
  const entries = await Promise.all(
    Object.entries(urls).map(
      async ([key, url]) => [key, url ? await load(url) : undefined] as const
    )
  )
  const fonts = Object.fromEntries(entries) as unknown as DocumentFonts
  if (!fonts.regular) throw new Error("fetchDocumentFonts: no regular font")
  return fonts
}

export interface RenderOptions {
  /** Overrides printed texts. */
  labels?: Partial<InvoicePdfLabels>
  /** Defaults to the document's `language`, then German. */
  language?: DocumentLanguage
  /** Defaults to the document's locale. */
  locale?: string
  /** Defaults to the document's currency, then EUR. */
  currency?: string
  /** Embedded fonts (e.g. from `fetchDocumentFonts`); without them standard Helvetica. */
  fonts?: DocumentFonts
  /** Embed the ZUGFeRD XML (default: the document's `eInvoice`, else true for invoice types). */
  eInvoice?: boolean
  /** An ICC profile (sRGB) for the PDF/A output intent; without it PDF/A validators complain. */
  iccProfile?: Uint8Array
  /** Creation date written to the info dictionary and XMP (default now). */
  now?: Date
}

/* ------------------------------------------------------------------------------------------------
 * Geometry: A4 in points, positions in millimetres from the top left as in DIN 5008 (form B).
 * ---------------------------------------------------------------------------------------------- */

const MM = 72 / 25.4
const PAGE_W = 210 * MM
const PAGE_H = 297 * MM
const LEFT = 25 * MM
const RIGHT = PAGE_W - 20 * MM
const WIDTH = RIGHT - LEFT
const FOOTER_TOP = 27 * MM
/** Content ends above the page counter and footer. */
const BOTTOM = 38 * MM

type Color = { r: number; g: number; b: number }
const INK: Color = { r: 0.11, g: 0.12, b: 0.14 }
const GREY: Color = { r: 0.42, g: 0.44, b: 0.48 }
const RULE: Color = { r: 0.8, g: 0.81, b: 0.84 }
const WHITE: Color = { r: 1, g: 1, b: 1 }

/** `#rrggbb` → 0..1 channels (a calm blue when invalid). */
function hex(color: string | undefined): Color {
  const m = /^#?([0-9a-f]{6})$/i.exec(color ?? "")
  if (!m) return { r: 0.12, g: 0.39, b: 0.75 }
  const n = parseInt(m[1], 16)
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }
}

function mix(c: Color, white: number): Color {
  return {
    r: c.r + (1 - c.r) * white,
    g: c.g + (1 - c.g) * white,
    b: c.b + (1 - c.b) * white,
  }
}

/** Bytes of a `data:` URL. */
function dataUrlBytes(url: string): { type: string; bytes: Uint8Array } | null {
  const m = /^data:([^;,]+)(;base64)?,([\s\S]*)$/.exec(url)
  if (!m) return null
  const raw = m[2] ? atob(m[3]) : decodeURIComponent(m[3])
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return { type: m[1], bytes }
}

/** The EPC069-12 (“GiroCode”) payload of a SEPA credit transfer. */
export function epcPayload({
  name,
  iban,
  bic,
  amount,
  reference,
}: {
  name: string
  iban: string
  bic?: string
  /** Cents (EUR). */
  amount: number
  reference: string
}): string {
  return [
    "BCD",
    "002",
    "1",
    "SCT",
    (bic ?? "").replace(/\s/g, ""),
    name.slice(0, 70),
    iban.replace(/\s/g, "").toUpperCase(),
    amount > 0
      ? `EUR${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, "0")}`
      : "",
    "",
    "",
    reference.slice(0, 140),
  ].join("\n")
}

interface QrCode {
  addData: (data: string, mode?: string) => void
  make: () => void
  getModuleCount: () => number
  isDark: (row: number, col: number) => boolean
}
type QrFactory = (type: number, level: string) => QrCode

/** Modules of a QR code (error correction M, UTF-8) as an SVG path of unit squares. */
async function qrPath(text: string): Promise<{ path: string; size: number }> {
  const mod = (await import("qrcode-generator")) as unknown as {
    default?: QrFactory
  } & QrFactory
  const factory: QrFactory = mod.default ?? mod
  const qr = factory(0, "M")
  // Byte mode takes one character per byte: hand it the UTF-8 bytes (EPC character set 1).
  const utf8 = String.fromCharCode(...new TextEncoder().encode(text))
  qr.addData(utf8, "Byte")
  qr.make()
  const size = qr.getModuleCount()
  let path = ""
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`
    }
  }
  return { path, size }
}

/** The Factur-X / PDF/A-3 XMP packet. */
function xmp(doc: BusinessDocument, title: string, date: Date) {
  const iso = date.toISOString().replace(/\.\d{3}Z$/, "Z")
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><pdfaid:part>3</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description>
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${esc(title)}</rdf:li></rdf:Alt></dc:title><dc:creator><rdf:Seq><rdf:li>${esc(doc.sender.company)}</rdf:li></rdf:Seq></dc:creator></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><pdf:Producer>opngw invoice-pdf (pdf-lib)</pdf:Producer></rdf:Description>
<rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><xmp:CreatorTool>opngw</xmp:CreatorTool><xmp:CreateDate>${iso}</xmp:CreateDate><xmp:ModifyDate>${iso}</xmp:ModifyDate></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdfaExtension="http://www.aiim.org/pdfa/ns/extension/" xmlns:pdfaSchema="http://www.aiim.org/pdfa/ns/schema#" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#">
<pdfaExtension:schemas><rdf:Bag><rdf:li rdf:parseType="Resource">
<pdfaSchema:schema>Factur-X PDFA Extension Schema</pdfaSchema:schema>
<pdfaSchema:namespaceURI>urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#</pdfaSchema:namespaceURI>
<pdfaSchema:prefix>fx</pdfaSchema:prefix>
<pdfaSchema:property><rdf:Seq>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>DocumentFileName</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>name of the embedded XML invoice file</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>DocumentType</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>INVOICE</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>Version</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>The actual version of the Factur-X XML schema</pdfaProperty:description></rdf:li>
<rdf:li rdf:parseType="Resource"><pdfaProperty:name>ConformanceLevel</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>The conformance level of the embedded Factur-X data</pdfaProperty:description></rdf:li>
</rdf:Seq></pdfaSchema:property>
</rdf:li></rdf:Bag></pdfaExtension:schemas>
</rdf:Description>
<rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#"><fx:DocumentType>INVOICE</fx:DocumentType><fx:DocumentFileName>factur-x.xml</fx:DocumentFileName><fx:Version>1.0</fx:Version><fx:ConformanceLevel>EN 16931</fx:ConformanceLevel></rdf:Description>
</rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`
}

/* ------------------------------------------------------------------------------------------------
 * Renderer
 * ---------------------------------------------------------------------------------------------- */

/**
 * Renders a business document as an A4 PDF with pdf-lib, in the browser or on the server.
 *
 * Layout (DIN 5008 form B): logo top right; the window address field with the one-line sender
 * above the recipient; the info block (number, dates, due date or validity, delivery date or
 * service period, the quote or invoice it refers to, customer number, references, contact);
 * fold and punch marks; the heading, intro, the positions table — the header repeats on every
 * page and an “Übertrag” (carry-over) closes and opens each break —, the totals (net, VAT per
 * rate or the §19 UStG note, gross, down payments), payment terms with cash discount, a GiroCode
 * (EPC QR) for the transfer, the closing text, the page counter and the four-column footer with
 * company, contact, tax and bank data on every page. Reminders and dunning letters list the
 * overdue invoices with fee and interest instead of positions.
 *
 * Templates: `classic` (Klassisch: white letterhead, accent-coloured footer, full-width totals)
 * and `modern` (an accent band, zebra rows and a totals box). `language` switches every printed
 * text between German and English. With `fonts` (e.g. Liberation Sans) the text is set in an embedded,
 * subset TrueType font with tabular figures; otherwise in standard Helvetica (WinAnsi only).
 *
 * Invoice types embed the ZUGFeRD / Factur-X XML (`toZugferdXml`, profile EN 16931) as
 * `factur-x.xml` with the associated-file relationship, the Factur-X XMP metadata (PDF/A-3b
 * identification) and a document ID. Gaps to a validated PDF/A-3b: an output intent needs an sRGB
 * ICC profile (`iccProfile`), and the standard Helvetica fallback is not embedded.
 */
export async function renderBusinessDocument(
  doc: BusinessDocument,
  options: RenderOptions = {}
): Promise<Uint8Array> {
  const lib = await import("pdf-lib")
  const {
    PDFDocument,
    StandardFonts,
    rgb,
    PDFName,
    PDFHexString,
    AFRelationship,
  } = lib
  const language = options.language ?? doc.language ?? "de"
  const base = INVOICE_PDF_LABELS[language]
  const labels: InvoicePdfLabels = {
    ...base,
    ...options.labels,
    units: { ...base.units, ...options.labels?.units },
  }
  const locale = options.locale ?? documentLocale({ ...doc, language })
  const currency = options.currency ?? doc.currency ?? "EUR"
  const modern = doc.template === "modern"
  const money = (cents: number) =>
    formatMoney(cents, locale, currency, modern ? "symbol" : "code")
  const num = (n: number, digits = 2) =>
    new Intl.NumberFormat(locale ?? "en-US", {
      maximumFractionDigits: digits,
    }).format(n)
  const date = (d?: string) => formatDate(d, locale)
  const color = (c: Color): RGB => rgb(c.r, c.g, c.b)
  const fill = (text: string, values: Record<string, string>) =>
    Object.entries(values).reduce(
      (t, [k, v]) => t.replaceAll(`{${k}}`, v),
      text
    )

  const now = options.now ?? new Date()
  const pdf: PDFDocument = await PDFDocument.create()
  const title = fill(labels.heading, {
    title: labels.titles[doc.type],
    number: doc.number,
  }).trim()
  pdf.setTitle(title, { showInWindowTitleBar: true })
  pdf.setAuthor(doc.sender.company)
  pdf.setSubject(doc.subject ?? title)
  pdf.setCreator("opngw")
  pdf.setProducer("opngw invoice-pdf (pdf-lib)")
  pdf.setLanguage(language === "de" ? "de-DE" : "en")
  pdf.setCreationDate(now)
  pdf.setModificationDate(now)

  /* -------------------------------------------------------------- fonts */

  type Fonts = {
    regular: PDFFont
    medium: PDFFont
    bold: PDFFont
    italic: PDFFont
    /** Tabular figures. */
    num: PDFFont
    numBold: PDFFont
  }
  let F: Fonts
  let safe: (text: string) => string = (t) => t
  if (options.fonts) {
    const fontkit = (await import("@pdf-lib/fontkit")) as unknown as {
      default?: unknown
    }
    pdf.registerFontkit((fontkit.default ?? fontkit) as never)
    const f = options.fonts
    const embed = (bytes: FontBytes | undefined, tnum = false) =>
      pdf.embedFont(bytes ?? f.regular, {
        subset: true,
        ...(tnum ? { features: { tnum: true } } : {}),
      })
    F = {
      regular: await embed(f.regular),
      medium: await embed(f.medium ?? f.semibold ?? f.regular),
      bold: await embed(f.semibold ?? f.bold ?? f.regular),
      italic: await embed(f.italic ?? f.regular),
      num: await embed(f.regular, true),
      numBold: await embed(f.semibold ?? f.bold ?? f.regular, true),
    }
  } else {
    const regular = await pdf.embedFont(StandardFonts.Helvetica)
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
    F = {
      regular,
      medium: regular,
      bold,
      italic: await pdf.embedFont(StandardFonts.HelveticaOblique),
      num: regular,
      numBold: bold,
    }
    const charset = new Set(regular.getCharacterSet())
    const replace: Record<string, string> = {
      " ": " ",
      " ": " ",
      "−": "-",
      "‑": "-",
      "\t": " ",
    }
    safe = (text) =>
      Array.from(text, (ch) =>
        replace[ch] !== undefined
          ? replace[ch]
          : ch === "\n" || charset.has(ch.codePointAt(0) ?? 0)
            ? ch
            : "?"
      ).join("")
  }

  /* -------------------------------------------------------------- state and helpers */

  const accent = hex(doc.accent)
  const tint = mix(accent, 0.92)
  const amounts = documentAmounts(doc)
  const totals = amounts.totals
  const lines = doc.lines
  const items = lines.items
  const isInvoice = INVOICE_TYPES.includes(doc.type)
  const isDunning = DUNNING_TYPES.includes(doc.type)
  const delivery = doc.type === "delivery-note"
  const priced = !delivery && !isDunning
  const rates = new Set(
    items
      .filter((i) => i.kind === "item")
      .map((i) => (i as ArticleLine).vatRate)
  )
  const showDiscount = items.some((i) => i.kind === "item" && i.discount > 0)
  const showVat = priced && !lines.smallBusiness && rates.size > 1

  let logo: PDFImage | undefined
  if (doc.sender.logo) {
    const data = dataUrlBytes(doc.sender.logo)
    try {
      if (data?.type === "image/png") logo = await pdf.embedPng(data.bytes)
      else if (data?.type === "image/jpeg" || data?.type === "image/jpg")
        logo = await pdf.embedJpg(data.bytes)
    } catch {
      logo = undefined
    }
  }

  const pages: PDFPage[] = []
  let page!: PDFPage
  /** Baseline cursor in points from the bottom. */
  let y = 0

  type TextStyle = {
    size?: number
    font?: PDFFont
    fill?: Color
    align?: "left" | "right" | "center"
    target?: PDFPage
  }
  function text(value: string, x: number, at: number, style: TextStyle = {}) {
    const {
      size = 9.5,
      font = F.regular,
      fill: c = INK,
      align = "left",
      target = page,
    } = style
    const clean = safe(value)
    const w = font.widthOfTextAtSize(clean, size)
    const left = align === "right" ? x - w : align === "center" ? x - w / 2 : x
    target.drawText(clean, { x: left, y: at, size, font, color: color(c) })
    return w
  }

  /** Breaks `value` into lines no wider than `max` (explicit newlines kept). */
  function wrap(value: string, max: number, font: PDFFont, size: number) {
    const out: string[] = []
    for (const paragraph of safe(value).split(/\r?\n/)) {
      if (!paragraph.trim()) {
        out.push("")
        continue
      }
      let line = ""
      for (const word of paragraph.split(/ +/)) {
        const candidate = line ? `${line} ${word}` : word
        if (font.widthOfTextAtSize(candidate, size) <= max) {
          line = candidate
          continue
        }
        if (line) out.push(line)
        let rest = word
        while (font.widthOfTextAtSize(rest, size) > max && rest.length > 1) {
          let cut = rest.length - 1
          while (
            cut > 1 &&
            font.widthOfTextAtSize(rest.slice(0, cut), size) > max
          )
            cut--
          out.push(rest.slice(0, cut))
          rest = rest.slice(cut)
        }
        line = rest
      }
      out.push(line)
    }
    return out
  }

  function rule(x1: number, x2: number, at: number, c = RULE, thickness = 0.5) {
    page.drawLine({
      start: { x: x1, y: at },
      end: { x: x2, y: at },
      thickness,
      color: color(c),
    })
  }

  const decimalSign =
    new Intl.NumberFormat(locale ?? "en-US")
      .formatToParts(1.5)
      .find((p) => p.type === "decimal")?.value ?? ","

  /** A number right-aligned on its decimal sign at `x` (the fraction hangs to the right). */
  function decimalText(value: string, x: number, at: number, style: TextStyle) {
    const i = value.indexOf(decimalSign)
    const whole = i < 0 ? value : value.slice(0, i)
    const fraction = i < 0 ? "" : value.slice(i)
    text(whole, x, at, { ...style, align: "right" })
    if (fraction) text(fraction, x, at, { ...style, align: "left" })
  }

  /* -------------------------------------------------------------- pages */

  function marks() {
    // DIN 5008 form B: fold marks at 105 mm and 210 mm, the punch mark at 148.5 mm.
    for (const [mm, length] of [
      [105, 5],
      [148.5, 8],
      [210, 5],
    ] as const) {
      page.drawLine({
        start: { x: 4 * MM, y: PAGE_H - mm * MM },
        end: { x: (4 + length) * MM, y: PAGE_H - mm * MM },
        thickness: 0.35,
        color: color(GREY),
      })
    }
  }

  function drawLogo(top: number, maxW: number, maxH: number) {
    if (!logo) return 0
    const scale = Math.min(maxW / logo.width, maxH / logo.height)
    const w = logo.width * scale
    const h = logo.height * scale
    if (modern) {
      page.drawRectangle({
        x: RIGHT - w - 2 * MM,
        y: PAGE_H - top - h - 2 * MM,
        width: w + 4 * MM,
        height: h + 4 * MM,
        color: rgb(1, 1, 1),
      })
    }
    page.drawImage(logo, {
      x: RIGHT - w,
      y: PAGE_H - top - h,
      width: w,
      height: h,
    })
    return h
  }

  const continued = () =>
    fill(labels.continued, {
      title: labels.titles[doc.type],
      number: doc.number,
      page: String(pages.length),
    })

  function newPage(first: boolean) {
    page = pdf.addPage([PAGE_W, PAGE_H])
    pages.push(page)
    marks()
    const full = first || doc.followingPages === "letterhead"
    if (modern) {
      page.drawRectangle({
        x: 0,
        y: PAGE_H - (full ? 30 : 11) * MM,
        width: PAGE_W,
        height: (full ? 30 : 11) * MM,
        color: color(accent),
      })
    }
    if (first) {
      letterhead()
      return
    }
    if (full) {
      if (modern) {
        text(doc.sender.company, LEFT, PAGE_H - 17 * MM, {
          size: 16,
          font: F.bold,
          fill: WHITE,
        })
        drawLogo(6 * MM, 50 * MM, 18 * MM)
      } else if (!drawLogo(12 * MM, 60 * MM, 20 * MM)) {
        text(doc.sender.company, RIGHT, PAGE_H - 22 * MM, {
          size: 15,
          font: F.bold,
          fill: accent,
          align: "right",
        })
      }
      text(continued(), LEFT, PAGE_H - 40 * MM, { size: 8.5, fill: GREY })
      y = PAGE_H - 48 * MM
      return
    }
    const top = PAGE_H - (modern ? 7 : 14) * MM
    text(doc.sender.company, LEFT, top, {
      size: 8.5,
      font: F.medium,
      fill: modern ? WHITE : GREY,
    })
    text(continued(), RIGHT, top, {
      size: 8.5,
      fill: modern ? WHITE : GREY,
      align: "right",
    })
    if (!modern) rule(LEFT, RIGHT, top - 3 * MM)
    y = PAGE_H - 26 * MM
  }

  function letterhead() {
    const s = doc.sender
    if (modern) {
      text(s.company, LEFT, PAGE_H - 15 * MM, {
        size: 18,
        font: F.bold,
        fill: WHITE,
      })
      const contact = [s.email, s.phone, s.website]
        .filter(Boolean)
        .join("  ·  ")
      if (contact)
        text(contact, LEFT, PAGE_H - 22 * MM, {
          size: 8.5,
          fill: mix(accent, 0.78),
        })
      drawLogo(6 * MM, 50 * MM, 18 * MM)
    } else if (!drawLogo(12 * MM, 62 * MM, 22 * MM)) {
      text(s.company, RIGHT, PAGE_H - 24 * MM, {
        size: 16,
        font: F.bold,
        fill: accent,
        align: "right",
      })
    }

    // Window: sender line at the top of the address field (45 mm), recipient below.
    const sender = [
      s.company,
      s.street,
      [s.postalCode, s.city].filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(", ")
    text(wrap(sender, 85 * MM, F.regular, 7)[0] ?? "", LEFT, PAGE_H - 58 * MM, {
      size: 7,
      fill: GREY,
    })
    let line = PAGE_H - 65 * MM
    const recipient = [
      doc.recipient.name,
      ...(doc.recipient.contactPerson ? [doc.recipient.contactPerson] : []),
      ...doc.recipient.address,
    ].filter((l) => l.trim())
    for (const value of recipient.slice(0, 7)) {
      text(value, LEFT, line, { size: 10 })
      line -= 4.3 * MM
    }

    // Info block: 125 mm from the left edge, from 50 mm down; grey labels, values right.
    const period =
      !!doc.serviceFrom && !!doc.serviceTo && doc.serviceTo !== doc.serviceFrom
    const billing =
      isInvoice && doc.type !== "credit-note" && doc.type !== "cancellation"
    const rows: [string, string][] = [
      [labels.numberLabels[doc.type], doc.number],
      [labels.dateLabels[doc.type], date(doc.date)],
      [labels.dueDate, billing || isDunning ? date(doc.dueDate) : ""],
      [labels.validUntil, doc.type === "quote" ? date(doc.validUntil) : ""],
      [
        period ? labels.servicePeriod : labels.deliveryDate,
        doc.serviceFrom
          ? period
            ? `${date(doc.serviceFrom)} – ${date(doc.serviceTo)}`
            : date(doc.serviceFrom)
          : "",
      ],
      [
        doc.related ? labels.relatedLabels[doc.related.type] : "",
        doc.related?.number ?? "",
      ],
      [labels.customerNumber, doc.recipient.number ?? ""],
      [labels.reference, doc.reference ?? ""],
      [labels.buyerReference, doc.buyerReference ?? ""],
      [labels.contactPerson, doc.contactPerson ?? ""],
      [labels.ourReference, doc.ourReference ?? ""],
    ]
    let info = PAGE_H - 52 * MM
    const infoX = 125 * MM
    for (const [label, value] of rows) {
      if (!value || !label) continue
      text(label, infoX, info, { size: 8.5, fill: GREY })
      for (const part of wrap(value, 38 * MM, F.num, 8.5).slice(0, 2)) {
        text(part, RIGHT, info, { size: 8.5, font: F.num, align: "right" })
        info -= 4.1 * MM
      }
    }

    y = Math.min(PAGE_H - 100 * MM, info - 8 * MM)
    text(title, LEFT, y, {
      size: 14,
      font: F.bold,
      fill: modern ? accent : INK,
    })
    y -= 6.5 * MM
    if (doc.subject) {
      for (const l of wrap(doc.subject, WIDTH, F.medium, 10)) {
        text(l, LEFT, y, { size: 10, font: F.medium })
        y -= 5 * MM
      }
    }
    y -= 2 * MM
  }

  function ensure(height: number) {
    if (y - height >= BOTTOM) return false
    newPage(false)
    return true
  }

  function paragraph(
    value: string | undefined,
    size = 9.5,
    font = F.regular,
    c = INK
  ) {
    if (!value?.trim()) return
    const leading = size * 1.45
    for (const l of wrap(value, WIDTH, font, size)) {
      ensure(leading)
      if (l) text(l, LEFT, y, { size, font, fill: c })
      y -= l ? leading : leading * 0.6
    }
    y -= 2.5 * MM
  }

  /* -------------------------------------------------------------- positions table */

  type Key = "pos" | "desc" | "qty" | "disc" | "vat" | "price" | "total"
  const allColumns: {
    key: Key
    label: string
    width: number
    align: "left" | "right"
  }[] = [
    { key: "pos", label: labels.position, width: 10, align: "left" },
    { key: "desc", label: labels.description, width: 0, align: "left" },
    { key: "qty", label: labels.quantity, width: 25, align: "left" },
    { key: "disc", label: labels.discount, width: 13, align: "right" },
    { key: "vat", label: labels.vat, width: 11, align: "right" },
    { key: "price", label: labels.unitPrice, width: 25, align: "right" },
    { key: "total", label: labels.total, width: 26, align: "right" },
  ]
  const columns = allColumns.filter(
    (c) =>
      !(c.key === "pos" && !modern) &&
      !(!priced && ["disc", "vat", "price", "total"].includes(c.key)) &&
      !(c.key === "disc" && !showDiscount) &&
      !(c.key === "vat" && !showVat)
  )
  const fixed = columns.reduce((s, c) => s + c.width * MM, 0)
  const col: Record<string, { left: number; right: number; width: number }> = {}
  let cursor = LEFT
  for (const c of columns) {
    const w = c.key === "desc" ? WIDTH - fixed : c.width * MM
    col[c.key] = { left: cursor, right: cursor + w, width: w }
    cursor += w
  }
  const PAD = 1.8 * MM
  /** Where the quantity's decimal sign sits; the unit follows. */
  const QTY_DEC = (col.qty?.left ?? 0) + 9 * MM
  /** Room for “1.” before the title in the classic layout. */
  const NUMBER = modern ? 0 : 6 * MM
  const descLeft = col.desc.left + NUMBER + (modern ? PAD : 0)

  function tableHeader() {
    const h = 7.5 * MM
    if (modern) {
      page.drawRectangle({
        x: LEFT,
        y: y - 2.6 * MM,
        width: WIDTH,
        height: h,
        color: color(accent),
      })
    }
    for (const c of columns) {
      const box = col[c.key]
      const x =
        c.key === "desc"
          ? descLeft
          : c.key === "qty"
            ? box.left + PAD
            : c.align === "right"
              ? box.right - PAD
              : box.left + PAD
      text(c.label, x, y, {
        size: 8.5,
        font: F.bold,
        fill: modern ? WHITE : INK,
        align: c.key === "qty" ? "left" : c.align,
      })
    }
    if (!modern) rule(LEFT, RIGHT, y - 2.4 * MM, INK, 0.8)
    y -= h
  }

  let running = 0
  let position = 0
  let zebra = false
  const CARRY = 7 * MM

  function carryRow(at: number) {
    text(labels.carryOver, (col.price ?? col.total).right - PAD, at, {
      size: 8.5,
      font: F.medium,
      fill: GREY,
      align: "right",
    })
    text(money(running), col.total.right - PAD, at, {
      size: 8.5,
      font: F.numBold,
      align: "right",
    })
  }

  /** Room for a row of `height`; at a break: Übertrag, new page, header, Übertrag. */
  function ensureRow(height: number) {
    const reserve = priced ? CARRY : 0
    if (y - height >= BOTTOM + reserve) return
    const carry = priced && position > 0
    if (carry) {
      rule(LEFT, RIGHT, y + 3.4 * MM, INK, 0.6)
      carryRow(y - 1 * MM)
    }
    newPage(false)
    tableHeader()
    if (carry) {
      carryRow(y)
      y -= 5.5 * MM
      rule(LEFT, RIGHT, y + 3.4 * MM)
    }
  }

  function itemRow(item: ArticleLine) {
    position++
    const [first = "", ...details] = item.description.split(/\r?\n/)
    const descWidth = col.desc.right - descLeft - PAD
    const head = wrap(first, descWidth, F.bold, 9.5)
    const more = details.length
      ? wrap(details.join("\n"), descWidth, F.regular, 8.5)
      : []
    const lead = 4.2 * MM
    const small = 3.6 * MM
    const height = head.length * lead + more.length * small + 2.8 * MM
    ensureRow(height)
    const top = y
    if (modern && zebra) {
      page.drawRectangle({
        x: LEFT,
        y: top - height + 3.6 * MM,
        width: WIDTH,
        height,
        color: color(tint),
      })
    }
    zebra = !zebra
    if (modern)
      text(String(position), col.pos.left + PAD, top, {
        size: 9,
        font: F.num,
        fill: GREY,
      })
    else text(`${position}.`, col.desc.left, top, { size: 9.5, font: F.num })
    let line = top
    for (const l of head) {
      text(l, descLeft, line, { size: 9.5, font: F.bold })
      line -= lead
    }
    for (const l of more) {
      text(l, descLeft, line, { size: 8.5, fill: GREY })
      line -= small
    }
    const style = { size: 9.5, font: F.num }
    decimalText(num(item.quantity, 4), QTY_DEC, top, style)
    text(labels.units[item.unit] ?? item.unit, QTY_DEC + 5 * MM, top, {
      size: 9.5,
    })
    if (priced) {
      const total = totals.lines[item.id] ?? 0
      running += total
      text(money(item.unitPrice), col.price.right - PAD, top, {
        ...style,
        align: "right",
      })
      text(money(total), col.total.right - PAD, top, {
        ...style,
        align: "right",
      })
      if (col.disc && item.discount)
        text(`${num(item.discount)} %`, col.disc.right - PAD, top, {
          ...style,
          align: "right",
        })
      if (col.vat)
        text(`${num(item.vatRate)} %`, col.vat.right - PAD, top, {
          ...style,
          align: "right",
        })
    }
    y = top - height
    if (!modern) rule(LEFT, RIGHT, y + 3.6 * MM, RULE, 0.35)
  }

  function textRow(value: string, style: "heading" | "note" | undefined) {
    const heading = style !== "note"
    const font = heading ? F.bold : F.italic
    const size = heading ? 10 : 8.5
    const rows = wrap(value, WIDTH - PAD * 2, font, size)
    const height = rows.length * 4.4 * MM + (heading ? 3.6 : 2.6) * MM
    ensureRow(height + (heading ? 10 * MM : 0))
    let line = y - (heading ? 0.8 * MM : 0)
    for (const l of rows) {
      text(l, heading ? LEFT + (modern ? PAD : 0) : descLeft, line, {
        size,
        font,
        fill: heading ? (modern ? accent : INK) : GREY,
      })
      line -= 4.4 * MM
    }
    y -= height
  }

  function subtotalRow(amount: number) {
    ensureRow(7 * MM)
    if (!priced) return
    text(labels.subtotal, col.price.right - PAD, y, {
      size: 9,
      font: F.bold,
      align: "right",
    })
    text(money(amount), col.total.right - PAD, y, {
      size: 9,
      font: F.numBold,
      align: "right",
    })
    y -= 7 * MM
  }

  /* -------------------------------------------------------------- totals */

  function totalsBlock() {
    if (!priced) return
    type Row = {
      label: string
      value: string
      strong?: boolean
      note?: boolean
    }
    const rows: Row[] = []
    if (lines.discount > 0) {
      rows.push({ label: labels.itemsTotal, value: money(totals.itemsNet) })
      rows.push({
        label: fill(labels.discountLine, { percent: num(lines.discount) }),
        value: money(-totals.discount),
      })
    }
    rows.push({ label: labels.totalNet, value: money(totals.net) })
    if (!lines.smallBusiness) {
      for (const g of totals.groups) {
        rows.push({
          label: fill(labels.vatLine, {
            rate: num(g.rate),
            base: money(g.net),
          }),
          value: money(g.vat),
        })
      }
    } else {
      rows.push({ label: labels.smallBusinessNote, value: "", note: true })
    }
    rows.push({
      label: labels.totalGross,
      value: money(totals.gross),
      strong: true,
    })
    for (const d of doc.downPayments ?? []) {
      rows.push({
        label: fill(labels.downPayment, {
          number: d.number,
          date: date(d.date),
        }),
        value: money(-d.gross),
      })
    }
    if (amounts.prepaid)
      rows.push({
        label: labels.amountDue,
        value: money(amounts.due),
        strong: true,
      })

    const lead = 5.2 * MM
    ensure(rows.length * lead + 10 * MM)
    y -= 2 * MM
    const left = modern ? RIGHT - 88 * MM : LEFT
    for (const r of rows) {
      if (r.strong && modern) {
        page.drawRectangle({
          x: left,
          y: y - 2.6 * MM,
          width: RIGHT - left,
          height: 7.6 * MM,
          color: color(accent),
        })
      } else if (r.strong) {
        y -= 1 * MM
        rule(left, RIGHT, y + 4.2 * MM, INK, 0.6)
      }
      const c = r.strong && modern ? WHITE : r.note ? GREY : INK
      text(r.label, left + (modern ? PAD : 0), y, {
        size: r.strong ? 10.5 : 9.5,
        font: r.strong ? F.bold : r.note ? F.italic : F.regular,
        fill: c,
      })
      if (r.value)
        text(r.value, RIGHT - (modern ? PAD : 0), y, {
          size: r.strong ? 10.5 : 9.5,
          font: r.strong ? F.numBold : F.num,
          fill: c,
          align: "right",
        })
      y -= r.strong ? lead + 1.6 * MM : lead
    }
    y -= 3 * MM
  }

  /* -------------------------------------------------------------- dunning */

  function dunningTable() {
    const d = doc.dunning
    if (!d) return
    const until = d.interestUntil ?? doc.date
    const cols = [
      { label: labels.invoiceNumber, x: LEFT, align: "left" as const },
      { label: labels.invoiceDate, x: LEFT + 50 * MM, align: "left" as const },
      { label: labels.overdueSince, x: LEFT + 85 * MM, align: "left" as const },
      { label: labels.openAmount, x: RIGHT, align: "right" as const },
    ]
    ensure(30 * MM)
    for (const c of cols)
      text(c.label, c.x, y, { size: 8.5, font: F.bold, align: c.align })
    rule(LEFT, RIGHT, y - 2.4 * MM, INK, 0.8)
    y -= 7.5 * MM
    for (const inv of d.invoices) {
      ensure(6 * MM)
      text(inv.number, LEFT, y, { size: 9.5, font: F.num })
      text(date(inv.date), LEFT + 50 * MM, y, { size: 9.5, font: F.num })
      text(date(inv.dueDate), LEFT + 85 * MM, y, { size: 9.5, font: F.num })
      text(money(inv.amount), RIGHT, y, {
        size: 9.5,
        font: F.num,
        align: "right",
      })
      y -= 6 * MM
    }
    rule(LEFT, RIGHT, y + 3.6 * MM)
    y -= 1 * MM
    const rows: [string, number, boolean][] = []
    if (d.fee) rows.push([labels.fee, d.fee, false])
    const interest = d.invoices.reduce(
      (s, i) => s + dunningInterest(i, d.interestRate, until),
      0
    )
    if (interest)
      rows.push([
        fill(labels.interest, { rate: num(d.interestRate) }),
        interest,
        false,
      ])
    rows.push([labels.dunningTotal, amounts.due, true])
    for (const [label, value, strong] of rows) {
      if (strong) rule(LEFT, RIGHT, y + 4 * MM, INK, 0.6)
      text(label, LEFT, y, {
        size: strong ? 10.5 : 9.5,
        font: strong ? F.bold : F.regular,
      })
      text(money(value), RIGHT, y, {
        size: strong ? 10.5 : 9.5,
        font: strong ? F.numBold : F.num,
        align: "right",
      })
      y -= strong ? 7 * MM : 5.2 * MM
    }
    y -= 3 * MM
  }

  /* -------------------------------------------------------------- payment */

  async function paymentBlock() {
    const values = {
      dueDate: date(doc.dueDate),
      days: String(doc.paymentTermDays ?? ""),
      number: doc.number,
    }
    const parts: string[] = []
    if (isDunning && doc.dunning?.payBy)
      parts.push(fill(labels.payBy, { date: date(doc.dunning.payBy) }))
    const billing =
      isInvoice && doc.type !== "credit-note" && doc.type !== "cancellation"
    if (billing) {
      if (doc.paymentTerms?.trim())
        parts.push(
          fill(labels.paymentTerms, { terms: fill(doc.paymentTerms, values) })
        )
      if (amounts.cashDiscount && doc.cashDiscount)
        parts.push(
          fill(labels.cashDiscount, {
            date: date(amounts.cashDiscount.until),
            percent: num(doc.cashDiscount.percent),
            amount: money(amounts.cashDiscount.amount),
            pay: money(amounts.cashDiscount.pay),
          })
        )
      if (doc.sender.iban && doc.dueDate)
        parts.push(fill(labels.transfer, values))
    }
    if (doc.type === "cancellation" && doc.related)
      parts.push(
        fill(labels.cancels, {
          number: doc.related.number,
          date: date(doc.related.date),
        })
      )
    const qr =
      (billing || isDunning) &&
      doc.giroCode !== false &&
      currency === "EUR" &&
      !!doc.sender.iban &&
      amounts.due > 0
    const qrSize = 24 * MM
    const textWidth = qr ? WIDTH - qrSize - 8 * MM : WIDTH
    const wrapped = parts.map((p) => wrap(p, textWidth, F.regular, 9.5))
    const lead = 9.5 * 1.45
    const textHeight = wrapped.reduce((s, w) => s + w.length * lead + 2 * MM, 0)
    const height = Math.max(textHeight, qr ? qrSize + 6 * MM : 0)
    if (height === 0) return
    ensure(height)
    const top = y
    for (const block of wrapped) {
      for (const l of block) {
        text(l, LEFT, y, { size: 9.5 })
        y -= lead
      }
      y -= 2 * MM
    }
    if (qr) {
      const payload = epcPayload({
        name: doc.sender.accountHolder ?? doc.sender.company,
        iban: doc.sender.iban!,
        bic: doc.sender.bic,
        amount: amounts.due,
        reference: `${labels.titles[doc.type]} ${doc.number}`,
      })
      const { path, size } = await qrPath(payload)
      const quiet = 2
      const scale = qrSize / (size + quiet * 2)
      const x = RIGHT - qrSize
      const qrTop = top + 3 * MM
      page.drawRectangle({
        x,
        y: qrTop - qrSize,
        width: qrSize,
        height: qrSize,
        color: rgb(1, 1, 1),
      })
      page.drawSvgPath(path, {
        x: x + quiet * scale,
        y: qrTop - quiet * scale,
        scale,
        color: rgb(0, 0, 0),
        borderWidth: 0,
      })
      text(labels.giroCode, x + qrSize / 2, qrTop - qrSize - 3.2 * MM, {
        size: 7,
        fill: GREY,
        align: "center",
      })
      y = Math.min(y, qrTop - qrSize - 7 * MM)
    }
    y -= 1 * MM
  }

  /* -------------------------------------------------------------- footer */

  function footer(target: PDFPage, index: number) {
    const s = doc.sender
    const footColor = modern ? GREY : accent
    const blocks: string[][] = [
      [
        s.company,
        s.street ?? "",
        [s.postalCode, s.city].filter(Boolean).join(" "),
        s.country ?? "",
      ],
      [
        s.phone ? `${labels.phone} ${s.phone}` : "",
        s.email ? `${labels.email} ${s.email}` : "",
        s.website ? `${labels.website} ${s.website}` : "",
      ],
      [
        s.taxId ? `${labels.taxId} ${s.taxId}` : "",
        s.vatId ? `${labels.vatId} ${s.vatId}` : "",
        s.owner ? `${labels.owner} ${s.owner}` : "",
        s.managingDirector
          ? `${labels.managingDirector} ${s.managingDirector}`
          : "",
        s.register ?? "",
      ],
      [
        s.bankName ? `${labels.bank}: ${s.bankName}` : "",
        s.iban ? `${labels.iban} ${s.iban}` : "",
        s.bic ? `${labels.bic} ${s.bic}` : "",
      ],
    ]
      .map((c) => c.filter((l) => l.trim()))
      .filter((c) => c.length > 0)
    target.drawLine({
      start: { x: LEFT, y: FOOTER_TOP },
      end: { x: RIGHT, y: FOOTER_TOP },
      thickness: 0.5,
      color: color(modern ? accent : mix(accent, 0.4)),
    })
    const w = WIDTH / Math.max(1, blocks.length)
    blocks.forEach((column, i) => {
      let line = FOOTER_TOP - 4 * MM
      for (const l of column.slice(0, 5)) {
        const fit = wrap(l, w - 2 * MM, F.regular, 6.8)[0] ?? ""
        text(fit, LEFT + i * w, line, { size: 6.8, fill: footColor, target })
        line -= 3.1 * MM
      }
    })
    text(
      fill(labels.page, {
        page: String(index + 1),
        pages: String(pages.length),
      }),
      RIGHT,
      FOOTER_TOP + 4 * MM,
      { size: 8, font: F.num, fill: GREY, align: "right", target }
    )
  }

  /* -------------------------------------------------------------- compose */

  const fillText = (value: string | undefined) =>
    value &&
    fill(value, {
      number: doc.number,
      date: date(doc.date),
      dueDate: date(doc.dueDate),
      days: String(doc.paymentTermDays ?? ""),
      validUntil: date(doc.validUntil),
      contactPerson: doc.recipient.contactPerson ?? "",
    })

  newPage(true)
  paragraph(fillText(doc.intro))
  if (isDunning) {
    dunningTable()
  } else if (items.length > 0) {
    ensure(24 * MM)
    tableHeader()
    for (const item of items) {
      if (item.kind === "item") itemRow(item)
      else if (item.kind === "text") textRow(item.text, item.style)
      else subtotalRow(totals.subtotals[item.id] ?? 0)
    }
    if (!modern) rule(LEFT, RIGHT, y + 3.6 * MM, INK, 0.6)
    y -= 2 * MM
  }
  totalsBlock()
  await paymentBlock()
  paragraph(fillText(doc.closing))
  pages.forEach((p, i) => footer(p, i))

  /* -------------------------------------------------------------- e-invoice and PDF/A */

  const embedXml = options.eInvoice ?? doc.eInvoice ?? isInvoice
  if (embedXml && isInvoice) {
    const xml = new TextEncoder().encode(toZugferdXml(doc))
    await pdf.attach(xml, "factur-x.xml", {
      mimeType: "text/xml",
      description: "Factur-X / ZUGFeRD invoice (EN 16931)",
      creationDate: now,
      modificationDate: now,
      afRelationship: AFRelationship.Alternative,
    })
    const metadata = pdf.context.stream(
      new TextEncoder().encode(xmp(doc, title, now)),
      { Type: "Metadata", Subtype: "XML" }
    )
    pdf.catalog.set(PDFName.of("Metadata"), pdf.context.register(metadata))
    pdf.catalog.set(PDFName.of("MarkInfo"), pdf.context.obj({ Marked: true }))
    if (options.iccProfile) {
      const icc = pdf.context.stream(options.iccProfile, { N: 3 })
      const intent = pdf.context.obj({
        Type: "OutputIntent",
        S: "GTS_PDFA1",
        OutputConditionIdentifier: "sRGB",
        DestOutputProfile: pdf.context.register(icc),
      })
      pdf.catalog.set(PDFName.of("OutputIntents"), pdf.context.obj([intent]))
    }
  }
  // A document ID (PDF/A requires one in the trailer).
  const source = `${doc.number}|${doc.date}|${now.getTime()}`
  let hash = 0x811c9dc5
  const parts: string[] = []
  for (let round = 0; round < 4; round++) {
    for (const ch of source + round)
      hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619)
    parts.push((hash >>> 0).toString(16).padStart(8, "0"))
  }
  const id = PDFHexString.of(parts.join(""))
  pdf.context.trailerInfo.ID = pdf.context.obj([id, id])

  return pdf.save({ useObjectStreams: false })
}
