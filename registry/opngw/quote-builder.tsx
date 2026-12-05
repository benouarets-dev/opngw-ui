"use client"

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  DownloadIcon,
  FileCode2Icon,
  GitBranchIcon,
  ImageIcon,
  PlusIcon,
  SaveIcon,
  SendIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  addDays,
  type BusinessDocument,
  type CashDiscount,
  type DeriveKind,
  deriveKinds,
  DOCUMENT_TYPES,
  documentAmounts,
  type DocumentStatus,
  type DocumentType,
  DUNNING_TYPES,
  type EInvoiceCheckId,
  formatMoney,
  INVOICE_TYPES,
  lineId,
  nextRecurringDate,
  paymentState,
  type Recipient,
  type RecurringSettings,
  validateEInvoice,
} from "@/components/opngw/business-document"
import { DatePicker } from "@/components/opngw/date-picker"
import {
  DEFAULT_FONT_URLS,
  type DocumentFonts,
  fetchDocumentFonts,
  type RenderOptions,
  renderBusinessDocument,
  toXRechnungXml,
  toZugferdXml,
} from "@/components/opngw/invoice-pdf"
import {
  type Article,
  LineItemsEditor,
  type LineItemsEditorLabels,
  type UnitOption,
} from "@/components/opngw/line-items-editor"
import { NumberInput } from "@/components/opngw/number-input"
import {
  PdfViewer,
  type PdfViewerLabels,
  type PdfZoom,
} from "@/components/opngw/pdf-viewer"
import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Types
 * ---------------------------------------------------------------------------------------------- */

/** A customer the customer search returns. */
export interface Customer extends Recipient {
  id: string
}

/** A number range per document type, e.g. `RE-2026-` with the next number 42 and 4 digits. */
export interface NumberSeries {
  id: string
  label: string
  type: DocumentType
  prefix: string
  next: number
  /** Zero-padding of the running number (default 4). */
  digits?: number
}

/** A reusable intro or closing text; may use the renderer's placeholders such as `{dueDate}`. */
export interface TextTemplate {
  id: string
  label: string
  kind: "intro" | "closing"
  text: string
  /** The document types it is offered for (default: all). */
  types?: DocumentType[]
}

/** A payment term: the due date is `days` after the document date, optionally with Skonto. */
export interface PaymentTerm {
  id: string
  label: string
  days: number
  /** The printed text; `{dueDate}` and `{days}` are filled in. */
  text: string
  cashDiscount?: CashDiscount
}

type Section =
  | "customer"
  | "document"
  | "positions"
  | "texts"
  | "payment"
  | "einvoice"
  | "letterhead"

/** The texts of the quote builder (the editor; the PDF's texts follow the document language). */
export interface QuoteBuilderLabels {
  types: Record<DocumentType, string>
  statuses: Record<DocumentStatus, string>
  derive: Record<DeriveKind, string>
  sections: Record<Section, string>
  checks: Record<EInvoiceCheckId, string>
  edit: string
  preview: string
  views: string
  resize: string
  documentType: string
  status: string
  followUp: string
  save: string
  saving: string
  send: string
  sending: string
  download: string
  downloadXml: string
  xrechnungUbl: string
  xrechnungCii: string
  zugferdXml: string
  rendering: string
  renderFailed: string
  series: string
  number: string
  date: string
  dateKind: string
  deliveryDate: string
  servicePeriod: string
  serviceFrom: string
  serviceTo: string
  validUntil: string
  related: string
  relatedNumber: string
  relatedDate: string
  none: string
  contactPerson: string
  ourReference: string
  reference: string
  subject: string
  language: string
  languages: Record<"de" | "en", string>
  customer: string
  searchCustomers: string
  noCustomers: string
  createCustomer: string
  newCustomer: string
  recipientName: string
  attention: string
  address: string
  street: string
  postalCode: string
  city: string
  customerNumber: string
  customerEmail: string
  customerVatId: string
  buyerReference: string
  buyerReferenceHint: string
  cancel: string
  intro: string
  closing: string
  applyTemplate: string
  paymentTerm: string
  customPaymentTerm: string
  paymentTermDays: string
  paymentTerms: string
  cashDiscountPercent: string
  cashDiscountDays: string
  dueDate: string
  giroCode: string
  bankName: string
  accountHolder: string
  iban: string
  bic: string
  payments: string
  paymentDate: string
  paymentAmount: string
  addPayment: string
  removePayment: string
  paid: string
  open: string
  recurring: string
  recurringInterval: string
  intervals: Record<RecurringSettings["interval"], string>
  every: string
  nextDate: string
  endDate: string
  dunningFee: string
  interestRate: string
  payBy: string
  downPayments: string
  eInvoiceEmbed: string
  eInvoiceHint: string
  xrechnungOnly: string
  checksOk: string
  checksMissing: string
  layout: string
  layouts: Record<"classic" | "modern", string>
  followingPages: string
  followingPagesOptions: Record<"compact" | "letterhead", string>
  accent: string
  logo: string
  uploadLogo: string
  removeLogo: string
  company: string
  country: string
  phone: string
  email: string
  website: string
  taxId: string
  vatId: string
  owner: string
  managingDirector: string
  register: string
  net: string
  vat: string
  gross: string
  previewTitle: string
}

