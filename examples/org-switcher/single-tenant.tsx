"use client"

import { OrgSwitcher } from "@/components/opngw/org-switcher"

/**
 * One organization with one tenant, labelled in German: the menu shows the hint under the
 * list, and the footer offers a second tenant.
 */
export default function OrgSwitcherSingleTenant() {
  return (
    <div className="p-6">
      <OrgSwitcher
        plain
        current="larkspur-main"
        onNavigate={() => {}}
        organizations={[
          {
            id: "larkspur",
            name: "Larkspur Bakery",
            tenants: [{ id: "larkspur-main", name: "Hauptmandant", href: "#" }],
          },
        ]}
        switchLabel="Mandant wechseln"
        findPlaceholder="Mandant suchen…"
        empty="Kein Mandant gefunden."
        singleHint="Mandanten, die Sie anlegen oder denen Sie beitreten, erscheinen hier."
        footer={{
          label: "Neuer Mandant",
          hint: "Ein eigener Bereich für Anwendungen, Daten und Einstellungen",
          href: "#",
        }}
      />
    </div>
  )
}
