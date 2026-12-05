import { CrmPropertiesPanel } from "@/components/opngw/crm-properties-panel"
import {
  COMPANY_RELATIONS,
  DEAL_PROPERTIES,
  dealValues,
  FEATURED,
  USERS,
} from "@/examples/crm"

/** Read-only (no `onChange`), ungrouped and not collapsible: a deal's properties for viewers. */
export default function CrmPropertiesPanelReadOnly() {
  return (
    <CrmPropertiesPanel
      className="w-full max-w-lg"
      properties={DEAL_PROPERTIES}
      values={dealValues(FEATURED.deal)}
      users={USERS}
      relations={COMPANY_RELATIONS}
      collapsible={false}
    />
  )
}
