// The model of business documents (quotes, invoices, dunning letters, …) shared by the line items
// editor, the quote builder, the document list and the PDF renderer: plain data and pure
// functions, usable on the server.

/* ------------------------------------------------------------------------------------------------
 * Positions
 * ---------------------------------------------------------------------------------------------- */

/** A priced position. Money is in integer cents (minor units of `currency`). */
export interface ArticleLine {
  id: string
  kind: "item"
  /** The article it was picked from, if any. */
  articleId?: string
  /** Article number, printed in the e-invoice (seller's item id). */
  articleNumber?: string
  /** The first line is the (bold) title on the document; further lines are details. */
  description: string
  /** Up to four decimals (1.5 h, 0.25 day); negative on cancellations. */
  quantity: number
  /** A unit value such as `pcs`, `h`, `day`, `flat`, `km` or `year`. */
  unit: string
  /** Price of one unit in cents: net or gross, after the document's `priceMode`. */
  unitPrice: number
  /** Discount of the position in percent (0 to 100, two decimals). */
  discount: number
  /** VAT rate in percent, e.g. 19, 7 or 0. */
  vatRate: number
}

/** A text-only row: a heading between groups of positions, or a note. */
export interface TextLine {
  id: string
  kind: "text"
  text: string
  style?: "heading" | "note"
}

/** Shows the sum of the positions since the previous subtotal row (or the start). */
export interface SubtotalLine {
  id: string
  kind: "subtotal"
}

export type LineItem = ArticleLine | TextLine | SubtotalLine

/** Whether unit prices are entered net (B2B) or gross (B2C). */
export type PriceMode = "net" | "gross"

/** The rows and the document-wide settings of the editor. */
export interface LineItemsValue {
  items: LineItem[]
  priceMode: PriceMode
  /** A discount on the whole document in percent. */
  discount: number
  /** §19 UStG “Kleinunternehmer”: no VAT is charged. */
  smallBusiness: boolean
}

export type TotalsOptions = Partial<Omit<LineItemsValue, "items">>

/** The amounts of one VAT rate, in cents (all net-based, as EN 16931 requires). */
export interface VatGroup {
  rate: number
  /** Σ net line amounts of the rate before the document discount. */
  base: number
  /** The document discount on this rate (net). */
  discount: number
  /** Taxable amount: base − discount. */
  net: number
  vat: number
  gross: number
}

/** The result of `computeTotals`; every amount is in integer cents. */
export interface DocumentTotals {
  /** Line total per position id as entered (after its discount; net or gross by `priceMode`). */
  lines: Record<string, number>
  /** Net amount per position id (equals `lines` for net entry). */
  lineNets: Record<string, number>
  /** Amount per subtotal row id (as entered). */
  subtotals: Record<string, number>
  /** Sum of the line totals before the document discount (as entered). */
  itemsTotal: number
  /** Σ net line amounts. */
  itemsNet: number
  /** The document discount, net. */
  discount: number
  /** One entry per VAT rate, highest rate first. */
  groups: VatGroup[]
  net: number
  vat: number
  gross: number
}

export const DEFAULT_VAT_RATES = [19, 7, 0]

/* ------------------------------------------------------------------------------------------------
 * Money
 * ---------------------------------------------------------------------------------------------- */

/** `num / den`, rounded half away from zero (commercial rounding), exact for any size. */
function roundDiv(num: bigint, den: bigint): bigint {
  const negative = num < BigInt(0) !== den < BigInt(0)
  const n = num < BigInt(0) ? -num : num
  const d = den < BigInt(0) ? -den : den
  const q = (n * BigInt(2) + d) / (d * BigInt(2))
  return negative ? -q : q
}

/** A decimal number as an integer of 1/`scale` units (`0.125` at 10 000 → 1250). */
function scaled(value: number, scale: number): bigint {
  return BigInt(Math.round((Number.isFinite(value) ? value : 0) * scale))
}

const Q = 10_000 // quantity: four decimals
const BP = 10_000 // percent with two decimals: 100 % = 10 000

