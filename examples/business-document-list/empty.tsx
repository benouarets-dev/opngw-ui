import { BusinessDocumentList } from "@/components/opngw/business-document-list"

/**
 * A new company before its first invoice: every tab counts zero, the table shows its empty state
 * and the sums stay at 0,00 €.
 */
export default function BusinessDocumentListEmpty() {
  return (
    <BusinessDocumentList
      documents={[]}
      today="2026-12-20"
      defaultTab="all"
      className="w-full"
    />
  )
}
