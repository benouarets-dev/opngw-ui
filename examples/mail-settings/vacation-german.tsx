"use client"

import * as React from "react"

import {
  type MailVacationSettings,
  MailVacationResponder,
} from "@/components/opngw/mail-settings"

/** The vacation responder alone, switched off, with German labels via `labels`. */
export default function MailSettingsVacationGerman() {
  const [value, setValue] = React.useState<MailVacationSettings>({
    enabled: false,
    start: "2026-12-23",
    subject: "Abwesenheitsnotiz",
    message:
      "Danke für Ihre Nachricht. Ich bin bis zum 4. Januar nicht im Büro.\n\nViele Grüße\nJonas Weber",
    contactsOnly: false,
    interval: 7,
  })
  return (
    <MailVacationResponder
      value={value}
      onChange={setValue}
      today="2026-12-05"
      labels={{
        title: "Abwesenheitsnotiz",
        description:
          "Beantwortet eingehende E-Mails automatisch, während Sie nicht da sind.",
        enabled: "Abwesenheitsnotiz an",
        start: "Erster Tag",
        end: "Letzter Tag (optional)",
        subject: "Betreff",
        message: "Nachricht",
        contactsOnly: "Nur an Personen aus meinen Kontakten senden",
        interval: "Jedem Absender höchstens alle {days} Tage antworten",
        active: "An",
        scheduled: "Geplant",
        off: "Aus",
      }}
      className="w-full max-w-2xl"
    />
  )
}