export const QUOTE_BUILDER_LABELS: QuoteBuilderLabels = {
  types: {
    quote: "Quote",
    "order-confirmation": "Order confirmation",
    "delivery-note": "Delivery note",
    invoice: "Invoice",
    "down-payment": "Down-payment invoice",
    "final-invoice": "Final invoice",
    "credit-note": "Credit note",
    cancellation: "Cancellation (storno)",
    reminder: "Payment reminder",
    "dunning-1": "1st dunning letter",
    "dunning-2": "2nd dunning letter",
  },
  statuses: {
    draft: "Draft",
    sent: "Sent",
    accepted: "Accepted",
    declined: "Declined",
    invoiced: "Invoiced",
    "partially-paid": "Partially paid",
    paid: "Paid",
    overdue: "Overdue",
    cancelled: "Cancelled",
  },
  derive: {
    "order-confirmation": "Create order confirmation",
    "delivery-note": "Create delivery note",
    invoice: "Convert to invoice",
    "down-payment": "Create down-payment invoice",
    "final-invoice": "Create final invoice",
    "credit-note": "Create credit note",
    cancellation: "Cancel (storno)",
    reminder: "Send payment reminder",
    "dunning-1": "Create 1st dunning letter",
    "dunning-2": "Create 2nd dunning letter",
  },
  sections: {
    customer: "Customer",
    document: "Document header",
    positions: "Positions",
    texts: "Texts",
    payment: "Payment and bank",
    einvoice: "E-invoice",
    letterhead: "Letterhead and layout",
  },
  checks: {
    number: "Document number",
    date: "Document date",
    sellerName: "Your company name",
    sellerAddress: "Your address",
    sellerTaxId: "Your VAT ID or tax number",
    sellerContact: "Your phone and email",
    buyerName: "Customer name",
    buyerAddress: "Customer street, postal code and city",
    buyerReference: "Buyer reference (Leitweg-ID)",
    deliveryDate: "Delivery date or service period",
    dueDate: "Due date or payment terms",
    paymentMeans: "IBAN for the transfer",
    positions: "At least one position",
    related: "The invoice it refers to",
  },
  edit: "Edit",
  preview: "Preview",
  views: "Editor and preview",
  resize: "Resize editor and preview",
  documentType: "Document type",
  status: "Status",
  followUp: "Follow-up documents",
  save: "Save",
  saving: "Saving…",
  send: "Send",
  sending: "Sending…",
  download: "PDF",
  downloadXml: "E-invoice XML",
  xrechnungUbl: "XRechnung (UBL)",
  xrechnungCii: "XRechnung (CII)",
  zugferdXml: "ZUGFeRD / Factur-X XML",
  rendering: "Updating preview…",
  renderFailed: "The PDF could not be rendered.",
  series: "Number range",
  number: "Number",
  date: "Document date",
  dateKind: "Delivery",
  deliveryDate: "Delivery date",
  servicePeriod: "Service period",
  serviceFrom: "From",
  serviceTo: "Until",
  validUntil: "Valid until",
  related: "Refers to",
  relatedNumber: "Its number",
  relatedDate: "Its date",
  none: "None",
  contactPerson: "Your contact person",
  ourReference: "Our reference",
  reference: "Customer reference",
  subject: "Subject",
  language: "Document language",
  languages: { de: "German", en: "English" },
  customer: "Customer",
  searchCustomers: "Search or create a customer…",
  noCustomers: "No customers found.",
  createCustomer: "Create customer",
  newCustomer: "New customer",
  recipientName: "Name / company",
  attention: "For the attention of",
  address: "Address",
  street: "Street",
  postalCode: "Postal code",
  city: "City",
  customerNumber: "Customer no.",
  customerEmail: "Customer email",
  customerVatId: "Customer VAT ID",
  buyerReference: "Leitweg-ID / buyer reference",
  buyerReferenceHint: "Required by public-sector customers (XRechnung).",
  cancel: "Cancel",
  intro: "Intro text",
  closing: "Closing text",
  applyTemplate: "Insert a template…",
  paymentTerm: "Payment terms",
  customPaymentTerm: "Custom",
  paymentTermDays: "Days to pay",
  paymentTerms: "Payment terms text",
  cashDiscountPercent: "Skonto %",
  cashDiscountDays: "Skonto within days",
  dueDate: "Due date",
  giroCode: "Print a GiroCode (EPC QR) for the transfer",
  bankName: "Bank",
  accountHolder: "Account holder",
  iban: "IBAN",
  bic: "BIC",
  payments: "Payments received",
  paymentDate: "Payment date",
  paymentAmount: "Amount",
  addPayment: "Record payment",
  removePayment: "Remove payment",
  paid: "Paid",
  open: "Open",
  recurring: "Recurring invoice",
  recurringInterval: "Interval",
  intervals: {
    weekly: "Weekly",
    monthly: "Monthly",
    quarterly: "Quarterly",
    yearly: "Yearly",
  },
  every: "Every",
  nextDate: "Next invoice on",
  endDate: "Ends on",
  dunningFee: "Dunning fee",
  interestRate: "Default interest (% p. a.)",
  payBy: "Pay by",
  downPayments: "Deducted down payments",
  eInvoiceEmbed: "Embed ZUGFeRD / Factur-X XML in the PDF",
  eInvoiceHint:
    "EN 16931 (ZUGFeRD COMFORT). B2B invoices in Germany must be e-invoices.",
  xrechnungOnly: "XRechnung",
  checksOk: "Ready for e-invoicing",
  checksMissing: "{count} missing",
  layout: "Template",
  layouts: { classic: "Classic", modern: "Modern" },
  followingPages: "Following pages",
  followingPagesOptions: { compact: "Slim header", letterhead: "Letterhead" },
  accent: "Brand colour",
  logo: "Logo",
  uploadLogo: "Upload logo",
  removeLogo: "Remove logo",
  company: "Company",
  country: "Country",
  phone: "Phone",
  email: "Email",
  website: "Website",
  taxId: "Tax number",
  vatId: "VAT ID",
  owner: "Owner",
  managingDirector: "Managing director",
  register: "Commercial register",
  net: "Net",
  vat: "VAT",
  gross: "Gross",
  previewTitle: "{type} {number}.pdf",
}

const STATUS_TONES: Record<DocumentStatus, Tone> = {
  draft: "neutral",
  sent: "info",
  accepted: "success",
  declined: "danger",
  invoiced: "info",
  "partially-paid": "warning",
  paid: "success",
  overdue: "danger",
  cancelled: "neutral",
}

/** `prefix` + the running number padded to `digits`. */
export function formatDocumentNumber(series: NumberSeries): string {
  return `${series.prefix}${String(series.next).padStart(series.digits ?? 4, "0")}`
}

/* ------------------------------------------------------------------------------------------------
 * Live preview: renders the PDF off the change handlers (debounced), read with
 * useSyncExternalStore. The first render starts with the first subscriber.
 * ---------------------------------------------------------------------------------------------- */

interface PreviewState {
  url?: string
  bytes?: Uint8Array
  rendering: boolean
  failed: boolean
}

const IDLE: PreviewState = { rendering: true, failed: false }

type PreviewOptions = RenderOptions & {
  fontUrls?: Partial<Record<keyof DocumentFonts, string>> | false
}

/** Renders with the fonts at `fontUrls` (standard Helvetica when they cannot be loaded). */
async function renderPreview(doc: BusinessDocument, options: PreviewOptions) {
  const { fontUrls, ...rest } = options
  const fonts = fontUrls
    ? await fetchDocumentFonts(fontUrls).catch(() => undefined)
    : undefined
  return renderBusinessDocument(doc, { ...rest, fonts })
}

function createPreview(
  initial: BusinessDocument,
  initialOptions: PreviewOptions
) {
  let state: PreviewState = IDLE
  let latest = initial
  let options = initialOptions
  let run = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let started = false
  const urls: string[] = []
  const listeners = new Set<() => void>()
  const set = (next: Partial<PreviewState>) => {
    state = { ...state, ...next }
    for (const listener of listeners) listener()
  }

  async function now(
    doc: BusinessDocument,
    with_: PreviewOptions = options
  ): Promise<Uint8Array> {
    clearTimeout(timer)
    latest = doc
    options = with_
    const mine = ++run
    set({ rendering: true })
    try {
      const bytes = await renderPreview(doc, with_)
      if (mine === run) {
        const url = URL.createObjectURL(
          new Blob([bytes as BlobPart], { type: "application/pdf" })
        )
        urls.push(url)
        // The viewer lets go of the previous document a second after the switch.
        while (urls.length > 3) URL.revokeObjectURL(urls.shift()!)
        set({ url, bytes, rendering: false, failed: false })
      }
      return bytes
    } catch (error) {
      if (mine === run) set({ rendering: false, failed: true })
      throw error
    }
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      if (!started) {
        started = true
        void now(latest).catch(() => {})
      }
      return () => {
        listeners.delete(listener)
        setTimeout(() => {
          if (listeners.size > 0) return
          clearTimeout(timer)
          run++
          for (const url of urls.splice(0)) URL.revokeObjectURL(url)
          started = false
          state = IDLE
        }, 2000)
      }
    },
    /** Renders `doc` after `delay` ms of quiet. */
    request(doc: BusinessDocument, with_: PreviewOptions, delay: number) {
      latest = doc
      options = with_
      clearTimeout(timer)
      set({ rendering: true })
      timer = setTimeout(() => void now(doc, with_).catch(() => {}), delay)
    },
    /** Renders `doc` right away and returns its bytes. */
    now,
  }
}

