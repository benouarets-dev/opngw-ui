"use client"

import * as React from "react"

import {
  MAIL_SHORTCUTS,
  MailShortcutsDialog,
} from "@/components/opngw/mail-shortcuts"
import { Button } from "@/components/ui/button"

/**
 * The dialog with German labels and only the navigation and "Go to" shortcuts, e.g. for a
 * read-only archive where acting on and writing mail is off.
 */
export default function MailShortcutsGerman() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Tastenkürzel anzeigen
      </Button>
      <MailShortcutsDialog
        open={open}
        onOpenChange={setOpen}
        shortcuts={MAIL_SHORTCUTS.filter(
          (s) => s.group === "navigate" || s.group === "go"
        )}
        labels={{
          title: "Tastenkürzel",
          description: "Einzelne Tasten wirken, solange Sie nicht tippen.",
          then: "dann",
          groups: {
            navigate: "Navigieren",
            act: "Unterhaltungen bearbeiten",
            write: "Schreiben",
            go: "Gehe zu",
          },
          actions: {
            next: "Nächste (ältere) Unterhaltung",
            previous: "Vorherige (neuere) Unterhaltung",
            open: "Unterhaltung öffnen",
            back: "Zurück zur Liste",
            select: "Unterhaltung auswählen",
            archive: "Archivieren",
            delete: "Löschen",
            spam: "Als Spam melden",
            star: "Markieren oder Markierung entfernen",
            markRead: "Als gelesen markieren",
            markUnread: "Als ungelesen markieren",
            reply: "Antworten",
            replyAll: "Allen antworten",
            forward: "Weiterleiten",
            compose: "Schreiben",
            search: "E-Mails durchsuchen",
            goInbox: "Posteingang",
            goStarred: "Markiert",
            goSent: "Gesendet",
            goDrafts: "Entwürfe",
            help: "Tastenkürzel anzeigen",
          },
        }}
      />
    </>
  )
}
