"use client"

import * as React from "react"

import { createMailDraft, MailComposer } from "@/components/opngw/mail-composer"
import {
  mailIdentities,
  mailSignatures,
  searchMailContacts,
} from "@/examples/mail"

/**
 * A composer: type "gr" in To for contact suggestions, drop files to attach (10 MB budget),
 * pick a signature, send with ⌘/Ctrl+Enter or schedule from the arrow. Drafts save after a
 * pause.
 */
export default function MailComposerDemo() {
  const [log, setLog] = React.useState("")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <MailComposer
        defaultValue={createMailDraft({ id: "demo", signatureId: "work" })}
        onSearchContacts={searchMailContacts}
        signatures={mailSignatures}
        identities={mailIdentities.map((i) => ({
          name: i.name,
          email: i.email,
        }))}
        maxAttachmentSize={10_000_000}
        onSaveDraft={(d) =>
          setLog(`Draft saved: “${d.subject || "(no subject)"}”`)
        }
        onSend={(d) => setLog(`Sent to ${d.to.map((a) => a.email).join(", ")}`)}
        onSchedule={(d, at) =>
          setLog(`Scheduled for ${new Date(at).toLocaleString("en-GB")}`)
        }
        onDiscard={() => setLog("Discarded")}
        locale="en-GB"
        className="h-[30rem] overflow-hidden rounded-xl border"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {log}
      </p>
    </div>
  )
}
