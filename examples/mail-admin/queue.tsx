"use client"

import * as React from "react"

import { MailQueue } from "@/components/opngw/mail-admin"
import { gwQueue } from "@/examples/groupware"

/**
 * The outbound queue on its own: retry deferred messages or cancel one; once every message
 * is cancelled the empty state shows.
 */
export default function MailAdminQueue() {
  const [messages, setMessages] = React.useState(gwQueue)
  return (
    <MailQueue
      messages={messages}
      onRetry={(ids) =>
        setMessages((all) =>
          all.map((m) =>
            ids.includes(m.id) ? { ...m, status: "sending" as const } : m
          )
        )
      }
      onCancel={(id) => setMessages((all) => all.filter((m) => m.id !== id))}
      locale="en-GB"
      className="w-full max-w-3xl"
    />
  )
}
