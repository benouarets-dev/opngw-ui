"use client"

import { ConsoleShell } from "@/components/opngw/console-shell"
import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"
import { BASE, MockLink, NAV, ORGANIZATIONS, USER } from "@/blocks/mock"

/**
 * The frame with its sidebar collapsed to icons (`defaultOpen={false}`), a live page with the
 * pulsing dot, German picked in the language menu, a German page and only the theme, language
 * and sign out in the user menu.
 */
export default function ConsoleShellCollapsed() {
  return (
    <ConsoleShell
      nav={NAV}
      pathname={`${BASE}/traffic`}
      organizations={ORGANIZATIONS}
      tenant="acme-production"
      user={USER}
      languages={[
        { value: "en", label: "English", flag: "🇬🇧" },
        { value: "de", label: "Deutsch", flag: "🇩🇪" },
      ]}
      locale="de"
      onLocaleChange={() => {}}
      onSignOut={() => {}}
      docsUrl="https://opngw.com/docs"
      live
      defaultOpen={false}
      onNavigate={() => {}}
      linkAs={MockLink}
    >
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 lg:px-8 lg:py-10">
        <PageHeader
          title="Datenverkehr"
          description="Anfragen der letzten 24 Stunden, live aktualisiert."
        >
          <Button variant="outline">Exportieren</Button>
        </PageHeader>
      </main>
    </ConsoleShell>
  )
}
