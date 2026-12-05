"use client"

import { MailThread } from "@/components/opngw/mail-thread"
import { MAIL_NOW, mailLabels, mailMe, mailThreads } from "@/examples/mail"

const newsletter = mailThreads.find((t) => t.id === "t-newsletter")!

/**
 * An HTML newsletter in the sandboxed frame. Its script, event handlers, form, iframe and
 * `javascript:` link are removed; remote images stay blocked until "Show images".
 */
export default function MailThreadNewsletter() {
  return (
    <MailThread
      subject={newsletter.subject}
      messages={newsletter.messages}
      mailLabels={mailLabels}
      threadLabels={newsletter.labels}
      onUnsubscribe={() => {}}
      me={mailMe.email}
      locale="en-GB"
      now={MAIL_NOW}
      className="w-full rounded-xl border"
    />
  )
}
