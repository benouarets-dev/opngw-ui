// Sample data of the business document examples and blocks (quote builder, line items editor,
// invoice PDF, document list, receipt scanner). Every company, person, address, number and bank
// account is fictional; the IBAN is the well-known example IBAN.
import {
  addDays,
  type BusinessDocument,
  type DeriveKind,
  deriveDocument,
  type DocumentType,
  type LineItem,
  type Sender,
} from "@/components/opngw/business-document"
import type { Article } from "@/components/opngw/line-items-editor"
import type {
  Customer,
  NumberSeries,
  PaymentTerm,
  TextTemplate,
} from "@/components/opngw/quote-builder"
import type {
  ReceiptBox,
  ReceiptRecognition,
} from "@/components/opngw/receipt-scanner"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The wordmark of the fictional Lindqvist Digital (a PNG; the PDF embeds PNG and JPEG). */
export const SAMPLE_LOGO =
  "data:image/png;base64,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"

/** A sole trader under the small business regulation (§19 UStG). */
export const SAMPLE_SENDER: Sender = {
  company: "Lindqvist Digital",
  street: "Am Mühlbach 12",
  postalCode: "90402",
  city: "Nürnberg",
  country: "Deutschland",
  countryCode: "DE",
  phone: "+49 911 555 0142",
  email: "info@lindqvist.example",
  website: "https://lindqvist.example",
  taxId: "123/456/78901",
  owner: "Jonas Lindqvist",
  bankName: "Musterbank",
  accountHolder: "Jonas Lindqvist",
  iban: "DE89 3704 0044 0532 0130 00",
  bic: "COBADEFFXXX",
  logo: SAMPLE_LOGO,
}

/** The same business after leaving the small business regulation: it charges VAT. */
export const SAMPLE_SENDER_VAT: Sender = {
  ...SAMPLE_SENDER,
  vatId: "DE999999999",
}

export const CUSTOMERS: Customer[] = [
  {
    id: "c-1004",
    number: "1004",
    name: "Hofmann Bau GmbH",
    address: ["Lindenweg 4", "56068 Koblenz", "Deutschland"],
    street: "Lindenweg 4",
    postalCode: "56068",
    city: "Koblenz",
    countryCode: "DE",
  },
  {
    id: "c-1005",
    number: "1005",
    name: "Brauerei Seidel KG",
    contactPerson: "z. Hd. Frau Jana Seidel",
    address: ["Kellerstraße 18", "96047 Bamberg", "Deutschland"],
  },
  {
    id: "c-1006",
    number: "1006",
    name: "Stadtwerke Talheim",
    address: ["Rathausplatz 1", "74388 Talheim", "Deutschland"],
  },
  {
    id: "c-1007",
    number: "1007",
    name: "Grünfeld Gartenbau e. K.",
    contactPerson: "Herrn Malte Grünfeld",
    address: ["Am Anger 7", "91054 Erlangen", "Deutschland"],
  },
]

/** The customer search of the examples (a short delay like a request). */
export async function searchCustomers(query: string): Promise<Customer[]> {
  await wait(200)
  const q = query.trim().toLowerCase()
  return CUSTOMERS.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.number?.toLowerCase().includes(q)
  )
}

let nextCustomer = 1008
/** Inline customer creation of the examples. */
export async function createCustomer(
  customer: Omit<Customer, "id" | "number">
): Promise<Customer> {
  await wait(250)
  const created = {
    ...customer,
    id: `c-${nextCustomer}`,
    number: String(nextCustomer++),
  }
  CUSTOMERS.push(created)
  return created
}