/** `cents × percent / 100`, rounded commercially (percent with two decimals). */
export function percentOf(cents: number, percent: number): number {
  return Number(
    roundDiv(BigInt(Math.round(cents)) * scaled(percent, 100), BigInt(BP))
  )
}

/** The total of one position in cents: quantity × unit price − discount, rounded once. */
export function lineTotal(
  item: Pick<ArticleLine, "quantity" | "unitPrice" | "discount">
): number {
  const price = BigInt(Math.round(item.unitPrice || 0))
  const quantity = scaled(item.quantity, Q)
  const keep = BigInt(BP) - scaled(Math.min(100, item.discount || 0), 100)
  return Number(roundDiv(price * quantity * keep, BigInt(Q * BP)))
}

/** A gross amount without `rate` % VAT, rounded commercially. */
export function netOfGross(gross: number, rate: number): number {
  return Number(
    roundDiv(BigInt(gross) * BigInt(BP), BigInt(BP) + scaled(rate, 100))
  )
}

/**
 * Totals of a document: the line totals, subtotal rows, the document discount and the amounts per
 * VAT rate. Pure and exact: every amount is integer cents; each line is rounded once, the document
 * discount and the VAT once per rate — the way EN 16931 (ZUGFeRD, XRechnung) adds up an invoice:
 *
 * - net per rate = Σ net line amounts − discount (`base − discount`),
 * - VAT per rate = net × rate, gross = net + VAT.
 *
 * With gross entry every line's net amount is its gross total ÷ (1 + rate), rounded; the printed
 * gross total can then differ by a cent from the sum of the entered gross prices, in exchange for
 * an invoice whose figures an e-invoice validator accepts. A small business (`smallBusiness`, §19
 * UStG) charges no VAT: everything falls into one 0 % group.
 */
export function computeTotals(
  items: LineItem[],
  options: TotalsOptions = {}
): DocumentTotals {
  const { priceMode = "net", discount = 0, smallBusiness = false } = options
  const lines: Record<string, number> = {}
  const lineNets: Record<string, number> = {}
  const subtotals: Record<string, number> = {}
  const bases = new Map<number, number>()
  let running = 0
  let itemsTotal = 0
  let itemsNet = 0
  for (const item of items) {
    if (item.kind === "subtotal") {
      subtotals[item.id] = running
      running = 0
      continue
    }
    if (item.kind !== "item") continue
    const total = lineTotal(item)
    const rate = smallBusiness ? 0 : item.vatRate || 0
    const net =
      priceMode === "gross" && !smallBusiness ? netOfGross(total, rate) : total
    lines[item.id] = total
    lineNets[item.id] = net
    running += total
    itemsTotal += total
    itemsNet += net
    bases.set(rate, (bases.get(rate) ?? 0) + net)
  }
  const off = Math.min(100, Math.max(0, discount))
  const groups: VatGroup[] = [...bases.entries()]
    .sort(([a], [b]) => b - a)
    .map(([rate, base]) => {
      const cut = percentOf(base, off)
      const net = base - cut
      const vat = percentOf(net, rate)
      return { rate, base, discount: cut, net, vat, gross: net + vat }
    })
  const sum = (key: "net" | "vat" | "gross" | "discount") =>
    groups.reduce((total, group) => total + group[key], 0)
  return {
    lines,
    lineNets,
    subtotals,
    itemsTotal,
    itemsNet,
    discount: sum("discount"),
    groups,
    net: sum("net"),
    vat: sum("vat"),
    gross: sum("gross"),
  }
}

/** Formats cents as money in `locale` and `currency` (de-DE / EUR: “1.234,50 €”). */
export function formatMoney(
  cents: number,
  locale = "en-US",
  currency = "EUR",
  display: "symbol" | "code" = "symbol"
): string {
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "currency",
    currency,
    currencyDisplay: display,
  }).format(cents / 100)
}

/** Cents as a plain decimal with two places (“1234.50”), as XML and QR codes want them. */
export function decimal(cents: number): string {
  const negative = cents < 0
  const abs = Math.abs(Math.round(cents))
  return `${negative ? "-" : ""}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`
}

/** A new random id for a row. */
export function lineId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)
}

