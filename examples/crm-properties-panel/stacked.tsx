"use client"

import * as React from "react"

import { CrmPropertiesPanel } from "@/components/opngw/crm-properties-panel"
import {
  COMPANY_PROPERTIES,
  companyValues,
  FEATURED,
  PROPERTY_GROUPS,
  USERS,
} from "@/examples/crm"

/** The stacked layout for a narrow side column, with search, compact density and empty properties hidden. */
export default function CrmPropertiesPanelStacked() {
  const [values, setValues] = React.useState(() =>
    companyValues(FEATURED.company)
  )
  return (
    <div className="w-80 rounded-xl border bg-card p-3">
      <CrmPropertiesPanel
        title="About this company"
        layout="stacked"
        density="compact"
        searchable
        defaultHideEmpty
        properties={COMPANY_PROPERTIES}
        values={values}
        onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }))}
        groups={PROPERTY_GROUPS.slice(0, 2)}
        users={USERS}
        locale="de-DE"
        currency="EUR"
      />
    </div>
  )
}