export const ARTICLES: Article[] = [
  {
    id: "a-hosting",
    number: "HOST-01",
    name: "Hosting-Verwaltung",
    description: "Server, Updates und Backups, jährlich abgerechnet",
    unit: "year",
    unitPrice: 9000,
    vatRate: 19,
  },
  {
    id: "a-dev",
    number: "DEV-10",
    name: "Webentwicklung",
    unit: "h",
    unitPrice: 8500,
    vatRate: 19,
  },
  {
    id: "a-design",
    number: "DES-10",
    name: "Gestaltung",
    unit: "h",
    unitPrice: 7500,
    vatRate: 19,
  },
  {
    id: "a-workshop",
    number: "WS-01",
    name: "Workshop vor Ort",
    unit: "day",
    unitPrice: 96000,
    vatRate: 19,
  },
  {
    id: "a-book",
    number: "BUCH-3",
    name: "Fachbuch „Barrierefreie Websites“",
    unit: "pcs",
    unitPrice: 3490,
    vatRate: 7,
  },
  {
    id: "a-print",
    number: "DRUCK-1",
    name: "Druck Broschüre A5, 500 Stück",
    unit: "flat",
    unitPrice: 41900,
    vatRate: 19,
  },
  {
    id: "a-km",
    number: "KM",
    name: "Fahrtkosten",
    unit: "km",
    unitPrice: 30,
    vatRate: 19,
  },
]

/** The article search of the examples. */
export async function searchArticles(query: string): Promise<Article[]> {
  await wait(150)
  const q = query.trim().toLowerCase()
  return ARTICLES.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.number?.toLowerCase().includes(q)
  )
}

export const NUMBER_SERIES: NumberSeries[] = [
  {
    id: "quote",
    label: "Angebote AN-2026-",
    type: "quote",
    prefix: "AN-2026-",
    next: 18,
  },
  {
    id: "order",
    label: "Aufträge AB-2026-",
    type: "order-confirmation",
    prefix: "AB-2026-",
    next: 9,
  },
  {
    id: "delivery",
    label: "Lieferscheine LS-2026-",
    type: "delivery-note",
    prefix: "LS-2026-",
    next: 5,
  },
  {
    id: "invoice",
    label: "Rechnungen RE-2026-",
    type: "invoice",
    prefix: "RE-2026-",
    next: 43,
  },
  {
    id: "down",
    label: "Abschläge AR-2026-",
    type: "down-payment",
    prefix: "AR-2026-",
    next: 3,
  },
  {
    id: "final",
    label: "Schlussrechnungen RE-2026-",
    type: "final-invoice",
    prefix: "RE-2026-",
    next: 43,
  },
  {
    id: "credit",
    label: "Gutschriften GS-2026-",
    type: "credit-note",
    prefix: "GS-2026-",
    next: 2,
  },
  {
    id: "storno",
    label: "Stornos ST-2026-",
    type: "cancellation",
    prefix: "ST-2026-",
    next: 4,
  },
  {
    id: "reminder",
    label: "Erinnerungen ZE-2026-",
    type: "reminder",
    prefix: "ZE-2026-",
    next: 7,
  },
  {
    id: "dunning-1",
    label: "1. Mahnungen MA-2026-",
    type: "dunning-1",
    prefix: "MA-2026-",
    next: 3,
  },
  {
    id: "dunning-2",
    label: "2. Mahnungen MA-2026-",
    type: "dunning-2",
    prefix: "MA-2026-",
    next: 3,
  },
]

const INTRO_INVOICE =
  "Sehr geehrte Damen und Herren,\n\nvielen Dank für Ihren Auftrag und das damit verbundene Vertrauen! Hiermit stelle ich Ihnen die folgenden Leistungen in Rechnung:"
const CLOSING = "Mit freundlichen Grüßen\nJonas Lindqvist"