/* ------------------------------------------------------------------------------------------------
 * Remembered view settings (split position, preview zoom): localStorage, per browser.
 * ---------------------------------------------------------------------------------------------- */

const storeListeners = new Set<() => void>()
function subscribeStored(listener: () => void) {
  storeListeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    storeListeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}
function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Private mode or blocked storage: the setting lasts for this page only.
  }
  for (const listener of storeListeners) listener()
}
function useStored(key: string) {
  return React.useSyncExternalStore(
    subscribeStored,
    () => readStored(key),
    () => null
  )
}

function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ------------------------------------------------------------------------------------------------
 * Builder
 * ---------------------------------------------------------------------------------------------- */

export interface QuoteBuilderProps {
  /** The document to start from (type, number, dates, customer, lines, sender …). */
  defaultDraft: BusinessDocument
  onDraftChange?: (draft: BusinessDocument) => void
  onSave?: (draft: BusinessDocument) => void | Promise<void>
  /** Gets the draft and the bytes of its PDF (with the embedded e-invoice). */
  onSend?: (draft: BusinessDocument, pdf: Uint8Array) => void | Promise<void>
  /**
   * Makes a follow-up document: invoice from a quote, storno, reminder, dunning letters, down
   * payment and final invoice (see `deriveDocument`). Return it to edit it here.
   */
  onDerive?: (
    draft: BusinessDocument,
    kind: DeriveKind
  ) => BusinessDocument | void | Promise<BusinessDocument | void>
  onSearchCustomers?: (query: string) => Promise<Customer[]>
  /** Turns on inline creation in the customer select. */
  onCreateCustomer?: (
    customer: Omit<Customer, "id" | "number">
  ) => Promise<Customer>
  onSearchArticles?: (query: string) => Promise<Article[]>
  /** The recurring-invoice settings changed (the app schedules the next invoice). */
  onRecurringChange?: (
    settings: RecurringSettings | undefined,
    draft: BusinessDocument
  ) => void
  series?: NumberSeries[]
  textTemplates?: TextTemplate[]
  paymentTerms?: PaymentTerm[]
  units?: UnitOption[]
  vatRates?: number[]
  /** `YYYY-MM-DD`; enables the “overdue” status. */
  today?: string
  /** Formatting in the editor; defaults to the draft's locale, then en-US. */
  locale?: string
  /** Defaults to the draft's currency, then EUR. */
  currency?: string
  /** Texts printed on the PDF (overrides of the language's). */
  pdfLabels?: RenderOptions["labels"]
  /** TrueType fonts of the PDF; `false` uses standard Helvetica. */
  fontUrls?: Partial<Record<keyof DocumentFonts, string>> | false
  /** Milliseconds of quiet before the preview renders again. */
  debounce?: number
  /** The pdf.js worker of the preview. */
  workerSrc?: string
  /** localStorage key prefix of the remembered split and zoom. */
  storageKey?: string
  labels?: Partial<QuoteBuilderLabels>
  lineItemsLabels?: Partial<LineItemsEditorLabels>
  viewerLabels?: Partial<PdfViewerLabels>
  className?: string
}

/**
 * A sevDesk-style document editor for quotes, order confirmations, delivery notes, invoices, down
 * payment and final invoices, credit notes, stornos and dunning letters. A slim bar on top holds
 * type, number, status, document language and the actions (follow-up documents, PDF and
 * e-invoice downloads, save, send). On the left, collapsible sections — customer (with inline
 * creation), document header, positions (`LineItemsEditor`, the centrepiece), texts, payment and
 * bank (terms with Skonto, due date, GiroCode, payments received, recurring schedule, dunning
 * fees), e-invoice (a checklist of the fields ZUGFeRD and XRechnung need) and letterhead — above a
 * sticky net / VAT / gross bar. On the right the real PDF (`renderBusinessDocument`), rendered
 * again a moment after every change; a splitter sets the widths, and split and zoom are
 * remembered. Narrow screens get Edit and Preview tabs.
 */
