"use client"

import * as React from "react"

import { MailForwarding, MailQuota } from "@/components/opngw/mail-account"

/**
 * German labels via `labels`, a mailbox close to its quota and forwarding switched off; the
 * quota formats bytes in the `de-DE` locale.
 */
export default function MailAccountGerman() {
  const [forwarding, setForwarding] = React.useState({
    enabled: false,
    to: [] as string[],
    keepCopy: true,
  })
  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <MailQuota
        used={9.6e9}
        limit={10e9}
        parts={{ mail: 8.9e9, files: 0.6e9, calendars: 0.1e9 }}
        locale="de-DE"
        labels={{
          title: "Speicherplatz",
          of: "{used} von {limit}",
          parts: {
            mail: "E-Mail",
            files: "Dateien",
            calendars: "Kalender und Kontakte",
            total: "Gesamt",
          },
        }}
      />
      <MailForwarding
        value={forwarding}
        onChange={setForwarding}
        labels={{
          title: "Weiterleitung",
          description:
            "Jede eingehende Nachricht zusätzlich an andere Adressen senden (mit SRS, damit SPF weiter besteht).",
          enabled: "Eingehende E-Mails weiterleiten",
          add: "Hinzufügen",
          placeholder: "name@beispiel.de",
          remove: "Weiterleitung an {email} beenden",
          keepCopy: "Kopie im Posteingang behalten",
          invalid: "Gib eine gültige Adresse ein.",
        }}
      />
    </div>
  )
}