export const TEXT_TEMPLATES: TextTemplate[] = [
  {
    id: "intro-invoice",
    label: "Rechnung: Dank für den Auftrag",
    kind: "intro",
    types: ["invoice", "final-invoice", "down-payment"],
    text: INTRO_INVOICE,
  },
  {
    id: "intro-quote",
    label: "Angebot: Dank für die Anfrage",
    kind: "intro",
    types: ["quote"],
    text: "Sehr geehrte Damen und Herren,\n\nvielen Dank für Ihre Anfrage. Gerne biete ich Ihnen die folgenden Leistungen an:",
  },
  {
    id: "intro-reminder",
    label: "Zahlungserinnerung",
    kind: "intro",
    types: ["reminder"],
    text: "Sehr geehrte Damen und Herren,\n\nsicher ist es Ihrer Aufmerksamkeit entgangen: Für die folgende Rechnung konnte ich noch keinen Zahlungseingang feststellen.",
  },
  {
    id: "intro-dunning",
    label: "Mahnung",
    kind: "intro",
    types: ["dunning-1", "dunning-2"],
    text: "Sehr geehrte Damen und Herren,\n\ntrotz meiner Erinnerung ist die folgende Rechnung weiterhin offen. Bitte begleichen Sie den Gesamtbetrag einschließlich Mahngebühr und Verzugszinsen.",
  },
  {
    id: "intro-storno",
    label: "Storno",
    kind: "intro",
    types: ["cancellation"],
    text: "Sehr geehrte Damen und Herren,\n\nhiermit storniere ich die unten genannte Rechnung vollständig.",
  },
  {
    id: "closing",
    label: "Mit freundlichen Grüßen",
    kind: "closing",
    text: CLOSING,
  },
  {
    id: "closing-quote",
    label: "Angebot: Gültigkeit",
    kind: "closing",
    types: ["quote"],
    text:
      "Das Angebot ist gültig bis {validUntil}. Ich freue mich auf Ihre Rückmeldung.\n\n" +
      CLOSING,
  },
]

export const PAYMENT_TERMS: PaymentTerm[] = [
  {
    id: "now",
    label: "Sofort ohne Abzug",
    days: 14,
    text: "Zahlung sofort nach Rechnungseingang ohne Abzüge.",
  },
  {
    id: "14",
    label: "14 Tage netto",
    days: 14,
    text: "Zahlbar innerhalb von {days} Tagen ohne Abzug.",
  },
  {
    id: "30",
    label: "30 Tage netto",
    days: 30,
    text: "Zahlbar innerhalb von {days} Tagen ohne Abzug.",
  },
  {
    id: "skonto",
    label: "7 Tage 2 % Skonto, 30 Tage netto",
    days: 30,
    text: "Zahlbar innerhalb von {days} Tagen ohne Abzug.",
    cashDiscount: { percent: 2, days: 7 },
  },
]

/** The reference invoice: one yearly position, small business (§19 UStG), one page. */
export const SAMPLE_INVOICE: BusinessDocument = {
  type: "invoice",
  status: "sent",
  number: "RE-2026-0042",
  date: "2026-12-01",
  dueDate: "2026-12-15",
  paymentTermDays: 14,
  serviceFrom: "2026-12-01",
  related: { type: "quote", number: "AN-2026-0017", date: "2026-11-20" },
  recipient: { ...CUSTOMERS[0] },
  contactPerson: "Jonas Lindqvist",
  ourReference: "JL-1000",
  intro: INTRO_INVOICE,
  paymentTerms: PAYMENT_TERMS[0].text,
  closing: CLOSING,
  lines: {
    priceMode: "net",
    discount: 0,
    smallBusiness: true,
    items: [
      {
        id: "p-1",
        kind: "item",
        articleId: "a-hosting",
        articleNumber: "HOST-01",
        description:
          "Hosting-Verwaltung\nVon 01.01. bis 31.12.2027 - jährlich abgerechnet.\nVertragslaufzeit: 12 Monate; Kündigungsfrist: 3 Monate",
        quantity: 1,
        unit: "year",
        unitPrice: 9000,
        discount: 0,
        vatRate: 0,
      },
    ],
  },
  sender: SAMPLE_SENDER,
  accent: "#1d5fbf",
  template: "classic",
  language: "de",
  currency: "EUR",
}

