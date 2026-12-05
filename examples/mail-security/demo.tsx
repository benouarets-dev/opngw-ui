"use client"

import * as React from "react"

import {
  ActiveSessions,
  AppPasswords,
  EncryptionKeys,
} from "@/components/opngw/mail-security"
import { gwAppPasswords, gwKeys, gwSessions } from "@/examples/groupware"

/** App passwords (the secret shows once), active sessions and S/MIME / OpenPGP keys. */
export default function MailSecurityDemo() {
  const [passwords, setPasswords] = React.useState(gwAppPasswords)
  const [sessions, setSessions] = React.useState(gwSessions)
  const [keys, setKeys] = React.useState(gwKeys)
  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <AppPasswords
        passwords={passwords}
        locale="en-GB"
        onCreate={(name) => {
          setPasswords((all) => [
            ...all,
            { id: name, name, created: "2026-12-05T10:30:00Z" },
          ])
          return "demo-k3x9-p2mq-77tz"
        }}
        onRevoke={(id) => setPasswords((all) => all.filter((p) => p.id !== id))}
      />
      <ActiveSessions
        sessions={sessions}
        locale="en-GB"
        onRevoke={(id) => setSessions((all) => all.filter((s) => s.id !== id))}
      />
      <EncryptionKeys
        keys={keys}
        locale="en-GB"
        onUpload={() => {}}
        onRemove={(id) => setKeys((all) => all.filter((k) => k.id !== id))}
      />
    </div>
  )
}
