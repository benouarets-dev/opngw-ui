import { DocsShell } from "@/components/opngw/docs-shell"
import { OnThisPage } from "@/components/opngw/on-this-page"
import { MockLink } from "@/blocks/mock"

/**
 * A small docs site in German: no area tabs and no search, one sidebar section, the
 * "On this page" column on wide screens and a footer.
 */
export default function DocsShellMinimal() {
  return (
    <DocsShell
      brand="Larkspur Handbuch"
      current="/handbuch/lieferungen"
      sections={[
        {
          title: "Handbuch",
          links: [
            { title: "Willkommen", href: "/handbuch" },
            { title: "Lieferungen", href: "/handbuch/lieferungen" },
            { title: "Kasse", href: "/handbuch/kasse" },
          ],
        },
      ]}
      aside={
        <OnThisPage
          labels={{ title: "Auf dieser Seite" }}
          headings={[
            { id: "touren", title: "Touren planen", depth: 2 },
            { id: "zeiten", title: "Lieferzeiten", depth: 2 },
          ]}
        />
      }
      footer={
        <p className="text-xs text-muted-foreground">© 2026 Larkspur Bakery</p>
      }
      labels={{
        openMenu: "Navigation öffnen",
        menu: "Navigation",
        menuDescription: "Die Bereiche und Seiten der Dokumentation.",
        navigation: "Dokumentation",
        areas: "Bereiche",
      }}
      linkAs={MockLink}
      className="min-h-0 w-full"
    >
      <h1 className="text-3xl font-semibold tracking-tight">Lieferungen</h1>
      <p className="mt-3 text-muted-foreground">
        Wie Touren geplant und Lieferzeiten zugesagt werden.
      </p>
    </DocsShell>
  )
}