const relaunch: LineItem[] = [
  {
    id: "h-1",
    kind: "text",
    style: "heading",
    text: "Konzeption und Gestaltung",
  },
  {
    id: "r-1",
    kind: "item",
    articleNumber: "WS-01",
    description:
      "Workshop vor Ort\nZiele, Zielgruppen und Seitenstruktur; inkl. Protokoll",
    quantity: 1,
    unit: "day",
    unitPrice: 96000,
    discount: 0,
    vatRate: 19,
  },
  {
    id: "r-2",
    kind: "item",
    articleNumber: "DES-10",
    description: "Gestaltung\nStartseite, Leistungsseiten, Referenzen, Kontakt",
    quantity: 22.5,
    unit: "h",
    unitPrice: 7500,
    discount: 0,
    vatRate: 19,
  },
  {
    id: "r-3",
    kind: "item",
    articleNumber: "DEV-10",
    description:
      "Webentwicklung\nUmsetzung mit Redaktionssystem, barrierearm (WCAG 2.2 AA)",
    quantity: 48,
    unit: "h",
    unitPrice: 8500,
    discount: 5,
    vatRate: 19,
  },
  { id: "s-1", kind: "subtotal" },
  { id: "h-2", kind: "text", style: "heading", text: "Druck und Material" },
  {
    id: "r-4",
    kind: "item",
    articleNumber: "DRUCK-1",
    description:
      "Druck Broschüre A5, 500 Stück\n4/4-farbig, 16 Seiten, Recyclingpapier",
    quantity: 1,
    unit: "flat",
    unitPrice: 41900,
    discount: 0,
    vatRate: 19,
  },
  {
    id: "r-5",
    kind: "item",
    articleNumber: "BUCH-3",
    description: "Fachbuch „Barrierefreie Websites“\nfür das Redaktionsteam",
    quantity: 4,
    unit: "pcs",
    unitPrice: 3490,
    discount: 0,
    vatRate: 7,
  },
  {
    id: "r-6",
    kind: "item",
    articleNumber: "BUCH-4",
    description: "Zeitschriften-Abo „Gestaltung heute“\n12 Ausgaben, digital",
    quantity: 1,
    unit: "year",
    unitPrice: 8900,
    discount: 0,
    vatRate: 7,
  },
  {
    id: "r-7",
    kind: "item",
    articleNumber: "KM",
    description: "Fahrtkosten Nürnberg – Bamberg – Nürnberg",
    quantity: 124,
    unit: "km",
    unitPrice: 30,
    discount: 0,
    vatRate: 19,
  },
  ...Array.from({ length: 9 }, (_, i): LineItem => ({
    id: `w-${i + 1}`,
    kind: "item",
    articleNumber: "DEV-10",
    description: `Wartung Kalenderwoche ${40 + i}\nUpdates, Sicherheits-Patches und Backups geprüft`,
    quantity: 1.5 + (i % 3) * 0.5,
    unit: "h",
    unitPrice: 8500,
    discount: 0,
    vatRate: 19,
  })),
  {
    id: "n-1",
    kind: "text",
    style: "note",
    text: "Die Fahrtkosten wurden mit 0,30 € je Kilometer berechnet.",
  },
]

/** VAT at 19 % and 7 %, a heading, a subtotal and 16 positions: two pages with Übertrag. */
export const SAMPLE_INVOICE_MIXED: BusinessDocument = {
  type: "invoice",
  status: "draft",
  number: "RE-2026-0043",
  date: "2026-12-05",
  dueDate: "2027-01-04",
  paymentTermDays: 30,
  cashDiscount: { percent: 2, days: 7 },
  serviceFrom: "2026-10-01",
  serviceTo: "2026-11-30",
  related: { type: "quote", number: "AN-2026-0015", date: "2026-09-18" },
  recipient: { ...CUSTOMERS[1] },
  reference: "Bestellung 4711",
  contactPerson: "Jonas Lindqvist",
  ourReference: "JL-1003",
  subject: "Relaunch der Website und Broschüre",
  intro: INTRO_INVOICE,
  paymentTerms: PAYMENT_TERMS[3].text,
  closing: CLOSING,
  lines: {
    priceMode: "net",
    discount: 0,
    smallBusiness: false,
    items: relaunch,
  },
  sender: SAMPLE_SENDER_VAT,
  accent: "#1d5fbf",
  template: "classic",
  language: "de",
  currency: "EUR",
}

