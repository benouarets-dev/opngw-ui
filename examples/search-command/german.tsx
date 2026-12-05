"use client"

import { SearchCommand } from "@/components/opngw/search-command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** German placeholder, empty text and pages; type something that matches nothing to see it. */
export default function SearchCommandGerman() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      Mit
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      suchen.
      <SearchCommand
        onNavigate={() => {}}
        placeholder="Seiten und Mandanten durchsuchen…"
        empty="Nichts gefunden."
        items={[
          { title: "Übersicht", href: "/t/larkspur/", section: "Produktion" },
          {
            title: "Anwendungen",
            href: "/t/larkspur/applications",
            section: "Produktion",
          },
          {
            title: "Speicher › Datenbanken",
            href: "/t/larkspur/databases",
            section: "Produktion",
          },
          {
            title: "Abrechnung › Rechnungen",
            href: "/t/larkspur/billing/invoices",
            section: "Produktion",
          },
          {
            title: "Test (Larkspur)",
            href: "/t/larkspur-test",
            section: "Mandanten",
          },
        ]}
      />
    </div>
  )
}
