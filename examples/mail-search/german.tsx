"use client"

import * as React from "react"

import { MailSearch } from "@/components/opngw/mail-search"
import { mailLabels } from "@/examples/mail"

/**
 * German labels via `labels`, empty to start with: the operators stay in English (`from:`,
 * `has:attachment`) as in Gmail, only their hints and the options are translated.
 */
export default function MailSearchGerman() {
  const [last, setLast] = React.useState("")
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <MailSearch
        mailLabels={mailLabels}
        onSearch={(query) => setLast(query)}
        labels={{
          search: "E-Mails durchsuchen",
          placeholder: "E-Mails durchsuchen",
          clear: "Suche leeren",
          removeChip: "{chip} entfernen",
          advanced: "Suchoptionen anzeigen",
          suggestions: "Suchoperatoren",
          from: "Von",
          to: "An",
          subject: "Betreff",
          words: "Enthält die Wörter",
          label: "Label",
          anyLabel: "Beliebiges Label",
          after: "Nach",
          before: "Vor",
          hasAttachment: "Mit Anhang",
          unread: "Nur ungelesene",
          submit: "Suchen",
          reset: "Zurücksetzen",
          hints: {
            "from:": "Absender",
            "to:": "Empfänger",
            "subject:": "Wörter im Betreff",
            "label:": "Hat ein Label",
            "has:attachment": "Mit Anhängen",
            "is:unread": "Ungelesen",
            "is:starred": "Markiert",
            "in:": "In einem Ordner",
            "before:": "Vor einem Datum (2026/12/31)",
            "after:": "Nach einem Datum (2026/01/01)",
          },
        }}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last ? `Gesucht: ${last}` : "Enter startet die Suche."}
      </p>
    </div>
  )
}
