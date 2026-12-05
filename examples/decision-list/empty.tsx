"use client"

import * as React from "react"

import {
  DecisionList,
  type NewDecisionInput,
} from "@/components/opngw/decision-list"

import { NOW, securityClock } from "../security"

/**
 * No active decisions yet: the empty table with the "new decision" button; a created ban
 * appears with its countdown.
 */
export default function DecisionListEmpty() {
  const [created, setCreated] = React.useState<
    (NewDecisionInput & { at: number })[]
  >([])
  return (
    <DecisionList
      className="w-full"
      decisions={created.map((d, i) => ({
        id: `new-${i}`,
        type: d.type,
        scope: d.scope,
        value: d.value,
        origin: "manual",
        scenario: d.reason || "manual",
        createdAt: d.at,
        expiresAt: d.at + d.duration,
      }))}
      now={securityClock}
      initialNow={NOW}
      onCreate={(input) =>
        setCreated((list) => [{ ...input, at: securityClock() }, ...list])
      }
      onDelete={(ids) =>
        setCreated((list) => list.filter((_, i) => !ids.includes(`new-${i}`)))
      }
    />
  )
}
