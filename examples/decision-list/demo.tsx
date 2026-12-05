"use client"

import * as React from "react"

import { DecisionList } from "@/components/opngw/decision-list"
import type { SecurityDecision } from "@/components/opngw/security-format"

import { DECISIONS, NOW, securityClock } from "../security"

/** ~300 active decisions with live countdowns, bulk delete and a validated "new decision" dialog. */
export default function DecisionListDemo() {
  const [decisions, setDecisions] =
    React.useState<SecurityDecision[]>(DECISIONS)
  return (
    <DecisionList
      className="w-full"
      decisions={decisions}
      pageSize={10}
      now={securityClock}
      initialNow={NOW}
      onDelete={(ids) =>
        setDecisions((d) => d.filter((x) => !ids.includes(x.id)))
      }
      onCreate={(input) => {
        const at = securityClock()
        setDecisions((d) => [
          {
            id: `new-${at}`,
            type: input.type,
            scope: input.scope,
            value: input.value,
            origin: "manual",
            scenario: input.reason || "Manual decision",
            createdAt: at,
            expiresAt: at + input.duration,
            author: "ada@acme.example",
          },
          ...d,
        ])
      }}
    />
  )
}