export function QuoteBuilder({
  defaultDraft,
  onDraftChange,
  onSave,
  onSend,
  onDerive,
  onSearchCustomers,
  onCreateCustomer,
  onSearchArticles,
  onRecurringChange,
  series = [],
  textTemplates = [],
  paymentTerms = [],
  units,
  vatRates,
  today,
  locale: localeProp,
  currency: currencyProp,
  pdfLabels,
  fontUrls = DEFAULT_FONT_URLS,
  debounce = 350,
  workerSrc,
  storageKey = "opngw.quote-builder",
  labels: custom,
  lineItemsLabels,
  viewerLabels,
  className,
}: QuoteBuilderProps) {
  const labels: QuoteBuilderLabels = { ...QUOTE_BUILDER_LABELS, ...custom }
  const [draft, setDraft] = React.useState(defaultDraft)
  const locale = localeProp ?? draft.locale ?? "en-US"
  const currency = currencyProp ?? draft.currency ?? "EUR"
  const options: PreviewOptions = { labels: pdfLabels, fontUrls }
  const [preview] = React.useState(() => createPreview(defaultDraft, options))
  const pdf = React.useSyncExternalStore(
    preview.subscribe,
    preview.getSnapshot,
    () => IDLE
  )
  const [view, setView] = React.useState<"edit" | "preview">("edit")
  const [busy, setBusy] = React.useState<string>()
  const customers = React.useRef(new Map<string, Customer>())
  const [creating, setCreating] = React.useState<string>()
  const id = React.useId()
  const splitStored = useStored(`${storageKey}.split`)
  const zoomStored = useStored(`${storageKey}.zoom`)
  const split = Math.min(70, Math.max(30, Number(splitStored) || 52))
  const zoom: PdfZoom | undefined =
    zoomStored === "width" || zoomStored === "page"
      ? zoomStored
      : zoomStored && Number(zoomStored) > 0
        ? Number(zoomStored)
        : undefined
  const grid = React.useRef<HTMLDivElement>(null)

  const money = (cents: number) => formatMoney(cents, locale, currency)
  const isInvoice = INVOICE_TYPES.includes(draft.type)
  const isDunning = DUNNING_TYPES.includes(draft.type)
  const billing =
    isInvoice && draft.type !== "credit-note" && draft.type !== "cancellation"
  const amounts = documentAmounts(draft)
  const state = paymentState(draft, today)
  const status = isInvoice ? state.status : (draft.status ?? "draft")
  const checks = validateEInvoice(draft)
  const missing = checks.filter((c) => !c.ok && !c.xrechnungOnly)

  function replace(next: BusinessDocument, delay = debounce) {
    setDraft(next)
    onDraftChange?.(next)
    preview.request(next, options, delay)
  }

  function update(changes: Partial<BusinessDocument>) {
    replace({ ...draft, ...changes })
  }

  function updateRecipient(changes: Partial<Recipient>) {
    update({ recipient: { ...draft.recipient, ...changes } })
  }

  function updateSender(changes: Partial<BusinessDocument["sender"]>) {
    update({ sender: { ...draft.sender, ...changes } })
  }

  function updateRecurring(changes: Partial<RecurringSettings> | undefined) {
    const recurring: RecurringSettings | undefined = changes
      ? {
          active: true,
          interval: "monthly",
          nextDate: nextRecurringDate({ interval: "monthly" }, draft.date),
          ...draft.recurring,
          ...changes,
        }
      : undefined
    update({ recurring })
    onRecurringChange?.(recurring, { ...draft, recurring })
  }

  function changeDate(date: string | null) {
    if (!date) return
    update({
      date,
      ...(draft.paymentTermDays !== undefined
        ? { dueDate: addDays(date, draft.paymentTermDays) }
        : {}),
    })
  }

  function changeTerm(termId: string) {
    const term = paymentTerms.find((t) => t.id === termId)
    if (!term) return
    update({
      paymentTermDays: term.days,
      paymentTerms: term.text,
      cashDiscount: term.cashDiscount,
      dueDate: addDays(draft.date, term.days),
    })
  }

  function changeType(type: DocumentType) {
    const range = series.find((s) => s.type === type)
    update({ type, ...(range ? { number: formatDocumentNumber(range) } : {}) })
  }

  async function searchCustomers(query: string): Promise<SelectOption[]> {
    const found = (await onSearchCustomers?.(query)) ?? []
    for (const customer of found) customers.current.set(customer.id, customer)
    return found.map((customer) => ({
      value: customer.id,
      label: customer.name,
      description: [customer.number, customer.address.join(", ")]
        .filter(Boolean)
        .join(" · "),
    }))
  }

  function pickCustomer(customerId: string | null) {
    const customer = customerId ? customers.current.get(customerId) : undefined
    if (customer) update({ recipient: { ...customer } })
  }

  function insertTemplate(kind: "intro" | "closing", templateId: string) {
    const template = textTemplates.find((t) => t.id === templateId)
    if (template) update({ [kind]: template.text })
  }

  async function pickLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    const logo = await toPngDataUrl(file, 1000)
    if (logo) updateSender({ logo })
  }

  async function run(kind: string, task: () => Promise<void>) {
    setBusy(kind)
    try {
      await task()
    } finally {
      setBusy(undefined)
    }
  }

  const save = () => run("save", async () => void (await onSave?.(draft)))
  const send = () =>
    run("send", async () => {
      const bytes = await preview.now(draft, options)
      await onSend?.(draft, bytes)
    })
  const derive = (kind: DeriveKind) =>
    run(kind, async () => {
      const next = await onDerive?.(draft, kind)
      if (next) replace(next, 0)
    })

  function storeSplit(percent: number) {
    writeStored(
      `${storageKey}.split`,
      String(Math.round(Math.min(70, Math.max(30, percent))))
    )
  }

  const title = labels.previewTitle
    .replace("{type}", labels.types[draft.type])
    .replace("{number}", draft.number)
  const intros = textTemplates.filter(
    (t) => t.kind === "intro" && (!t.types || t.types.includes(draft.type))
  )
  const closings = textTemplates.filter(
    (t) => t.kind === "closing" && (!t.types || t.types.includes(draft.type))
  )
  const ranges = series.filter((s) => s.type === draft.type)
  const term = paymentTerms.find(
    (t) => t.days === draft.paymentTermDays && t.text === draft.paymentTerms
  )
  const period = draft.serviceTo !== undefined
  const kinds = onDerive ? deriveKinds(draft.type) : []
  const fileBase = draft.number || labels.types[draft.type]

  const field = (
    key: string,
    label: string,
    control: (fieldId: string) => React.ReactNode,
    className?: string,
    hint?: string
  ) => (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={`${id}-${key}`} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {control(`${id}-${key}`)}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
  const text = (
    key: string,
    label: string,
    value: string | undefined,
    onChange: (value: string) => void,
    className?: string,
    hint?: string
  ) =>
    field(
      key,
      label,
      (fieldId) => (
        <Input
          id={fieldId}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ),
      className,
      hint
    )
  const date = (
    label: string,
    value: string | undefined,
    onChange: (value: string | null) => void
  ) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span
        className="text-xs leading-none font-medium text-muted-foreground select-none"
        aria-hidden
      >
        {label}
      </span>
      <DatePicker
        label={label}
        locale={locale}
        value={value ?? null}
        onValueChange={onChange}
      />
    </div>
  )
  const senderText = (key: keyof BusinessDocument["sender"], label: string) =>
    text(`sender-${key}`, label, draft.sender[key] as string | undefined, (v) =>
      updateSender({ [key]: v || undefined })
    )

  const customerSection = (
    <div className="grid gap-3 sm:grid-cols-2">
      {onSearchCustomers &&
        field(
          "customer",
          labels.customer,
          (fieldId) => (
            <SelectBox
              id={fieldId}
              searchable
              creatable={!!onCreateCustomer}
              onCreate={(name) => setCreating(name)}
              value={draft.recipient.id ?? null}
              options={
                draft.recipient.id
                  ? [{ value: draft.recipient.id, label: draft.recipient.name }]
                  : []
              }
              onSearch={searchCustomers}
              onValueChange={pickCustomer}
              labels={{
                placeholder: labels.searchCustomers,
                empty: labels.noCustomers,
              }}
            />
          ),
          "sm:col-span-2"
        )}
      {creating !== undefined && onCreateCustomer && (
        <NewCustomer
          name={creating}
          labels={labels}
          onCancel={() => setCreating(undefined)}
          onCreate={async (customer) => {
            const created = await onCreateCustomer(customer)
            customers.current.set(created.id, created)
            setCreating(undefined)
            update({ recipient: { ...created } })
          }}
        />
      )}
      {text("name", labels.recipientName, draft.recipient.name, (v) =>
        updateRecipient({ name: v })
      )}
      {text("attention", labels.attention, draft.recipient.contactPerson, (v) =>
        updateRecipient({ contactPerson: v || undefined })
      )}
      {field("address", labels.address, (fieldId) => (
        <Textarea
          id={fieldId}
          rows={3}
          value={draft.recipient.address.join("\n")}
          onChange={(event) =>
            updateRecipient({
              address: event.target.value.split("\n"),
              street: undefined,
              postalCode: undefined,
              city: undefined,
            })
          }
        />
      ))}
      <div className="grid content-start gap-3">
        {text(
          "customer-number",
          labels.customerNumber,
          draft.recipient.number,
          (v) => updateRecipient({ number: v || undefined })
        )}
        {text(
          "customer-email",
          labels.customerEmail,
          draft.recipient.email,
          (v) => updateRecipient({ email: v || undefined })
        )}
      </div>
      {text("customer-vat", labels.customerVatId, draft.recipient.vatId, (v) =>
        updateRecipient({ vatId: v || undefined })
      )}
      {text(
        "leitweg",
        labels.buyerReference,
        draft.buyerReference,
        (v) => update({ buyerReference: v || undefined }),
        undefined,
        labels.buyerReferenceHint
      )}
    </div>
  )

  const documentSection = (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
      {ranges.length > 0 &&
        field("series", labels.series, (fieldId) => (
          <NativeSelect
            id={fieldId}
            className="w-full"
            value={
              ranges.find((r) => draft.number.startsWith(r.prefix))?.id ?? ""
            }
            onChange={(event) => {
              const range = ranges.find((r) => r.id === event.target.value)
              if (range) update({ number: formatDocumentNumber(range) })
            }}
          >
            {ranges.map((range) => (
              <NativeSelectOption key={range.id} value={range.id}>
                {range.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ))}
      {date(labels.date, draft.date, changeDate)}
      {draft.type === "quote" &&
        date(labels.validUntil, draft.validUntil, (v) =>
          update({ validUntil: v ?? undefined })
        )}
      {!isDunning && (
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2 2xl:col-span-3">
          <span
            id={`${id}-date-kind`}
            className="text-xs font-medium text-muted-foreground"
          >
            {labels.dateKind}
          </span>
          <div className="flex flex-wrap items-end gap-3">
            <div
              role="radiogroup"
              aria-labelledby={`${id}-date-kind`}
              className="inline-flex rounded-lg border p-0.5"
            >
              {([false, true] as const).map((isPeriod) => (
                <button
                  key={String(isPeriod)}
                  type="button"
                  role="radio"
                  aria-checked={period === isPeriod}
                  onClick={() =>
                    update({
                      serviceTo: isPeriod
                        ? (draft.serviceTo ?? draft.serviceFrom ?? draft.date)
                        : undefined,
                    })
                  }
                  className="rounded-md px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:font-medium aria-checked:text-foreground"
                >
                  {isPeriod ? labels.servicePeriod : labels.deliveryDate}
                </button>
              ))}
            </div>
            <div className="min-w-40 flex-1">
              {date(
                period ? labels.serviceFrom : labels.deliveryDate,
                draft.serviceFrom,
                (v) => update({ serviceFrom: v ?? undefined })
              )}
            </div>
            {period && (
              <div className="min-w-40 flex-1">
                {date(labels.serviceTo, draft.serviceTo, (v) =>
                  update({ serviceTo: v ?? draft.serviceFrom })
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {field("related", labels.related, (fieldId) => (
        <NativeSelect
          id={fieldId}
          className="w-full"
          value={draft.related?.type ?? ""}
          onChange={(event) =>
            update({
              related: event.target.value
                ? {
                    number: "",
                    ...draft.related,
                    type: event.target.value as DocumentType,
                  }
                : undefined,
            })
          }
        >
          <NativeSelectOption value="">{labels.none}</NativeSelectOption>
          {DOCUMENT_TYPES.map((type) => (
            <NativeSelectOption key={type} value={type}>
              {labels.types[type]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ))}
      {draft.related && (
        <>
          {text(
            "related-number",
            labels.relatedNumber,
            draft.related.number,
            (v) => update({ related: { ...draft.related!, number: v } })
          )}
          {date(labels.relatedDate, draft.related.date, (v) =>
            update({ related: { ...draft.related!, date: v ?? undefined } })
          )}
        </>
      )}
      {text("contact", labels.contactPerson, draft.contactPerson, (v) =>
        update({ contactPerson: v || undefined })
      )}
      {text("our-ref", labels.ourReference, draft.ourReference, (v) =>
        update({ ourReference: v || undefined })
      )}
      {text("reference", labels.reference, draft.reference, (v) =>
        update({ reference: v || undefined })
      )}
      {text(
        "subject",
        labels.subject,
        draft.subject,
        (v) => update({ subject: v || undefined }),
        "sm:col-span-2 2xl:col-span-3"
      )}
    </div>
  )

  const paymentSection = (
    <div className="flex flex-col gap-5">
      {billing && (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {field("term", labels.paymentTerm, (fieldId) => (
            <NativeSelect
              id={fieldId}
              className="w-full"
              value={term?.id ?? ""}
              onChange={(event) => changeTerm(event.target.value)}
            >
              {!term && (
                <NativeSelectOption value="">
                  {labels.customPaymentTerm}
                </NativeSelectOption>
              )}
              {paymentTerms.map((t) => (
                <NativeSelectOption key={t.id} value={t.id}>
                  {t.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ))}
          {field("days", labels.paymentTermDays, (fieldId) => (
            <NumberInput
              id={fieldId}
              min={0}
              max={365}
              locale={locale}
              value={draft.paymentTermDays ?? null}
              onValueChange={(days) =>
                update({
                  paymentTermDays: days ?? undefined,
                  dueDate:
                    days === null ? draft.dueDate : addDays(draft.date, days),
                })
              }
            />
          ))}
          {date(labels.dueDate, draft.dueDate, (v) =>
            update({ dueDate: v ?? undefined })
          )}
          {field(
            "terms-text",
            labels.paymentTerms,
            (fieldId) => (
              <Textarea
                id={fieldId}
                rows={2}
                value={draft.paymentTerms ?? ""}
                onChange={(event) =>
                  update({ paymentTerms: event.target.value })
                }
              />
            ),
            "sm:col-span-2 2xl:col-span-3"
          )}
          {field("skonto", labels.cashDiscountPercent, (fieldId) => (
            <NumberInput
              id={fieldId}
              min={0}
              max={100}
              step={0.5}
              unit="%"
              locale={locale}
              value={draft.cashDiscount?.percent ?? null}
              onValueChange={(percent) =>
                update({
                  cashDiscount: percent
                    ? { days: 7, ...draft.cashDiscount, percent }
                    : undefined,
                })
              }
            />
          ))}
          {field("skonto-days", labels.cashDiscountDays, (fieldId) => (
            <NumberInput
              id={fieldId}
              min={0}
              max={90}
              locale={locale}
              disabled={!draft.cashDiscount}
              value={draft.cashDiscount?.days ?? null}
              onValueChange={(days) => {
                if (draft.cashDiscount)
                  update({
                    cashDiscount: { ...draft.cashDiscount, days: days ?? 0 },
                  })
              }}
            />
          ))}
          {amounts.cashDiscount && (
            <p className="self-end pb-1.5 text-xs text-muted-foreground tabular-nums">
              −{money(amounts.cashDiscount.amount)} →{" "}
              {money(amounts.cashDiscount.pay)}
            </p>
          )}
        </div>
      )}
      {isDunning && draft.dunning && (
        <div className="grid gap-3 sm:grid-cols-3">
          {field("fee", labels.dunningFee, (fieldId) => (
            <NumberInput
              id={fieldId}
              min={0}
              step={0.01}
              locale={locale}
              format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              value={draft.dunning!.fee / 100}
              onValueChange={(v) =>
                update({
                  dunning: {
                    ...draft.dunning!,
                    fee: Math.round((v ?? 0) * 100),
                  },
                })
              }
            />
          ))}
          {field("interest", labels.interestRate, (fieldId) => (
            <NumberInput
              id={fieldId}
              min={0}
              max={30}
              step={0.01}
              locale={locale}
              value={draft.dunning!.interestRate}
              onValueChange={(v) =>
                update({ dunning: { ...draft.dunning!, interestRate: v ?? 0 } })
              }
            />
          ))}
          {date(labels.payBy, draft.dunning.payBy, (v) =>
            update({
              dueDate: v ?? undefined,
              dunning: { ...draft.dunning!, payBy: v ?? undefined },
            })
          )}
        </div>
      )}
      {(billing || isDunning) && (
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={draft.giroCode !== false}
            onCheckedChange={(checked) => update({ giroCode: checked })}
          />
          {labels.giroCode}
        </label>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {senderText("bankName", labels.bankName)}
        {senderText("accountHolder", labels.accountHolder)}
        {senderText("iban", labels.iban)}
        {senderText("bic", labels.bic)}
      </div>
      {draft.type === "final-invoice" &&
        (draft.downPayments?.length ?? 0) > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {labels.downPayments}
            </span>
            <ul className="divide-y rounded-lg border text-sm">
              {draft.downPayments!.map((d) => (
                <li
                  key={d.number}
                  className="flex justify-between px-3 py-1.5 tabular-nums"
                >
                  <span>
                    {d.number} · {d.date}
                  </span>
                  <span>−{money(d.gross)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      {billing && (
        <Payments
          draft={draft}
          labels={labels}
          locale={locale}
          money={money}
          paid={state.paid}
          open={state.open}
          progress={state.progress}
          onChange={(payments) => update({ payments })}
        />
      )}
      {draft.type === "invoice" && (
        <div className="flex flex-col gap-3 rounded-lg border p-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <Switch
              checked={!!draft.recurring?.active}
              onCheckedChange={(checked) =>
                updateRecurring(checked ? { active: true } : undefined)
              }
            />
            {labels.recurring}
          </label>
          {draft.recurring?.active && (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              {field("interval", labels.recurringInterval, (fieldId) => (
                <NativeSelect
                  id={fieldId}
                  className="w-full"
                  value={draft.recurring!.interval}
                  onChange={(event) =>
                    updateRecurring({
                      interval: event.target
                        .value as RecurringSettings["interval"],
                    })
                  }
                >
                  {(
                    Object.keys(
                      labels.intervals
                    ) as RecurringSettings["interval"][]
                  ).map((interval) => (
                    <NativeSelectOption key={interval} value={interval}>
                      {labels.intervals[interval]}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              ))}
              {field("every", labels.every, (fieldId) => (
                <NumberInput
                  id={fieldId}
                  min={1}
                  max={24}
                  value={draft.recurring!.every ?? 1}
                  onValueChange={(every) =>
                    updateRecurring({ every: every ?? 1 })
                  }
                />
              ))}
              {date(labels.nextDate, draft.recurring.nextDate, (v) => {
                if (v) updateRecurring({ nextDate: v })
              })}
              {date(labels.endDate, draft.recurring.endDate, (v) =>
                updateRecurring({ endDate: v ?? undefined })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )

  const einvoiceSection = isInvoice ? (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <Switch
          checked={draft.eInvoice !== false}
          onCheckedChange={(checked) => update({ eInvoice: checked })}
        />
        {labels.eInvoiceEmbed}
      </label>
      <p className="text-xs text-muted-foreground">{labels.eInvoiceHint}</p>
      <ul
        className="grid gap-1 text-sm sm:grid-cols-2"
        aria-label={labels.sections.einvoice}
      >
        {checks.map((check) => (
          <li key={check.id} className="flex items-center gap-2">
            {check.ok ? (
              <CheckCircle2Icon
                className="size-4 shrink-0 text-success"
                aria-hidden
              />
            ) : (
              <AlertCircleIcon
                className={cn(
                  "size-4 shrink-0",
                  check.xrechnungOnly
                    ? "text-muted-foreground"
                    : "text-destructive"
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(!check.ok && !check.xrechnungOnly && "font-medium")}
            >
              <span className="sr-only">{check.ok ? "✓ " : "✗ "}</span>
              {labels.checks[check.id]}
            </span>
            {check.xrechnungOnly && (
              <span className="rounded border px-1 text-[10px] text-muted-foreground">
                {labels.xrechnungOnly}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">{labels.eInvoiceHint}</p>
  )

  const letterheadSection = (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {labels.logo}
        </span>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-32 items-center justify-center overflow-hidden rounded-md border bg-white p-1">
            {draft.sender.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={draft.sender.logo}
                alt={labels.logo}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <ImageIcon className="size-5 text-neutral-400" aria-hidden />
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            render={<label />}
            nativeButton={false}
          >
            {labels.uploadLogo}
            <input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              className="sr-only"
              onChange={pickLogo}
            />
          </Button>
          {draft.sender.logo && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={labels.removeLogo}
              onClick={() => updateSender({ logo: undefined })}
            >
              <XIcon />
            </Button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {field("accent", labels.accent, (fieldId) => (
          <input
            id={fieldId}
            type="color"
            value={draft.accent ?? "#1d5fbf"}
            onChange={(event) => update({ accent: event.target.value })}
            className="h-8 w-14 cursor-pointer rounded-md border bg-transparent p-0.5"
          />
        ))}
        <Segmented
          id={`${id}-layout`}
          label={labels.layout}
          value={draft.template ?? "classic"}
          options={labels.layouts}
          onChange={(template) => update({ template })}
        />
        <Segmented
          id={`${id}-following`}
          label={labels.followingPages}
          value={draft.followingPages ?? "compact"}
          options={labels.followingPagesOptions}
          onChange={(followingPages) => update({ followingPages })}
        />
      </div>
      {senderText("company", labels.company)}
      {senderText("owner", labels.owner)}
      {senderText("street", labels.street)}
      <div className="grid grid-cols-[7rem_1fr] gap-3">
        {senderText("postalCode", labels.postalCode)}
        {senderText("city", labels.city)}
      </div>
      {senderText("country", labels.country)}
      {senderText("managingDirector", labels.managingDirector)}
      {senderText("phone", labels.phone)}
      {senderText("email", labels.email)}
      {senderText("website", labels.website)}
      {senderText("taxId", labels.taxId)}
      {senderText("vatId", labels.vatId)}
      {senderText("register", labels.register)}
    </div>
  )

  const editor = (
    <div className="flex min-w-0 flex-col">
      <div className="flex min-w-0 flex-col gap-2">
        <Collapsible
          title={labels.sections.customer}
          summary={draft.recipient.name}
        >
          {customerSection}
        </Collapsible>
        <Collapsible
          title={labels.sections.document}
          summary={[draft.date, draft.related?.number]
            .filter(Boolean)
            .join(" · ")}
        >
          {documentSection}
        </Collapsible>
        {!isDunning && (
          <Collapsible title={labels.sections.positions} defaultOpen>
            <LineItemsEditor
              value={draft.lines}
              onValueChange={(lines) => update({ lines })}
              locale={locale}
              currency={currency}
              units={units}
              vatRates={vatRates}
              onSearchArticles={onSearchArticles}
              labels={lineItemsLabels}
            />
          </Collapsible>
        )}
        <Collapsible title={labels.sections.texts}>
          <div className="grid gap-3">
            <TemplateText
              id={`${id}-intro`}
              label={labels.intro}
              templateLabel={labels.applyTemplate}
              templates={intros}
              value={draft.intro ?? ""}
              onTemplate={(t) => insertTemplate("intro", t)}
              onChange={(intro) => update({ intro })}
            />
            <TemplateText
              id={`${id}-closing`}
              label={labels.closing}
              templateLabel={labels.applyTemplate}
              templates={closings}
              value={draft.closing ?? ""}
              onTemplate={(t) => insertTemplate("closing", t)}
              onChange={(closing) => update({ closing })}
            />
          </div>
        </Collapsible>
        <Collapsible
          title={labels.sections.payment}
          summary={
            draft.dueDate ? `${labels.dueDate} ${draft.dueDate}` : undefined
          }
          defaultOpen={isDunning}
        >
          {paymentSection}
        </Collapsible>
        <Collapsible
          title={labels.sections.einvoice}
          summary={
            isInvoice
              ? missing.length
                ? labels.checksMissing.replace(
                    "{count}",
                    String(missing.length)
                  )
                : labels.checksOk
              : undefined
          }
          warn={isInvoice && missing.length > 0}
        >
          {einvoiceSection}
        </Collapsible>
        <Collapsible
          title={labels.sections.letterhead}
          summary={draft.sender.company}
        >
          {letterheadSection}
        </Collapsible>
      </div>
      <div
        role="group"
        aria-label={`${labels.net}, ${labels.vat}, ${labels.gross}`}
        className="sticky bottom-0 z-10 mt-3 flex flex-wrap items-center justify-end gap-x-6 gap-y-1 rounded-lg border bg-background/95 px-4 py-2.5 text-sm shadow-sm backdrop-blur"
      >
        {isDunning ? (
          <Total label={labels.gross} value={money(amounts.due)} strong />
        ) : (
          <>
            <Total label={labels.net} value={money(amounts.totals.net)} />
            <Total label={labels.vat} value={money(amounts.totals.vat)} />
            <Total
              label={labels.gross}
              value={money(amounts.totals.gross)}
              strong
            />
            {billing && state.paid > 0 && (
              <Total label={labels.open} value={money(state.open)} />
            )}
          </>
        )}
      </div>
    </div>
  )

  const viewer = (
    <div className="flex min-w-0 flex-col gap-2 xl:sticky xl:top-2">
      <span
        role="status"
        className="inline-flex min-h-5 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {pdf.rendering && (
          <>
            <Spinner className="size-3" /> {labels.rendering}
          </>
        )}
        {!pdf.rendering && pdf.failed && (
          <span className="text-destructive">{labels.renderFailed}</span>
        )}
      </span>
      {pdf.url ? (
        <PdfViewer
          src={pdf.url}
          title={title}
          downloadHref={false}
          workerSrc={workerSrc}
          labels={viewerLabels}
          initialZoom={zoom}
          onZoomChange={(z) => writeStored(`${storageKey}.zoom`, String(z))}
          viewportClassName="h-[min(82svh,64rem)] min-h-[420px]"
        />
      ) : (
        <div className="flex h-[min(82svh,64rem)] min-h-[420px] items-center justify-center rounded-lg border bg-muted/40 text-sm text-muted-foreground">
          <Spinner className="mr-2" /> {labels.rendering}
        </div>
      )}
    </div>
  )

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2">
        <NativeSelect
          size="sm"
          value={draft.type}
          aria-label={labels.documentType}
          onChange={(event) => changeType(event.target.value as DocumentType)}
        >
          {DOCUMENT_TYPES.map((type) => (
            <NativeSelectOption key={type} value={type}>
              {labels.types[type]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Input
          aria-label={labels.number}
          value={draft.number}
          onChange={(event) => update({ number: event.target.value })}
          className="h-7 w-36 font-medium tabular-nums"
        />
        <StatusBadge tone={STATUS_TONES[status]}>
          <span className="sr-only">{labels.status}: </span>
          {labels.statuses[status]}
        </StatusBadge>
        <Segmented
          id={`${id}-language`}
          label={labels.language}
          hideLabel
          value={draft.language ?? "de"}
          options={{ de: "DE", en: "EN" }}
          titles={labels.languages}
          onChange={(language) =>
            update({ language, locale: language === "en" ? "en-US" : "de-DE" })
          }
        />
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {kinds.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm" disabled={!!busy} />
                }
              >
                {busy && kinds.includes(busy as DeriveKind) ? (
                  <Spinner />
                ) : (
                  <GitBranchIcon />
                )}
                {labels.followUp}
                <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{labels.followUp}</DropdownMenuLabel>
                  {kinds.map((kind) => (
                    <DropdownMenuItem
                      key={kind}
                      onClick={() => void derive(kind)}
                    >
                      {labels.derive[kind]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={!pdf.url}
            render={<a href={pdf.url} download={`${fileBase}.pdf`} />}
            nativeButton={false}
          >
            <DownloadIcon /> {labels.download}
          </Button>
          {isInvoice && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={labels.downloadXml}
                  />
                }
              >
                <FileCode2Icon /> XML
                <ChevronDownIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{labels.downloadXml}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      download(
                        `${fileBase}-xrechnung.xml`,
                        toXRechnungXml(draft),
                        "application/xml"
                      )
                    }
                  >
                    {labels.xrechnungUbl}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      download(
                        `${fileBase}-xrechnung-cii.xml`,
                        toXRechnungXml(draft, { syntax: "cii" }),
                        "application/xml"
                      )
                    }
                  >
                    {labels.xrechnungCii}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      download(
                        `${fileBase}-factur-x.xml`,
                        toZugferdXml(draft),
                        "application/xml"
                      )
                    }
                  >
                    {labels.zugferdXml}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onSave && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!!busy}
              onClick={save}
            >
              {busy === "save" ? <Spinner /> : <SaveIcon />}
              {busy === "save" ? labels.saving : labels.save}
            </Button>
          )}
          {onSend && (
            <Button type="button" size="sm" disabled={!!busy} onClick={send}>
              {busy === "send" ? <Spinner /> : <SendIcon />}
              {busy === "send" ? labels.sending : labels.send}
            </Button>
          )}
        </div>
      </div>

      <UnderlineTabs value={view} onValueChange={setView} className="xl:hidden">
        {/* The panels stay plain elements: on wide screens both are shown side by side. */}
        <UnderlineTabsList aria-label={labels.views}>
          {(["edit", "preview"] as const).map((tab) => (
            <UnderlineTabsTrigger
              key={tab}
              value={tab}
              id={`${id}-tab-${tab}`}
              aria-controls={`${id}-panel-${tab}`}
            >
              {tab === "edit" ? labels.edit : labels.preview}
            </UnderlineTabsTrigger>
          ))}
        </UnderlineTabsList>
      </UnderlineTabs>

      <div
        ref={grid}
        className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,var(--split))_auto_minmax(0,1fr)] xl:items-start xl:gap-0"
        style={{ "--split": `${split}%` } as React.CSSProperties}
      >
        <div
          id={`${id}-panel-edit`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-edit`}
          className={cn(
            "min-w-0 xl:pr-3",
            view !== "edit" && "hidden xl:block"
          )}
        >
          {editor}
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={labels.resize}
          aria-valuemin={30}
          aria-valuemax={70}
          aria-valuenow={split}
          tabIndex={0}
          onPointerDown={(event) =>
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          onPointerMove={(event) => {
            if (event.buttons !== 1 || !grid.current) return
            const box = grid.current.getBoundingClientRect()
            storeSplit(((event.clientX - box.left) / box.width) * 100)
          }}
          onKeyDown={(event) => {
            const step =
              event.key === "ArrowLeft"
                ? -2
                : event.key === "ArrowRight"
                  ? 2
                  : 0
            if (!step) return
            event.preventDefault()
            storeSplit(split + step)
          }}
          className="group hidden w-3 cursor-col-resize justify-center self-stretch outline-none xl:flex"
        >
          <span className="w-px bg-border transition-colors group-hover:w-0.5 group-hover:bg-primary group-focus-visible:w-0.5 group-focus-visible:bg-ring" />
        </div>
        <div
          id={`${id}-panel-preview`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-preview`}
          className={cn(
            "min-w-0 xl:pl-3",
            view !== "preview" && "hidden xl:block"
          )}
        >
          {viewer}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Parts
 * ---------------------------------------------------------------------------------------------- */

/** A section that folds; the summary shows while it is closed. */
function Collapsible({
  title,
  summary,
  warn,
  defaultOpen,
  children,
}: {
  title: string
  summary?: string
  warn?: boolean
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  return (
    <details
      open={defaultOpen}
      className="group min-w-0 rounded-lg border bg-card"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-semibold outline-none select-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <ChevronDownIcon
          className="size-4 -rotate-90 text-muted-foreground transition-transform group-open:rotate-0"
          aria-hidden
        />
        {title}
        {summary && (
          <span
            className={cn(
              "ml-auto truncate text-xs font-normal text-muted-foreground group-open:hidden",
              warn && "text-destructive"
            )}
          >
            {summary}
          </span>
        )}
      </summary>
      <div className="min-w-0 border-t p-3">{children}</div>
    </details>
  )
}

function Total({
  label,
  value,
  strong,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("tabular-nums", strong && "text-base font-semibold")}>
        {value}
      </span>
    </span>
  )
}

function Segmented<T extends string>({
  id,
  label,
  hideLabel,
  value,
  options,
  titles,
  onChange,
}: {
  id: string
  label: string
  hideLabel?: boolean
  value: T
  options: Record<T, string>
  titles?: Record<T, string>
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span
        id={id}
        className={cn(
          "text-xs font-medium text-muted-foreground",
          hideLabel && "sr-only"
        )}
      >
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="inline-flex w-fit rounded-lg border p-0.5"
      >
        {(Object.keys(options) as T[]).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            title={titles?.[option]}
            onClick={() => onChange(option)}
            className="rounded-md px-2.5 py-0.5 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:font-medium aria-checked:text-foreground"
          >
            {options[option]}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The inline “new customer” form of the customer select. */
function NewCustomer({
  name: initialName,
  labels,
  onCancel,
  onCreate,
}: {
  name: string
  labels: QuoteBuilderLabels
  onCancel: () => void
  onCreate: (customer: Omit<Customer, "id" | "number">) => Promise<void>
}) {
  const id = React.useId()
  const [name, setName] = React.useState(initialName)
  const [street, setStreet] = React.useState("")
  const [postalCode, setPostalCode] = React.useState("")
  const [city, setCity] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const input = (
    key: string,
    label: string,
    value: string,
    set: (v: string) => void
  ) => (
    <div className="flex flex-col gap-1">
      <Label htmlFor={`${id}-${key}`} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Input
        id={`${id}-${key}`}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  )
  return (
    <div
      role="group"
      aria-label={labels.newCustomer}
      className="grid gap-3 rounded-lg border border-dashed p-3 sm:col-span-2 sm:grid-cols-[1fr_1fr_7rem_1fr]"
    >
      {input("name", labels.recipientName, name, setName)}
      {input("street", labels.street, street, setStreet)}
      {input("zip", labels.postalCode, postalCode, setPostalCode)}
      {input("city", labels.city, city, setCity)}
      <div className="flex gap-2 sm:col-span-4">
        <Button
          type="button"
          size="sm"
          disabled={!name.trim() || pending}
          onClick={async () => {
            setPending(true)
            try {
              await onCreate({
                name,
                street: street || undefined,
                postalCode: postalCode || undefined,
                city: city || undefined,
                countryCode: "DE",
                address: [
                  street,
                  [postalCode, city].filter(Boolean).join(" "),
                ].filter(Boolean),
              })
            } finally {
              setPending(false)
            }
          }}
        >
          {pending ? <Spinner /> : <PlusIcon />} {labels.createCustomer}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          {labels.cancel}
        </Button>
      </div>
    </div>
  )
}

/** Payments received: a progress bar, the list, and a row to record one. */
function Payments({
  draft,
  labels,
  locale,
  money,
  paid,
  open,
  progress,
  onChange,
}: {
  draft: BusinessDocument
  labels: QuoteBuilderLabels
  locale: string
  money: (cents: number) => string
  paid: number
  open: number
  progress: number
  onChange: (payments: BusinessDocument["payments"]) => void
}) {
  const id = React.useId()
  const payments = draft.payments ?? []
  const [date, setDate] = React.useState<string | null>(
    draft.dueDate ?? draft.date
  )
  const [amount, setAmount] = React.useState<number | null>(null)
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">
          {labels.payments}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {labels.paid} {money(paid)} · {labels.open} {money(open)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={labels.paid}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full bg-success"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      {payments.length > 0 && (
        <ul className="divide-y rounded-lg border text-sm">
          {payments.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-2 px-3 py-1"
            >
              <span className="tabular-nums">{p.date}</span>
              <span className="ml-auto tabular-nums">{money(p.amount)}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`${labels.removePayment} ${p.date}`}
                onClick={() => onChange(payments.filter((q) => q.id !== p.id))}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-40 flex-col gap-1">
          <span className="text-xs text-muted-foreground" aria-hidden>
            {labels.paymentDate}
          </span>
          <DatePicker
            label={labels.paymentDate}
            locale={locale}
            value={date}
            onValueChange={setDate}
          />
        </div>
        <div className="flex w-36 flex-col gap-1">
          <Label
            htmlFor={`${id}-amount`}
            className="text-xs text-muted-foreground"
          >
            {labels.paymentAmount}
          </Label>
          <NumberInput
            id={`${id}-amount`}
            min={0}
            step={0.01}
            locale={locale}
            placeholder={(open / 100).toFixed(2)}
            value={amount}
            onValueChange={setAmount}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!date || open <= 0}
          onClick={() => {
            if (!date) return
            const cents = amount === null ? open : Math.round(amount * 100)
            onChange([...payments, { id: lineId(), date, amount: cents }])
            setAmount(null)
          }}
        >
          <PlusIcon /> {labels.addPayment}
        </Button>
      </div>
    </div>
  )
}

/** A free text with a template select above it. */
function TemplateText({
  id,
  label,
  templateLabel,
  templates,
  value,
  onTemplate,
  onChange,
}: {
  id: string
  label: string
  templateLabel: string
  templates: TextTemplate[]
  value: string
  onTemplate: (id: string) => void
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs text-muted-foreground">
          {label}
        </Label>
        {templates.length > 0 && (
          <NativeSelect
            size="sm"
            value=""
            aria-label={`${label}: ${templateLabel}`}
            onChange={(event) => onTemplate(event.target.value)}
          >
            <NativeSelectOption value="" disabled>
              {templateLabel}
            </NativeSelectOption>
            {templates.map((t) => (
              <NativeSelectOption key={t.id} value={t.id}>
                {t.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </div>
      <Textarea
        id={id}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

/** Reads an image file as a PNG data URL (JPEG and PNG pass through), at most `max` px wide. */
async function toPngDataUrl(file: File, max: number): Promise<string | null> {
  const url = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
  const image = new Image()
  image.src = url
  try {
    await image.decode()
  } catch {
    return null
  }
  const width = image.naturalWidth || max
  const height = image.naturalHeight || max / 2
  if (
    (file.type === "image/png" || file.type === "image/jpeg") &&
    width <= max
  ) {
    return url
  }
  const scale = Math.min(1, max / width)
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/png")
}
