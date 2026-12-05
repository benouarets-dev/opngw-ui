"use client"

import { EnvEditor } from "@/components/opngw/env-editor"

/** An empty editor with German texts; "Variable hinzufügen" focuses the new key field. */
export default function EnvEditorEmptyGerman() {
  return (
    <EnvEditor
      className="w-full max-w-2xl"
      labels={{
        key: "Schlüssel",
        value: "Wert",
        secret: "Geheim",
        reveal: "Wert anzeigen",
        hide: "Wert verbergen",
        remove: "Entfernen",
        add: "Variable hinzufügen",
        paste: ".env einfügen",
        pasteHint:
          "KEY=wert pro Zeile; # Kommentare und Anführungszeichen sind erlaubt.",
        import: "Variablen hinzufügen",
        cancel: "Abbrechen",
        duplicate: "Doppelter Schlüssel",
        invalid:
          "Nur Buchstaben, Ziffern und _; nicht mit einer Ziffer beginnen",
        empty: "Noch keine Variablen.",
      }}
    />
  )
}
