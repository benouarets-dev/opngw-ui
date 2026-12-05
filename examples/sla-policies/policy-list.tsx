"use client"

import * as React from "react"

import { SlaPolicyList } from "@/components/opngw/sla-policies"
import { SLA_POLICIES } from "@/examples/support"

/** The ordered policies: reorder with the arrows (first match wins), switch them on and off. */
export default function SlaPolicyListExample() {
  const [selected, setSelected] = React.useState("sla1")
  return (
    <SlaPolicyList
      defaultPolicies={SLA_POLICIES}
      selected={selected}
      onSelect={setSelected}
      className="w-full"
    />
  )
}
