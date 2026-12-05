"use client"

import { SearchCommand } from "@/components/opngw/search-command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** No button: press ⌘K (Ctrl+K) to open the search. */
export default function SearchCommandDemo() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      Press
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      to search.
      <SearchCommand
        onNavigate={() => {}}
        items={[
          { title: "Overview", href: "/t/acme/", section: "Production" },
          {
            title: "Applications",
            href: "/t/acme/applications",
            section: "Production",
          },
          {
            title: "Storage › Databases",
            href: "/t/acme/databases",
            section: "Production",
          },
          {
            title: "Observability › Traffic log",
            href: "/t/acme/traffic",
            section: "Production",
          },
          {
            title: "Staging (Acme)",
            href: "/t/acme-staging",
            section: "Tenants",
          },
        ]}
      />
    </div>
  )
}
