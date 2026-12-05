"use client"

import * as React from "react"

import {
  CrmPropertiesPanel,
  type PropertyDef,
} from "@/components/opngw/crm-properties-panel"
import {
  COMPANY_RELATIONS,
  CONTACT_HISTORY,
  CONTACT_PROPERTIES,
  contactValues,
  FEATURED,
  PROPERTY_GROUPS,
  USERS,
} from "@/examples/crm"

/**
 * The properties of a contact edited inline: all 13 types (text, email, phone, URL, number,
 * currency, date, select, multi-select, user, relation, checkbox, rating), groups, hidden
 * properties, per-property history (hover a row) and "Create property".
 */
export default function CrmPropertiesPanelDemo() {
  const [properties, setProperties] =
    React.useState<PropertyDef[]>(CONTACT_PROPERTIES)
  const [values, setValues] = React.useState(() =>
    contactValues(FEATURED.contact)
  )
  return (
    <CrmPropertiesPanel
      className="w-full max-w-xl"
      properties={properties}
      values={values}
      onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }))}
      groups={PROPERTY_GROUPS}
      users={USERS}
      relations={COMPANY_RELATIONS}
      history={CONTACT_HISTORY}
      onCreateProperty={(def) => setProperties((p) => [...p, def])}
    />
  )
}