/** A quote to convert: mixed rates, valid for four weeks. */
export const SAMPLE_QUOTE: BusinessDocument = {
  ...SAMPLE_INVOICE_MIXED,
  type: "quote",
  status: "sent",
  number: "AN-2026-0018",
  date: "2026-12-05",
  validUntil: "2027-01-02",
  dueDate: undefined,
  paymentTermDays: undefined,
  cashDiscount: undefined,
  serviceFrom: undefined,
  serviceTo: undefined,
  related: undefined,
  reference: undefined,
  intro: TEXT_TEMPLATES[1].text,
  closing: TEXT_TEMPLATES[6].text,
  paymentTerms: undefined,
  lines: { ...SAMPLE_INVOICE_MIXED.lines, items: relaunch.slice(0, 9) },
}

/** `count` hourly positions over 19 % and 7 % (page breaks with Übertrag). */
export function manyLines(count: number): LineItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `m-${i + 1}`,
    kind: "item" as const,
    description: `Sprint-Aufgabe ${i + 1}: Änderungen an Übersicht und Größenfilter\nTicket WS-${1200 + i}`,
    quantity: 1 + (i % 4) * 0.5,
    unit: "h",
    unitPrice: 8500 + (i % 3) * 250,
    discount: 0,
    vatRate: i % 5 === 4 ? 7 : 19,
  }))
}

/** An invoice with 40 positions in the modern layout: three pages. */
export const LONG_INVOICE: BusinessDocument = {
  ...SAMPLE_INVOICE_MIXED,
  number: "RE-2026-0044",
  template: "modern",
  followingPages: "letterhead",
  lines: {
    priceMode: "net",
    discount: 3,
    smallBusiness: false,
    items: manyLines(40),
  },
}

const counters = new Map(NUMBER_SERIES.map((s) => [s.id, s.next]))
/** The next number of the range for `type` (the examples' stand-in for a database sequence). */
export function nextNumber(type: DocumentType): string {
  const range = NUMBER_SERIES.find((s) => s.type === type)
  if (!range) return ""
  const n = counters.get(range.id) ?? range.next
  counters.set(range.id, n + 1)
  return `${range.prefix}${String(n).padStart(range.digits ?? 4, "0")}`
}

/** The examples' follow-up documents: `deriveDocument` with the next number and fitting texts. */
export async function deriveSample(
  from: BusinessDocument,
  kind: DeriveKind
): Promise<BusinessDocument> {
  await wait(300)
  const date = "2026-12-20"
  const derived = deriveDocument(from, kind, {
    number: nextNumber(kind),
    date,
    downPayments:
      kind === "final-invoice"
        ? [
            {
              number: "AR-2026-0002",
              date: "2026-11-02",
              net: 300000,
              vat: 57000,
              gross: 357000,
            },
          ]
        : undefined,
  })
  const intro = TEXT_TEMPLATES.find(
    (t) => t.kind === "intro" && t.types?.includes(kind)
  )
  return { ...derived, intro: intro?.text ?? derived.intro, closing: CLOSING }
}

/** A storno of the mixed invoice and a first dunning letter for the reference invoice. */
export const SAMPLE_CANCELLATION = deriveDocument(
  SAMPLE_INVOICE_MIXED,
  "cancellation",
  {
    number: "ST-2026-0003",
    date: "2026-12-10",
  }
)
export const SAMPLE_DUNNING: BusinessDocument = {
  ...deriveDocument(SAMPLE_INVOICE, "dunning-1", {
    number: "MA-2026-0002",
    date: "2027-01-10",
  }),
  intro: TEXT_TEMPLATES[3].text,
}

/* ------------------------------------------------------------------------------------------------
 * Document list
 * ---------------------------------------------------------------------------------------------- */

const listDoc = (
  number: string,
  customer: number,
  date: string,
  days: number,
  cents: number,
  status: BusinessDocument["status"],
  paid = 0
): BusinessDocument => ({
  ...SAMPLE_INVOICE_MIXED,
  number,
  status,
  date,
  dueDate: addDays(date, days),
  recipient: { ...CUSTOMERS[customer] },
  payments: paid
    ? [{ id: `${number}-p`, date: addDays(date, 5), amount: paid }]
    : [],
  lines: {
    priceMode: "net",
    discount: 0,
    smallBusiness: false,
    items: [
      {
        id: `${number}-1`,
        kind: "item",
        description: "Leistungen laut Auftrag",
        quantity: 1,
        unit: "flat",
        unitPrice: cents,
        discount: 0,
        vatRate: 19,
      },
    ],
  },
})