/** A blank position with the given defaults. */
export function newArticleLine(
  defaults: Partial<Omit<ArticleLine, "id" | "kind">> = {}
): ArticleLine {
  return {
    id: lineId(),
    kind: "item",
    description: "",
    quantity: 1,
    unit: "pcs",
    unitPrice: 0,
    discount: 0,
    vatRate: 19,
    ...defaults,
  }
}

/** No rows, net entry, no discount, VAT charged. */
export const EMPTY_LINE_ITEMS: LineItemsValue = {
  items: [],
  priceMode: "net",
  discount: 0,
  smallBusiness: false,
}

/* ------------------------------------------------------------------------------------------------
 * Documents
 * ---------------------------------------------------------------------------------------------- */

export type DocumentType =
  | "quote"
  | "order-confirmation"
  | "delivery-note"
  | "invoice"
  | "down-payment"
  | "final-invoice"
  | "credit-note"
  | "cancellation"
  | "reminder"
  | "dunning-1"
  | "dunning-2"

export const DOCUMENT_TYPES: DocumentType[] = [
  "quote",
  "order-confirmation",
  "delivery-note",
  "invoice",
  "down-payment",
  "final-invoice",
  "credit-note",
  "cancellation",
  "reminder",
  "dunning-1",
  "dunning-2",
]

/** Types that bill (VAT, payment, e-invoice). */
export const INVOICE_TYPES: DocumentType[] = [
  "invoice",
  "down-payment",
  "final-invoice",
  "credit-note",
  "cancellation",
]

/** Payment reminder and the two dunning levels: they list overdue invoices instead of positions. */
export const DUNNING_TYPES: DocumentType[] = [
  "reminder",
  "dunning-1",
  "dunning-2",
]

export type DocumentStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "declined"
  | "invoiced"
  | "partially-paid"
  | "paid"
  | "overdue"
  | "cancelled"

/** The language of the printed document (the editor's own texts are `labels`). */
export type DocumentLanguage = "de" | "en"

/** The company issuing the document: letterhead, sender line and footer. */
export interface Sender {
  company: string
  street?: string
  postalCode?: string
  city?: string
  country?: string
  /** ISO 3166-1 alpha-2, default `DE`. */
  countryCode?: string
  phone?: string
  email?: string
  website?: string
  /** Steuernummer. */
  taxId?: string
  /** USt-IdNr. */
  vatId?: string
  /** Printed as “Inhaber/-in”. */
  owner?: string
  /** Printed as “Geschäftsführer”. */
  managingDirector?: string
  /** E.g. “Amtsgericht München HRB 123456”. */
  register?: string
  bankName?: string
  /** Account holder for transfers and the GiroCode (default: `company`). */
  accountHolder?: string
  iban?: string
  bic?: string
  /** A PNG or JPEG data URL. */
  logo?: string
}

/** The addressee: shown in the window envelope's address field. */
export interface Recipient {
  /** The customer's id in the consuming app. */
  id?: string
  /** Customer number, “Ihre Kundennummer”. */
  number?: string
  name: string
  /** For the attention of: printed under the name. */
  contactPerson?: string
  /** Street, postal code and city, country … one entry per line. */
  address: string[]
  /** Structured address for e-invoices; parsed from `address` when missing. */
  street?: string
  postalCode?: string
  city?: string
  /** ISO 3166-1 alpha-2, default `DE`. */
  countryCode?: string
  vatId?: string
  email?: string
}

/** A reference to another document (the quote of an invoice, the invoice a storno cancels). */
export interface DocumentReference {
  type: DocumentType
  number: string
  /** `YYYY-MM-DD`. */
  date?: string
}

/** A payment received against an invoice. */
export interface Payment {
  id: string
  /** `YYYY-MM-DD`. */
  date: string
  /** Cents. */
  amount: number
  method?: string
  note?: string
}

/** A down-payment invoice deducted by a final invoice (amounts in cents). */
export interface DownPayment {
  number: string
  date: string
  net: number
  vat: number
  gross: number
}

/** An overdue invoice listed by a reminder or dunning letter. */
export interface DunningItem {
  number: string
  date: string
  dueDate: string
  /** The open amount in cents. */
  amount: number
}

