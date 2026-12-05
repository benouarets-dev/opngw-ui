"use client"

import { PencilIcon } from "lucide-react"
import * as React from "react"

import {
  createMailDraft,
  type MailDraft,
  MailComposerDock,
} from "@/components/opngw/mail-composer"
import { Button } from "@/components/ui/button"
import { mailSignatures, searchMailContacts } from "@/examples/mail"

/**
 * The compose dock: open several drafts, minimise them to their title bar or pop one out. Send
 * waits five seconds with Undo before it fires.
 */
export default function MailComposerDockDemo() {
  const [drafts, setDrafts] = React.useState<MailDraft[]>([])
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setDrafts((d) => [...d, createMailDraft()])}>
        <PencilIcon /> Compose
      </Button>
      <ul className="text-sm text-muted-foreground">
        {sent.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
      <MailComposerDock
        drafts={drafts}
        onDraftsChange={setDrafts}
        onSend={(d) =>
          setSent((s) => [...s, `Sent: ${d.subject || "(no subject)"}`])
        }
        onSchedule={(d, at) =>
          setSent((s) => [
            ...s,
            `Scheduled: ${d.subject || "(no subject)"} at ${at}`,
          ])
        }
        composer={{
          onSearchContacts: searchMailContacts,
          signatures: mailSignatures,
        }}
        locale="en-GB"
      />
    </div>
  )
}
