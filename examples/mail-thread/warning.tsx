"use client"

import * as React from "react"

import type { MailInviteResponse } from "@/components/opngw/mail-shared"
import { MailThread } from "@/components/opngw/mail-thread"
import { MAIL_NOW, mailMe, mailThreads } from "@/examples/mail"

const spoof = mailThreads.find((t) => t.id === "t-spoof")!
const invite = mailThreads.find((t) => t.id === "t-invite")!

/** A spoofed message (SPF and DMARC failed) with its warning, and a calendar invite card. */
export default function MailThreadWarning() {
  const [response, setResponse] = React.useState<MailInviteResponse>()
  return (
    <div className="flex w-full flex-col gap-4">
      <MailThread
        subject={spoof.subject}
        messages={spoof.messages}
        me={mailMe.email}
        locale="en-GB"
        now={MAIL_NOW}
        className="w-full rounded-xl border"
      />
      <MailThread
        subject={invite.subject}
        messages={invite.messages.map((m) =>
          m.invite ? { ...m, invite: { ...m.invite, response } } : m
        )}
        onInviteResponse={(_, r) => setResponse(r)}
        me={mailMe.email}
        locale="en-GB"
        now={MAIL_NOW}
        className="w-full rounded-xl border"
      />
    </div>
  )
}