/** Fees and interest of a dunning letter. */
export interface Dunning {
  invoices: DunningItem[]
  /** A flat dunning fee in cents (no VAT). */
  fee: number
  /** Default interest per year in percent (B2B: base rate + 9 points). */
  interestRate: number
  /** Interest runs until this day (default: the document date). */
  interestUntil?: string
  /** New payment deadline, `YYYY-MM-DD`. */
  payBy?: string
}

/** A recurring invoice: the app creates the next one on `nextDate`. */
export interface RecurringSettings {
  active: boolean
  interval: "weekly" | "monthly" | "quarterly" | "yearly"
  /** Every n intervals (default 1). */
  every?: number
  /** `YYYY-MM-DD`. */
  nextDate: string
  endDate?: string
  /** Send automatically instead of creating a draft. */
  autoSend?: boolean
}

/** A cash discount: `percent` off when paid within `days`. */
export interface CashDiscount {
  percent: number
  days: number
}

/** A whole business document. */
export interface BusinessDocument {
  type: DocumentType
  status?: DocumentStatus
  /** The full number, e.g. `RE-2026-0042` (prefix included). */
  number: string
  /** Document date, `YYYY-MM-DD`. */
  date: string
  /** Delivery date, or the start of the service period, `YYYY-MM-DD`. */
  serviceFrom?: string
  /** End of the service period; without it `serviceFrom` is the delivery date. */
  serviceTo?: string
  /** Quotes: valid until, `YYYY-MM-DD`. */
  validUntil?: string
  /** Invoices: payment due, `YYYY-MM-DD`. */
  dueDate?: string
  /** Days from the document date to `dueDate`. */
  paymentTermDays?: number
  /** E.g. “Zahlung sofort nach Rechnungseingang ohne Abzüge.” */
  paymentTerms?: string
  cashDiscount?: CashDiscount
  recipient: Recipient
  /** The customer's reference or order number, “Ihre Referenz”. */
  reference?: string
  /** Our reference, “Unser Zeichen”. */
  ourReference?: string
  /** Our contact person for the customer, “Ihr Ansprechpartner”. */
  contactPerson?: string
  /** Buyer reference: the Leitweg-ID of public-sector customers (XRechnung BT-10). */
  buyerReference?: string
  /** The quote an invoice bills, the invoice a storno cancels, … */
  related?: DocumentReference
  subject?: string
  intro?: string
  closing?: string
  lines: LineItemsValue
  sender: Sender
  /** Payments received (status and open amount). */
  payments?: Payment[]
  /** Final invoices: the down payments to deduct. */
  downPayments?: DownPayment[]
  /** Reminders and dunning letters. */
  dunning?: Dunning
  recurring?: RecurringSettings
  /** Colour of the letterhead, rules and footer, `#rrggbb`. */
  accent?: string
  /** `classic` (Klassisch): letterhead on white; `modern`: an accent band across the top. */
  template?: "classic" | "modern"
  /** Pages after the first: a slim running head (`compact`) or the letterhead again. */
  followingPages?: "compact" | "letterhead"
  /** Print a GiroCode (EPC QR) for the transfer on invoices (default true when EUR and IBAN). */
  giroCode?: boolean
  /** Embed the ZUGFeRD / Factur-X XML in the PDF (default true for invoice types). */
  eInvoice?: boolean
  language?: DocumentLanguage
  /** ISO 4217 code; amounts are its cents. */
  currency?: string
  /** Formatting of numbers, money and dates (default: de-DE for German, en-US for English). */
  locale?: string
}

