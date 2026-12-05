"use client"

import { ShortcutsDialog } from "@/components/opngw/shortcuts-dialog"
import { Kbd } from "@/components/ui/kbd"

/** The same dialog with German labels via `labels`; press ? to open it. */
export default function ShortcutsDialogGerman() {
  return (
    <div className="text-sm text-muted-foreground">
      Drücken Sie <Kbd>?</Kbd>, um die Tastenkürzel zu sehen.
      <ShortcutsDialog
        labels={{
          title: "Tastenkürzel",
          hint: "Drücken Sie überall ?, um diese Liste zu sehen.",
          search: "Seiten und Mandanten durchsuchen",
          listSearch: "Die aktuelle Liste durchsuchen",
          theme: "Hell und dunkel umschalten",
          help: "Tastenkürzel anzeigen",
          close: "Dialog oder Menü schließen",
        }}
      />
    </div>
  )
}
