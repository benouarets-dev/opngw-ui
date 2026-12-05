"use client"

import * as React from "react"

import { FreeBusy } from "@/components/opngw/free-busy"
import { lookupFreeBusy } from "@/examples/groupware"

/** Three people's busy times on one day and the slots where all are free; click to move the meeting. */
export default function FreeBusyDemo() {
  const [start, setStart] = React.useState(() => new Date(2026, 11, 7, 11, 0))
  return (
    <FreeBusy
      attendees={[
        { name: "Ada Byron", email: "ada@opngw.com" },
        { name: "Grace Hopper", email: "grace@opngw.com" },
        { name: "Marie Curie", email: "marie@acme-labs.io" },
      ]}
      start={start}
      duration={60}
      onPick={setStart}
      onLookup={lookupFreeBusy}
      locale="en-GB"
      className="w-full rounded-xl border p-4"
    />
  )
}