/** `YYYY-MM-DD` plus `days` (calendar days, UTC). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return date
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Whole days from `from` to `to` (`YYYY-MM-DD`). */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`)
  const b = Date.parse(`${to}T00:00:00Z`)
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.round((b - a) / 86_400_000)
}

/** Formats `YYYY-MM-DD` as a date of `locale` (de-DE: 05.12.2026). */
export function formatDate(date: string | undefined, locale = "en-US"): string {
  if (!date) return ""
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return date
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(d)
}

/** The locale of a document: its own, else de-DE for German and en-GB for English. */
export function documentLocale(
  doc: Pick<BusinessDocument, "locale" | "language">
) {
  return doc.locale ?? (doc.language === "en" ? "en-US" : "de-DE")
}

/** Street, postal code, city and country of a recipient, parsed from its lines when needed. */
export function structuredAddress(recipient: Recipient) {
  const lines = recipient.address.map((l) => l.trim()).filter(Boolean)
  const cityIndex = lines.findIndex((l) => /^\d{4,5}\s+\S/.test(l))
  const cityLine = cityIndex >= 0 ? lines[cityIndex] : undefined
  const match = cityLine ? /^(\d{4,5})\s+(.+)$/.exec(cityLine) : null
  return {
    street:
      recipient.street ?? (cityIndex > 0 ? lines[cityIndex - 1] : lines[0]),
    postalCode: recipient.postalCode ?? match?.[1],
    city: recipient.city ?? match?.[2],
    countryCode: recipient.countryCode ?? "DE",
  }
}

/* ------------------------------------------------------------------------------------------------
 * Amounts and payment state
 * ---------------------------------------------------------------------------------------------- */

/** Everything the PDF, the XML and the lists print, in cents. */
export interface DocumentAmounts {
  totals: DocumentTotals
  /** Σ deducted down payments (gross). */
  prepaid: number
  /** What the document asks to pay: gross − prepaid (dunning: open + fee + interest). */
  due: number
  /** Dunning letters. */
  open: number
  fee: number
  interest: number
  /** The cash discount, when one is set. */
  cashDiscount?: { amount: number; until: string; pay: number }
}

/** Interest on one overdue invoice: amount × rate × days ÷ 365, rounded. */
export function dunningInterest(
  item: DunningItem,
  rate: number,
  until: string
): number {
  const days = Math.max(0, daysBetween(item.dueDate, until))
  return Number(
    roundDiv(
      BigInt(item.amount) * scaled(rate, 100) * BigInt(days),
      BigInt(BP) * BigInt(365)
    )
  )
}

/** The totals, prepayments, cash discount and dunning amounts of a document. */
export function documentAmounts(doc: BusinessDocument): DocumentAmounts {
  const totals = computeTotals(doc.lines.items, doc.lines)
  if (DUNNING_TYPES.includes(doc.type) && doc.dunning) {
    const until = doc.dunning.interestUntil ?? doc.date
    const open = doc.dunning.invoices.reduce((s, i) => s + i.amount, 0)
    const interest = doc.dunning.invoices.reduce(
      (s, i) => s + dunningInterest(i, doc.dunning!.interestRate, until),
      0
    )
    return {
      totals,
      prepaid: 0,
      open,
      fee: doc.dunning.fee,
      interest,
      due: open + doc.dunning.fee + interest,
    }
  }
  const prepaid = (doc.downPayments ?? []).reduce((s, d) => s + d.gross, 0)
  const due = totals.gross - prepaid
  const cash =
    doc.cashDiscount && doc.cashDiscount.percent > 0
      ? {
          amount: percentOf(due, doc.cashDiscount.percent),
          until: addDays(doc.date, doc.cashDiscount.days),
          pay: due - percentOf(due, doc.cashDiscount.percent),
        }
      : undefined
  return {
    totals,
    prepaid,
    due,
    open: due,
    fee: 0,
    interest: 0,
    cashDiscount: cash,
  }
}

/** Paid and open amounts of an invoice, and the status that follows from them. */
export function paymentState(doc: BusinessDocument, today?: string) {
  const { due } = documentAmounts(doc)
  const paid = (doc.payments ?? []).reduce((s, p) => s + p.amount, 0)
  const open = due - paid
  const overdue =
    !!today && !!doc.dueDate && open > 0 && daysBetween(doc.dueDate, today) > 0
  const status: DocumentStatus =
    doc.status === "draft" || doc.status === "cancelled"
      ? doc.status
      : due > 0 && open <= 0
        ? "paid"
        : overdue
          ? "overdue"
          : paid > 0
            ? "partially-paid"
            : (doc.status ?? "draft")
  return {
    due,
    paid,
    open,
    progress: due > 0 ? Math.min(1, paid / due) : 0,
    status,
  }
}

/** The day after `date` by `settings` (every n weeks, months, quarters or years). */
export function nextRecurringDate(
  settings: Pick<RecurringSettings, "interval" | "every">,
  date: string
): string {
  const every = settings.every ?? 1
  if (settings.interval === "weekly") return addDays(date, 7 * every)
  const months =
    (settings.interval === "monthly"
      ? 1
      : settings.interval === "quarterly"
        ? 3
        : 12) * every
  const d = new Date(`${date}T00:00:00Z`)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + months)
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)
  ).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}

/* ------------------------------------------------------------------------------------------------
 * Lifecycle
 * ---------------------------------------------------------------------------------------------- */

/** What a document can turn into. */
export type DeriveKind =
  | "order-confirmation"
  | "delivery-note"
  | "invoice"
  | "down-payment"
  | "final-invoice"
  | "credit-note"
  | "cancellation"
  | "reminder"
  | "dunning-1"
  | "dunning-2"

export interface DeriveOptions {
  /** The new document's number (from its number range). */
  number: string
  /** Default: the source's date. */
  date?: string
  /** Down payments: the share of the order in percent (default 30). */
  percent?: number
  /** Final invoices: the down payments already invoiced. */
  downPayments?: DownPayment[]
  /** Dunning letters: fee in cents and yearly interest in percent. */
  fee?: number
  interestRate?: number
  /** Dunning letters: days to the new deadline (default 7). */
  payWithinDays?: number
  /** Days to pay for new invoices (default: the source's, else 14). */
  paymentTermDays?: number
}

/** The kinds a document of `type` can be turned into. */
export function deriveKinds(type: DocumentType): DeriveKind[] {
  switch (type) {
    case "quote":
      return ["order-confirmation", "invoice", "down-payment"]
    case "order-confirmation":
      return ["delivery-note", "invoice", "down-payment", "final-invoice"]
    case "invoice":
    case "final-invoice":
    case "down-payment":
      return [
        "reminder",
        "dunning-1",
        "dunning-2",
        "credit-note",
        "cancellation",
      ]
    case "reminder":
      return ["dunning-1"]
    case "dunning-1":
      return ["dunning-2"]
    default:
      return []
  }
}

/**
 * Makes the follow-up document of `from`: an invoice or order confirmation from a quote, a
 * down-payment invoice (a share of each VAT rate), a final invoice that deducts the down
 * payments, a storno (cancellation: every quantity negated, referencing the invoice), a credit
 * note, or a reminder / dunning letter listing the open amount with fee and interest. Pure: the
 * app stores the result and assigns ids.
 */
export function deriveDocument(
  from: BusinessDocument,
  kind: DeriveKind,
  options: DeriveOptions
): BusinessDocument {
  const date = options.date ?? from.date
  const related: DocumentReference = {
    type: from.type,
    number: from.number,
    date: from.date,
  }
  const base: BusinessDocument = {
    ...from,
    type: kind,
    status: "draft",
    number: options.number,
    date,
    related,
    payments: undefined,
    recurring: undefined,
    validUntil: undefined,
    dunning: undefined,
    downPayments: undefined,
  }
  const days = options.paymentTermDays ?? from.paymentTermDays ?? 14
  const billing = {
    paymentTermDays: days,
    dueDate: addDays(date, days),
  }
  switch (kind) {
    case "order-confirmation":
    case "delivery-note":
      return { ...base, dueDate: undefined }
    case "invoice":
      return { ...base, ...billing }
    case "credit-note":
      return { ...base, dueDate: undefined, cashDiscount: undefined }
    case "cancellation":
      return {
        ...base,
        dueDate: undefined,
        cashDiscount: undefined,
        downPayments: from.downPayments,
        lines: {
          ...from.lines,
          items: from.lines.items.map((item) =>
            item.kind === "item"
              ? { ...item, id: lineId(), quantity: -item.quantity }
              : { ...item, id: lineId() }
          ),
        },
      }
    case "down-payment": {
      const percent = options.percent ?? 30
      const totals = computeTotals(from.lines.items, from.lines)
      return {
        ...base,
        ...billing,
        lines: {
          ...from.lines,
          priceMode: "net",
          discount: 0,
          items: totals.groups.map((group) => ({
            id: lineId(),
            kind: "item" as const,
            description: `${percent} % ${from.number}`,
            quantity: 1,
            unit: "flat",
            unitPrice: percentOf(group.net, percent),
            discount: 0,
            vatRate: group.rate,
          })),
        },
      }
    }
    case "final-invoice":
      return { ...base, ...billing, downPayments: options.downPayments ?? [] }
    case "reminder":
    case "dunning-1":
    case "dunning-2": {
      const fromDunning = from.dunning
      const state = paymentState(from)
      const invoices: DunningItem[] = fromDunning
        ? fromDunning.invoices
        : [
            {
              number: from.number,
              date: from.date,
              dueDate: from.dueDate ?? from.date,
              amount: state.open,
            },
          ]
      const level = kind === "reminder" ? 0 : kind === "dunning-1" ? 1 : 2
      return {
        ...base,
        lines: { ...from.lines, items: [] },
        cashDiscount: undefined,
        dueDate: addDays(date, options.payWithinDays ?? 7),
        dunning: {
          invoices,
          fee: options.fee ?? [0, 500, 1000][level],
          interestRate: options.interestRate ?? (level === 0 ? 0 : 11.27),
          interestUntil: date,
          payBy: addDays(date, options.payWithinDays ?? 7),
        },
      }
    }
  }
}

/* ------------------------------------------------------------------------------------------------
 * E-invoice checks
 * ---------------------------------------------------------------------------------------------- */

export type EInvoiceCheckId =
  | "number"
  | "date"
  | "sellerName"
  | "sellerAddress"
  | "sellerTaxId"
  | "sellerContact"
  | "buyerName"
  | "buyerAddress"
  | "buyerReference"
  | "deliveryDate"
  | "dueDate"
  | "paymentMeans"
  | "positions"
  | "related"

/** One requirement of EN 16931 / XRechnung and whether the document meets it. */
export interface EInvoiceCheck {
  id: EInvoiceCheckId
  ok: boolean
  /** Required by XRechnung only (ZUGFeRD EN 16931 does not insist). */
  xrechnungOnly?: boolean
}

/**
 * The fields an e-invoice needs: seller name, address and VAT ID or tax number, seller contact
 * (XRechnung), buyer name and address, buyer reference / Leitweg-ID (XRechnung), delivery date or
 * service period, due date or payment terms, IBAN for the transfer, at least one position, and the
 * invoice a storno or final invoice refers to.
 */
export function validateEInvoice(doc: BusinessDocument): EInvoiceCheck[] {
  const s = doc.sender
  const buyer = structuredAddress(doc.recipient)
  const needsRelated = doc.type === "cancellation" || doc.type === "credit-note"
  return [
    { id: "number", ok: !!doc.number.trim() },
    { id: "date", ok: !!doc.date },
    { id: "sellerName", ok: !!s.company.trim() },
    { id: "sellerAddress", ok: !!(s.street && s.postalCode && s.city) },
    { id: "sellerTaxId", ok: !!(s.vatId || s.taxId) },
    {
      id: "sellerContact",
      ok: !!(s.email && s.phone),
      xrechnungOnly: true,
    },
    { id: "buyerName", ok: !!doc.recipient.name.trim() },
    {
      id: "buyerAddress",
      ok: !!(buyer.street && buyer.postalCode && buyer.city),
    },
    {
      id: "buyerReference",
      ok: !!doc.buyerReference?.trim(),
      xrechnungOnly: true,
    },
    { id: "deliveryDate", ok: !!doc.serviceFrom },
    {
      id: "dueDate",
      ok:
        !!(doc.dueDate || doc.paymentTerms?.trim()) ||
        doc.type === "credit-note",
    },
    { id: "paymentMeans", ok: !!s.iban?.trim() || doc.type === "credit-note" },
    {
      id: "positions",
      ok: doc.lines.items.some((i) => i.kind === "item"),
    },
    ...(needsRelated
      ? [{ id: "related" as const, ok: !!doc.related?.number }]
      : []),
  ]
}