/** Invoices of the overview block: drafts, open, partly paid, overdue and paid. */
export const SAMPLE_DOCUMENTS: BusinessDocument[] = [
  SAMPLE_INVOICE,
  { ...SAMPLE_INVOICE_MIXED, status: "sent" },
  listDoc("RE-2026-0041", 2, "2026-11-12", 14, 184000, "sent"),
  listDoc("RE-2026-0040", 3, "2026-11-03", 14, 62000, "sent", 30000),
  listDoc("RE-2026-0039", 1, "2026-10-21", 14, 129500, "sent", 154105),
  listDoc("RE-2026-0038", 0, "2026-10-08", 30, 45000, "sent"),
  listDoc("RE-2026-0037", 2, "2026-09-30", 14, 388000, "sent", 461720),
  listDoc("RE-2026-0044", 3, "2026-12-05", 14, 76000, "draft"),
  listDoc("RE-2026-0036", 1, "2026-09-12", 14, 21000, "cancelled"),
]

/* ------------------------------------------------------------------------------------------------
 * Receipts
 * ---------------------------------------------------------------------------------------------- */

export const RECEIPT_SAMPLES = [
  {
    label: "Bakery receipt",
    url: "/examples/receipts/bakery-receipt.svg",
    name: "bakery-receipt.svg",
  },
]

/** A box on the sample receipt in its own pixels (700 × 1100; the paper starts at 50, 50). */
function box(
  field: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): ReceiptBox {
  return {
    field,
    x: (x1 + 50) / 700,
    y: (y1 + 50) / 1100,
    width: (x2 - x1) / 700,
    height: (y2 - y1) / 1100,
  }
}

/**
 * The examples' recogniser: always the fields of the sample bakery receipt, after a second, with
 * the category and the IBAN below 80 % confidence.
 */
export async function mockRecognize(): Promise<ReceiptRecognition> {
  await wait(1000)
  return {
    fields: {
      vendor: { value: "Bäckerei Sonnenschein", confidence: 0.97 },
      date: { value: "05.12.2026", confidence: 0.95 },
      invoiceNumber: { value: "2026-118734", confidence: 0.88 },
      totalGross: { value: "24,10", confidence: 0.98 },
      net: { value: "21,01", confidence: 0.86 },
      vat: [
        { rate: 7, value: "0,52", confidence: 0.83 },
        { rate: 19, value: "2,57", confidence: 0.84 },
      ],
      iban: { value: "DE89 3704 0044 0532 0130 00", confidence: 0.71 },
      category: { value: "meals", confidence: 0.62 },
      paymentMethod: { value: "card", confidence: 0.9 },
    },
    boxes: [
      box("vendor", 120, 44, 480, 82),
      box("invoiceNumber", 192, 172, 334, 199),
      box("date", 120, 202, 250, 229),
      box("totalGross", 466, 464, 566, 501),
      box("vat:7", 396, 554, 450, 579),
      box("vat:19", 396, 584, 450, 609),
      box("net", 268, 614, 336, 639),
      box("paymentMethod", 36, 682, 310, 709),
      box("iban", 90, 844, 392, 869),
    ],
  }
}

/** Receipts already booked (the table of the receipts block). */
export const BOOKED_RECEIPTS = [
  {
    id: "b-1",
    date: "03.12.2026",
    vendor: "Deutsche Bahn",
    category: "travel",
    total: "129,80",
    paymentMethod: "card",
  },
  {
    id: "b-2",
    date: "01.12.2026",
    vendor: "Hetzner Online GmbH",
    category: "software",
    total: "46,41",
    paymentMethod: "direct-debit",
  },
  {
    id: "b-3",
    date: "28.11.2026",
    vendor: "Büromarkt Böttcher",
    category: "office",
    total: "23,97",
    paymentMethod: "cash",
  },
]
