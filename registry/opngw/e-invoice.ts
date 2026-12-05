// E-invoices from a business document: ZUGFeRD 2.x / Factur-X (UN/CEFACT CII, profile EN 16931,
// “COMFORT”) and XRechnung 3.0 (UBL or CII). Pure string building, usable on the server.

import {
  type BusinessDocument,
  computeTotals,
  decimal,
  type DocumentType,
  documentAmounts,
  structuredAddress,
} from "@/components/opngw/business-document"

/** UN/ECE Recommendation 20 codes of the editor's units (anything else: C62 “one”). */
export const UNIT_CODES: Record<string, string> = {
  pcs: "H87",
  h: "HUR",
  day: "DAY",
  week: "WEE",
  month: "MON",
  year: "ANN",
  flat: "LS",
  km: "KMT",
  m: "MTR",
  "m²": "MTK",
  "m³": "MTQ",
  kg: "KGM",
  t: "TNE",
  l: "LTR",
}

/** UNTDID 1001 document type codes. */
export const TYPE_CODES: Partial<Record<DocumentType, string>> = {
  invoice: "380",
  "final-invoice": "380",
  "down-payment": "386",
  "credit-note": "381",
  cancellation: "384",
}

const SMALL_BUSINESS_REASON = "Kleinunternehmerregelung §19 UStG"

/** XML text with &, <, >, " escaped. */
function x(value: string | number | undefined): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

const compact = (date: string) => date.replaceAll("-", "")

/** A quantity or price with up to four decimals, no exponent. */
function num(value: number, places = 4): string {
  return Number(value.toFixed(places)).toString()
}

interface Line {
  id: string
  name: string
  description: string
  articleNumber?: string
  quantity: number
  unitCode: string
  /** Net price per unit before the line discount, decimal string. */
  grossPrice: string
  discountPerUnit?: string
  netPrice: string
  /** Cents. */
  net: number
  rate: number
  category: string
}

/** The normalised figures both syntaxes print. */
function invoiceData(doc: BusinessDocument) {
  const small = doc.lines.smallBusiness
  const totals = computeTotals(doc.lines.items, doc.lines)
  const amounts = documentAmounts(doc)
  const category = (rate: number) => (small ? "E" : rate > 0 ? "S" : "Z")
  let index = 0
  const lines: Line[] = []
  for (const item of doc.lines.items) {
    if (item.kind !== "item") continue
    index++
    const rate = small ? 0 : item.vatRate
    const gross = doc.lines.priceMode === "gross" && !small
    const unit = gross ? item.unitPrice / (1 + rate / 100) : item.unitPrice
    const off = (unit * (item.discount || 0)) / 100
    const [name, ...rest] = item.description.split(/\r?\n/)
    lines.push({
      id: String(index),
      name: name?.trim() || "-",
      description: rest.join("\n").trim(),
      articleNumber: item.articleNumber,
      quantity: item.quantity,
      unitCode: UNIT_CODES[item.unit] ?? "C62",
      grossPrice: num(unit / 100),
      discountPerUnit: item.discount ? num(off / 100) : undefined,
      netPrice: num((unit - off) / 100),
      net: totals.lineNets[item.id] ?? 0,
      rate,
      category: category(rate),
    })
  }
  const groups = totals.groups.map((g) => ({
    ...g,
    category: category(g.rate),
  }))
  const buyer = structuredAddress(doc.recipient)
  const terms = [
    doc.paymentTerms
      ?.replaceAll("{dueDate}", doc.dueDate ?? "")
      .replaceAll("{days}", String(doc.paymentTermDays ?? "")),
    doc.cashDiscount
      ? `#SKONTO#TAGE=${doc.cashDiscount.days}#PROZENT=${doc.cashDiscount.percent.toFixed(2)}#BASISBETRAG=${decimal(amounts.due)}#`
      : undefined,
  ]
    .filter(Boolean)
    .join("\n")
  return {
    small,
    totals,
    amounts,
    lines,
    groups,
    buyer,
    terms,
    currency: doc.currency ?? "EUR",
    typeCode: TYPE_CODES[doc.type] ?? "380",
  }
}

export interface EInvoiceOptions {
  /** CII guideline (BT-24); default EN 16931 (ZUGFeRD “COMFORT”). */
  guideline?: string
}

const EN16931 = "urn:cen.eu:en16931:2017"
const XRECHNUNG =
  "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0"
const PEPPOL = "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0"

