"use client"

import * as React from "react"

import { FreeBusy, type FreeBusyResult } from "@/components/opngw/free-busy"

/** A day where the people never overlap free: no suggestions, the busy rows say why. */
function lookup(emails: string[], from: Date): FreeBusyResult {
  const at = (h: number) => {
    const d = new Date(from)
    d.setHours(h, 0, 0, 0)
    return d.toISOString()
  }
  const blocks: [number, number, "busy" | "tentative" | "away"][][] = [
    [
      [9, 12, "busy"],
      [14, 18, "busy"],
    ],
    [
      [8, 9, "away"],
      [12, 14, "busy"],
    ],
    [
      [9, 10, "tentative"],
      [10, 11, "busy"],
      [11, 17, "away"],
    ],
  ]
  return Object.fromEntries(
    emails.map((email, i) => [
      email,
      (blocks[i % blocks.length] ?? []).map(([s, e, status]) => ({
        start: at(s),
        end: at(e),
        status,
      })),
    ])
  )
}

/**
 * Fully booked: three people whose busy times leave no common hour between 8 and 18, so the
 * assistant says no time works and the arrows move to another day.
 */
export default function FreeBusyFullyBooked() {
  const [start, setStart] = React.useState(() => new Date(2026, 11, 8, 10, 0))
  return (
    <FreeBusy
      attendees={[
        { name: "Lena Okafor", email: "lena@northwind.example" },
        { name: "Tomas Ruiz", email: "tomas@northwind.example" },
        { name: "Mira Lindqvist", email: "mira@fjordline.example" },
      ]}
      start={start}
      duration={60}
      onPick={setStart}
      onLookup={lookup}
      hours={[8, 18]}
      locale="en-GB"
      className="w-full rounded-xl border p-4"
    />
  )
}
