"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, Inbox } from "lucide-react"

import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"

const TICKETS = [
  { id: "T-1042", subject: "Invoice shows the wrong VAT rate", status: "open" },
  { id: "T-1043", subject: "Cannot add a second domain", status: "open" },
  { id: "T-1044", subject: "Export stops at 10,000 rows", status: "urgent" },
  {
    id: "T-1039",
    subject: "Password reset mail arrives late",
    status: "solved",
  },
] as const

/** A filter bar without panels: icons, counts per tab and a list that follows the value. */
export default function UnderlineTabsCounts() {
  const [tab, setTab] = React.useState("all")
  const shown = TICKETS.filter((t) => tab === "all" || t.status === tab)
  return (
    <UnderlineTabs
      value={tab}
      onValueChange={setTab}
      className="w-full max-w-xl"
    >
      <UnderlineTabsList aria-label="Tickets">
        <UnderlineTabsTrigger value="all" count={TICKETS.length}>
          <Inbox aria-hidden />
          All
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger
          value="open"
          count={TICKETS.filter((t) => t.status === "open").length}
        >
          Open
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger
          value="urgent"
          count={TICKETS.filter((t) => t.status === "urgent").length}
        >
          <CircleAlert aria-hidden />
          Urgent
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger
          value="solved"
          count={TICKETS.filter((t) => t.status === "solved").length}
        >
          <CircleCheck aria-hidden />
          Solved
        </UnderlineTabsTrigger>
      </UnderlineTabsList>
      <ul className="divide-y rounded-lg border text-sm">
        {shown.map((t) => (
          <li key={t.id} className="flex gap-3 px-3 py-2">
            <span className="font-mono text-muted-foreground">{t.id}</span>
            {t.subject}
          </li>
        ))}
      </ul>
    </UnderlineTabs>
  )
}
