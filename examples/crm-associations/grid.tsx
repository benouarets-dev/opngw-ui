import { CrmAssociations } from "@/components/opngw/crm-associations"
import { associationSections } from "@/examples/crm"

/** The grid variant for an "Associations" tab: a company's contacts, deals and tickets, read-only. */
export default function CrmAssociationsGrid() {
  return (
    <CrmAssociations
      className="w-full"
      variant="grid"
      collapsible={false}
      maxVisible={6}
      sections={associationSections("company")}
    />
  )
}
