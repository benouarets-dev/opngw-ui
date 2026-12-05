"use client"

import * as React from "react"

import { MailboxNav } from "@/components/opngw/mailbox-nav"
import {
  mailAccounts,
  mailFolders,
  mailLabels,
  mailSummaries,
} from "@/examples/mail"

/**
 * The mail sidebar with two accounts, unread counts, a nested folder tree and coloured labels.
 * Drag a row of the message list example onto an entry to see the drop target.
 */
export default function MailboxNavDemo() {
  const [current, setCurrent] = React.useState("inbox")
  const [account, setAccount] = React.useState("work")
  const [dropped, setDropped] = React.useState("")
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <MailboxNav
        accounts={mailAccounts}
        accountId={account}
        onAccountChange={setAccount}
        onCompose={() => setDropped("Compose clicked")}
        current={current}
        onSelect={setCurrent}
        counts={{
          inbox: mailSummaries.filter((t) => t.unread).length,
          drafts: 1,
          scheduled: 1,
          snoozed: 1,
        }}
        folders={mailFolders}
        mailLabels={mailLabels.map((l, i) => ({
          ...l,
          unread: i % 2 ? 2 : undefined,
        }))}
        onNewFolder={() => setDropped("New folder clicked")}
        onNewLabel={() => setDropped("New label clicked")}
        onDropThreads={(target, ids) =>
          setDropped(`${ids.length} dropped on ${target.kind} ${target.id}`)
        }
        className="h-[34rem] rounded-xl border p-3"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {dropped}
      </p>
    </div>
  )
}
