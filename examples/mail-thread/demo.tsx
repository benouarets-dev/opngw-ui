"use client"

import * as React from "react"

import { MailThread } from "@/components/opngw/mail-thread"
import { MAIL_NOW, mailLabels, mailMe, mailThreads } from "@/examples/mail"

const report = mailThreads.find((t) => t.id === "t-report")!

/**
 * A two-message conversation with a quoted reply folded away and the Q4 report as a PDF
 * attachment (opens in the PDF viewer).
 */
export default function MailThreadDemo() {
  const [last, setLast] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-2">
      <MailThread
        subject={report.subject}
        messages={report.messages}
        mailLabels={mailLabels}
        threadLabels={report.labels}
        onReply={() => setLast("Reply")}
        onReplyAll={() => setLast("Reply all")}
        onForward={() => setLast("Forward")}
        me={mailMe.email}
        locale="en-GB"
        now={MAIL_NOW}
        className="w-full rounded-xl border"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
