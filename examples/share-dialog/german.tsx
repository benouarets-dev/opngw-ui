"use client"

import type { FormState } from "@/components/opngw/action-form"
import { ShareDialog } from "@/components/opngw/share-dialog"

async function create(): Promise<FormState> {
  await new Promise((r) => setTimeout(r, 400))
  return {
    ok: true,
    secret: "https://dateien.larkspur.example/s/9fQm…beispiel",
  }
}

/**
 * German labels, no active links yet and no `revoke` action, so the list of links is left
 * out; the first expiry is the default.
 */
export default function ShareDialogGerman() {
  return (
    <ShareDialog
      create={create}
      expiries={[
        { value: "86400", label: "1 Tag" },
        { value: "604800", label: "7 Tage" },
        { value: "2592000", label: "30 Tage" },
      ]}
      labels={{
        trigger: "Teilen",
        title: "Link teilen",
        description:
          "Wer den Link hat, kann die aktuelle Version herunterladen, bis er abläuft.",
        expiry: "Läuft ab nach",
        create: "Link erstellen",
        linkTitle: "Link zum Teilen",
        linkDescription: "Jetzt kopieren: Er wird nur einmal angezeigt.",
        active: "Aktive Links",
        revoke: "Widerrufen",
        revoked: "Link widerrufen",
        copy: "Kopieren",
      }}
    />
  )
}