/**
 * The ZUGFeRD 2.x / Factur-X XML (UN/CEFACT Cross Industry Invoice, profile EN 16931) of an
 * invoice, down-payment, final, credit note or cancellation: seller and buyer with addresses and
 * tax numbers, references (buyer reference / Leitweg-ID, order, the quote or cancelled invoice),
 * delivery date or period, positions, the document discount per VAT rate, VAT per category (S, Z,
 * or E with the §19 UStG exemption reason), payment means (SEPA transfer to the IBAN), terms with
 * the due date and a cash discount (`#SKONTO#` convention), and the monetary summation.
 */
export function toZugferdXml(
  doc: BusinessDocument,
  options: EInvoiceOptions = {}
): string {
  const d = invoiceData(doc)
  const s = doc.sender
  const cur = d.currency
  const tax = (category: string, rate: number, extra = "") =>
    `<ram:TypeCode>VAT</ram:TypeCode>${extra}<ram:CategoryCode>${category}</ram:CategoryCode><ram:RateApplicablePercent>${num(rate, 2)}</ram:RateApplicablePercent>`
  const date102 = (date: string, prefix = "udt") =>
    `<${prefix}:DateTimeString format="102">${compact(date)}</${prefix}:DateTimeString>`
  const address = (a: {
    postalCode?: string
    street?: string
    city?: string
    countryCode?: string
  }) =>
    `<ram:PostalTradeAddress>${a.postalCode ? `<ram:PostcodeCode>${x(a.postalCode)}</ram:PostcodeCode>` : ""}${a.street ? `<ram:LineOne>${x(a.street)}</ram:LineOne>` : ""}${a.city ? `<ram:CityName>${x(a.city)}</ram:CityName>` : ""}<ram:CountryID>${x(a.countryCode ?? "DE")}</ram:CountryID></ram:PostalTradeAddress>`

  const lineItems = d.lines
    .map(
      (l) => `
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument><ram:LineID>${l.id}</ram:LineID></ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct>${l.articleNumber ? `<ram:SellerAssignedID>${x(l.articleNumber)}</ram:SellerAssignedID>` : ""}<ram:Name>${x(l.name)}</ram:Name>${l.description ? `<ram:Description>${x(l.description)}</ram:Description>` : ""}</ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement>
        <ram:GrossPriceProductTradePrice><ram:ChargeAmount>${l.grossPrice}</ram:ChargeAmount>${l.discountPerUnit ? `<ram:AppliedTradeAllowanceCharge><ram:ChargeIndicator><udt:Indicator>false</udt:Indicator></ram:ChargeIndicator><ram:ActualAmount>${l.discountPerUnit}</ram:ActualAmount></ram:AppliedTradeAllowanceCharge>` : ""}</ram:GrossPriceProductTradePrice>
        <ram:NetPriceProductTradePrice><ram:ChargeAmount>${l.netPrice}</ram:ChargeAmount></ram:NetPriceProductTradePrice>
      </ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="${l.unitCode}">${num(l.quantity)}</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax>${tax(l.category, l.rate)}</ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>${decimal(l.net)}</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>`
    )
    .join("")

  const taxes = d.groups
    .map(
      (g) =>
        `
      <ram:ApplicableTradeTax><ram:CalculatedAmount>${decimal(g.vat)}</ram:CalculatedAmount><ram:TypeCode>VAT</ram:TypeCode>${g.category === "E" ? `<ram:ExemptionReason>${SMALL_BUSINESS_REASON}</ram:ExemptionReason>` : ""}<ram:BasisAmount>${decimal(g.net)}</ram:BasisAmount><ram:CategoryCode>${g.category}</ram:CategoryCode>${g.category === "E" ? "<ram:ExemptionReasonCode>VATEX-EU-132</ram:ExemptionReasonCode>" : ""}<ram:RateApplicablePercent>${num(g.rate, 2)}</ram:RateApplicablePercent></ram:ApplicableTradeTax>`
    )
    .join("")

  const allowances = d.groups
    .filter((g) => g.discount !== 0)
    .map(
      (g) => `
      <ram:SpecifiedTradeAllowanceCharge><ram:ChargeIndicator><udt:Indicator>false</udt:Indicator></ram:ChargeIndicator><ram:CalculationPercent>${num(doc.lines.discount, 2)}</ram:CalculationPercent><ram:BasisAmount>${decimal(g.base)}</ram:BasisAmount><ram:ActualAmount>${decimal(g.discount)}</ram:ActualAmount><ram:Reason>Rabatt</ram:Reason><ram:CategoryTradeTax>${tax(g.category, g.rate)}</ram:CategoryTradeTax></ram:SpecifiedTradeAllowanceCharge>`
    )
    .join("")

  const period =
    doc.serviceFrom && doc.serviceTo && doc.serviceTo !== doc.serviceFrom
      ? `
      <ram:BillingSpecifiedPeriod><ram:StartDateTime>${date102(doc.serviceFrom)}</ram:StartDateTime><ram:EndDateTime>${date102(doc.serviceTo)}</ram:EndDateTime></ram:BillingSpecifiedPeriod>`
      : ""

  const notes = [
    doc.subject,
    d.small ? "Umsatzsteuer nicht erhoben gemäß §19 UStG." : undefined,
  ]
    .filter(Boolean)
    .map(
      (n) =>
        `<ram:IncludedNote><ram:Content>${x(n)}</ram:Content></ram:IncludedNote>`
    )
    .join("")

  const related = doc.related
  const invoiceRef =
    related && related.type !== "quote" && related.type !== "order-confirmation"
      ? `
      <ram:InvoiceReferencedDocument><ram:IssuerAssignedID>${x(related.number)}</ram:IssuerAssignedID>${related.date ? `<ram:FormattedIssueDateTime>${date102(related.date, "qdt")}</ram:FormattedIssueDateTime>` : ""}</ram:InvoiceReferencedDocument>`
      : ""
  const quoteRef =
    related &&
    (related.type === "quote" || related.type === "order-confirmation")
      ? related.number
      : undefined

  return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:BusinessProcessSpecifiedDocumentContextParameter><ram:ID>${PEPPOL}</ram:ID></ram:BusinessProcessSpecifiedDocumentContextParameter>
    <ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>${x(options.guideline ?? EN16931)}</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>${x(doc.number)}</ram:ID>
    <ram:TypeCode>${d.typeCode}</ram:TypeCode>
    <ram:IssueDateTime>${date102(doc.date)}</ram:IssueDateTime>${notes}
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>${lineItems}
    <ram:ApplicableHeaderTradeAgreement>
      ${doc.buyerReference || doc.reference ? `<ram:BuyerReference>${x(doc.buyerReference || doc.reference)}</ram:BuyerReference>` : ""}
      <ram:SellerTradeParty>
        <ram:Name>${x(s.company)}</ram:Name>
        <ram:DefinedTradeContact><ram:PersonName>${x(doc.contactPerson || s.owner || s.managingDirector || s.company)}</ram:PersonName>${s.phone ? `<ram:TelephoneUniversalCommunication><ram:CompleteNumber>${x(s.phone)}</ram:CompleteNumber></ram:TelephoneUniversalCommunication>` : ""}${s.email ? `<ram:EmailURIUniversalCommunication><ram:URIID>${x(s.email)}</ram:URIID></ram:EmailURIUniversalCommunication>` : ""}</ram:DefinedTradeContact>
        ${address({ postalCode: s.postalCode, street: s.street, city: s.city, countryCode: s.countryCode })}
        ${s.email ? `<ram:URIUniversalCommunication><ram:URIID schemeID="EM">${x(s.email)}</ram:URIID></ram:URIUniversalCommunication>` : ""}
        ${s.taxId ? `<ram:SpecifiedTaxRegistration><ram:ID schemeID="FC">${x(s.taxId)}</ram:ID></ram:SpecifiedTaxRegistration>` : ""}${s.vatId ? `<ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${x(s.vatId)}</ram:ID></ram:SpecifiedTaxRegistration>` : ""}
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        ${doc.recipient.number ? `<ram:ID>${x(doc.recipient.number)}</ram:ID>` : ""}
        <ram:Name>${x(doc.recipient.name)}</ram:Name>
        ${doc.recipient.contactPerson ? `<ram:DefinedTradeContact><ram:PersonName>${x(doc.recipient.contactPerson)}</ram:PersonName></ram:DefinedTradeContact>` : ""}
        ${address(d.buyer)}
        ${doc.recipient.email ? `<ram:URIUniversalCommunication><ram:URIID schemeID="EM">${x(doc.recipient.email)}</ram:URIID></ram:URIUniversalCommunication>` : ""}
        ${doc.recipient.vatId ? `<ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${x(doc.recipient.vatId)}</ram:ID></ram:SpecifiedTaxRegistration>` : ""}
      </ram:BuyerTradeParty>
      ${doc.reference ? `<ram:BuyerOrderReferencedDocument><ram:IssuerAssignedID>${x(doc.reference)}</ram:IssuerAssignedID></ram:BuyerOrderReferencedDocument>` : ""}
      ${quoteRef ? `<ram:ContractReferencedDocument><ram:IssuerAssignedID>${x(quoteRef)}</ram:IssuerAssignedID></ram:ContractReferencedDocument>` : ""}
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery>${doc.serviceFrom && !period ? `<ram:ActualDeliverySupplyChainEvent><ram:OccurrenceDateTime>${date102(doc.serviceFrom)}</ram:OccurrenceDateTime></ram:ActualDeliverySupplyChainEvent>` : ""}</ram:ApplicableHeaderTradeDelivery>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:PaymentReference>${x(doc.number)}</ram:PaymentReference>
      <ram:InvoiceCurrencyCode>${cur}</ram:InvoiceCurrencyCode>
      ${s.iban && doc.type !== "credit-note" && doc.type !== "cancellation" ? `<ram:SpecifiedTradeSettlementPaymentMeans><ram:TypeCode>58</ram:TypeCode><ram:PayeePartyCreditorFinancialAccount><ram:IBANID>${x(s.iban.replace(/\s/g, ""))}</ram:IBANID><ram:AccountName>${x(s.accountHolder ?? s.company)}</ram:AccountName></ram:PayeePartyCreditorFinancialAccount>${s.bic ? `<ram:PayeeSpecifiedCreditorFinancialInstitution><ram:BICID>${x(s.bic)}</ram:BICID></ram:PayeeSpecifiedCreditorFinancialInstitution>` : ""}</ram:SpecifiedTradeSettlementPaymentMeans>` : ""}${taxes}${period}${allowances}
      ${d.terms || doc.dueDate ? `<ram:SpecifiedTradePaymentTerms>${d.terms ? `<ram:Description>${x(d.terms)}</ram:Description>` : ""}${doc.dueDate ? `<ram:DueDateDateTime>${date102(doc.dueDate)}</ram:DueDateDateTime>` : ""}</ram:SpecifiedTradePaymentTerms>` : ""}
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>${decimal(d.totals.itemsNet)}</ram:LineTotalAmount>
        <ram:ChargeTotalAmount>0.00</ram:ChargeTotalAmount>
        <ram:AllowanceTotalAmount>${decimal(d.totals.discount)}</ram:AllowanceTotalAmount>
        <ram:TaxBasisTotalAmount>${decimal(d.totals.net)}</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="${cur}">${decimal(d.totals.vat)}</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>${decimal(d.totals.gross)}</ram:GrandTotalAmount>
        <ram:TotalPrepaidAmount>${decimal(d.amounts.prepaid)}</ram:TotalPrepaidAmount>
        <ram:DuePayableAmount>${decimal(d.amounts.due)}</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>${invoiceRef}
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
`.replace(/\n\s*\n/g, "\n")
}

/**
 * The XRechnung 3.0 XML of the document. `syntax: "ubl"` (default) writes an OASIS UBL 2.1
 * Invoice (or CreditNote for credit notes); `"cii"` the same CII as `toZugferdXml` with the
 * XRechnung guideline. XRechnung requires the buyer reference (Leitweg-ID for public bodies) and
 * the seller's phone and email — see `validateEInvoice`.
 */
export function toXRechnungXml(
  doc: BusinessDocument,
  { syntax = "ubl" }: { syntax?: "ubl" | "cii" } = {}
): string {
  if (syntax === "cii") return toZugferdXml(doc, { guideline: XRECHNUNG })
  const d = invoiceData(doc)
  const s = doc.sender
  const cur = d.currency
  const credit = d.typeCode === "381"
  const root = credit ? "CreditNote" : "Invoice"
  const lineTag = credit ? "CreditNoteLine" : "InvoiceLine"
  const qtyTag = credit ? "CreditedQuantity" : "InvoicedQuantity"
  const amount = (cents: number) => `currencyID="${cur}">${decimal(cents)}`
  const category = (id: string, rate: number) =>
    `<cbc:ID>${id}</cbc:ID><cbc:Percent>${num(rate, 2)}</cbc:Percent>${id === "E" ? `<cbc:TaxExemptionReasonCode>VATEX-EU-132</cbc:TaxExemptionReasonCode><cbc:TaxExemptionReason>${SMALL_BUSINESS_REASON}</cbc:TaxExemptionReason>` : ""}<cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>`
  const address = (a: {
    street?: string
    city?: string
    postalCode?: string
    countryCode?: string
  }) =>
    `<cac:PostalAddress>${a.street ? `<cbc:StreetName>${x(a.street)}</cbc:StreetName>` : ""}${a.city ? `<cbc:CityName>${x(a.city)}</cbc:CityName>` : ""}${a.postalCode ? `<cbc:PostalZone>${x(a.postalCode)}</cbc:PostalZone>` : ""}<cac:Country><cbc:IdentificationCode>${x(a.countryCode ?? "DE")}</cbc:IdentificationCode></cac:Country></cac:PostalAddress>`
  const period =
    doc.serviceFrom && doc.serviceTo && doc.serviceTo !== doc.serviceFrom
      ? `<cac:InvoicePeriod><cbc:StartDate>${doc.serviceFrom}</cbc:StartDate><cbc:EndDate>${doc.serviceTo}</cbc:EndDate></cac:InvoicePeriod>`
      : ""
  const related = doc.related
  const billingRef =
    related && related.type !== "quote" && related.type !== "order-confirmation"
      ? `<cac:BillingReference><cac:InvoiceDocumentReference><cbc:ID>${x(related.number)}</cbc:ID>${related.date ? `<cbc:IssueDate>${related.date}</cbc:IssueDate>` : ""}</cac:InvoiceDocumentReference></cac:BillingReference>`
      : ""
  const contract =
    related &&
    (related.type === "quote" || related.type === "order-confirmation")
      ? `<cac:ContractDocumentReference><cbc:ID>${x(related.number)}</cbc:ID></cac:ContractDocumentReference>`
      : ""
  const lines = d.lines
    .map(
      (l) =>
        `<cac:${lineTag}><cbc:ID>${l.id}</cbc:ID><cbc:${qtyTag} unitCode="${l.unitCode}">${num(l.quantity)}</cbc:${qtyTag}><cbc:LineExtensionAmount ${amount(l.net)}</cbc:LineExtensionAmount><cac:Item>${l.description ? `<cbc:Description>${x(l.description)}</cbc:Description>` : ""}<cbc:Name>${x(l.name)}</cbc:Name>${l.articleNumber ? `<cac:SellersItemIdentification><cbc:ID>${x(l.articleNumber)}</cbc:ID></cac:SellersItemIdentification>` : ""}<cac:ClassifiedTaxCategory>${category(l.category, l.rate).replace(/<cbc:TaxExemption[^]*?<\/cbc:TaxExemptionReason>/, "")}</cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID="${cur}">${l.netPrice}</cbc:PriceAmount></cac:Price></cac:${lineTag}>`
    )
    .join("\n  ")
  const allowances = d.groups
    .filter((g) => g.discount !== 0)
    .map(
      (g) =>
        `<cac:AllowanceCharge><cbc:ChargeIndicator>false</cbc:ChargeIndicator><cbc:AllowanceChargeReason>Rabatt</cbc:AllowanceChargeReason><cbc:MultiplierFactorNumeric>${num(doc.lines.discount, 2)}</cbc:MultiplierFactorNumeric><cbc:Amount ${amount(g.discount)}</cbc:Amount><cbc:BaseAmount ${amount(g.base)}</cbc:BaseAmount><cac:TaxCategory>${category(g.category, g.rate).replace(/<cbc:TaxExemption[^]*?<\/cbc:TaxExemptionReason>/, "")}</cac:TaxCategory></cac:AllowanceCharge>`
    )
    .join("\n  ")
  const subtotals = d.groups
    .map(
      (g) =>
        `<cac:TaxSubtotal><cbc:TaxableAmount ${amount(g.net)}</cbc:TaxableAmount><cbc:TaxAmount ${amount(g.vat)}</cbc:TaxAmount><cac:TaxCategory>${category(g.category, g.rate)}</cac:TaxCategory></cac:TaxSubtotal>`
    )
    .join("")
  const notes = [
    doc.subject,
    d.small ? "Umsatzsteuer nicht erhoben gemäß §19 UStG." : undefined,
  ]
    .filter(Boolean)
    .map((n) => `<cbc:Note>${x(n)}</cbc:Note>`)
    .join("")

  return `<?xml version="1.0" encoding="UTF-8"?>
<ubl:${root} xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:${root}-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>${XRECHNUNG}</cbc:CustomizationID>
  <cbc:ProfileID>${PEPPOL}</cbc:ProfileID>
  <cbc:ID>${x(doc.number)}</cbc:ID>
  <cbc:IssueDate>${doc.date}</cbc:IssueDate>
  ${!credit && doc.dueDate ? `<cbc:DueDate>${doc.dueDate}</cbc:DueDate>` : ""}
  <cbc:${root}TypeCode>${d.typeCode}</cbc:${root}TypeCode>
  ${notes}
  <cbc:DocumentCurrencyCode>${cur}</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>${x(doc.buyerReference || doc.reference || doc.recipient.number || "n/a")}</cbc:BuyerReference>
  ${period}
  ${doc.reference ? `<cac:OrderReference><cbc:ID>${x(doc.reference)}</cbc:ID></cac:OrderReference>` : ""}
  ${billingRef}
  ${contract}
  <cac:AccountingSupplierParty><cac:Party>
    ${s.email ? `<cbc:EndpointID schemeID="EM">${x(s.email)}</cbc:EndpointID>` : ""}
    <cac:PartyName><cbc:Name>${x(s.company)}</cbc:Name></cac:PartyName>
    ${address({ street: s.street, city: s.city, postalCode: s.postalCode, countryCode: s.countryCode })}
    ${s.vatId ? `<cac:PartyTaxScheme><cbc:CompanyID>${x(s.vatId)}</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>` : ""}
    ${s.taxId ? `<cac:PartyTaxScheme><cbc:CompanyID>${x(s.taxId)}</cbc:CompanyID><cac:TaxScheme><cbc:ID>FC</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>` : ""}
    <cac:PartyLegalEntity><cbc:RegistrationName>${x(s.company)}</cbc:RegistrationName></cac:PartyLegalEntity>
    <cac:Contact><cbc:Name>${x(doc.contactPerson || s.owner || s.managingDirector || s.company)}</cbc:Name>${s.phone ? `<cbc:Telephone>${x(s.phone)}</cbc:Telephone>` : ""}${s.email ? `<cbc:ElectronicMail>${x(s.email)}</cbc:ElectronicMail>` : ""}</cac:Contact>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    ${doc.recipient.email ? `<cbc:EndpointID schemeID="EM">${x(doc.recipient.email)}</cbc:EndpointID>` : ""}
    ${doc.recipient.number ? `<cac:PartyIdentification><cbc:ID>${x(doc.recipient.number)}</cbc:ID></cac:PartyIdentification>` : ""}
    ${address(d.buyer)}
    ${doc.recipient.vatId ? `<cac:PartyTaxScheme><cbc:CompanyID>${x(doc.recipient.vatId)}</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>` : ""}
    <cac:PartyLegalEntity><cbc:RegistrationName>${x(doc.recipient.name)}</cbc:RegistrationName></cac:PartyLegalEntity>
    ${doc.recipient.contactPerson ? `<cac:Contact><cbc:Name>${x(doc.recipient.contactPerson)}</cbc:Name></cac:Contact>` : ""}
  </cac:Party></cac:AccountingCustomerParty>
  ${doc.serviceFrom && !period ? `<cac:Delivery><cbc:ActualDeliveryDate>${doc.serviceFrom}</cbc:ActualDeliveryDate></cac:Delivery>` : ""}
  ${s.iban && !credit ? `<cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cbc:PaymentID>${x(doc.number)}</cbc:PaymentID><cac:PayeeFinancialAccount><cbc:ID>${x(s.iban.replace(/\s/g, ""))}</cbc:ID><cbc:Name>${x(s.accountHolder ?? s.company)}</cbc:Name>${s.bic ? `<cac:FinancialInstitutionBranch><cbc:ID>${x(s.bic)}</cbc:ID></cac:FinancialInstitutionBranch>` : ""}</cac:PayeeFinancialAccount></cac:PaymentMeans>` : ""}
  ${d.terms ? `<cac:PaymentTerms><cbc:Note>${x(d.terms)}</cbc:Note></cac:PaymentTerms>` : ""}
  ${allowances}
  <cac:TaxTotal><cbc:TaxAmount ${amount(d.totals.vat)}</cbc:TaxAmount>${subtotals}</cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount ${amount(d.totals.itemsNet)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount ${amount(d.totals.net)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount ${amount(d.totals.gross)}</cbc:TaxInclusiveAmount>
    <cbc:AllowanceTotalAmount ${amount(d.totals.discount)}</cbc:AllowanceTotalAmount>
    <cbc:PrepaidAmount ${amount(d.amounts.prepaid)}</cbc:PrepaidAmount>
    <cbc:PayableAmount ${amount(d.amounts.due)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  ${lines}
</ubl:${root}>
`.replace(/\n\s*\n/g, "\n")
}
