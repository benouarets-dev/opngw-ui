import { DocsSidebar } from "@/components/opngw/docs-sidebar"
import { MockLink } from "@/blocks/mock"

/**
 * German sections, a folded group opened by default and a long page title that wraps; the
 * current page sits in the second section.
 */
export default function DocsSidebarGerman() {
  return (
    <DocsSidebar
      current="/anleitungen/domains"
      labels={{ label: "Dokumentation", toggle: "Seiten unter {title}" }}
      linkAs={MockLink}
      className="w-64"
      sections={[
        {
          title: "Erste Schritte",
          links: [
            { title: "Einführung", href: "/anleitungen" },
            { title: "Schnellstart", href: "/anleitungen/schnellstart" },
          ],
        },
        {
          title: "Bereitstellen",
          links: [
            { title: "Domains und Zertifikate", href: "/anleitungen/domains" },
            {
              title:
                "Umgebungsvariablen und Geheimnisse pro Umgebung verwalten",
              href: "/anleitungen/variablen",
            },
          ],
        },
        {
          title: "Betrieb",
          collapsible: true,
          defaultOpen: true,
          links: [
            { title: "Protokolle", href: "/anleitungen/protokolle" },
            {
              title: "Sicherungen",
              href: "/anleitungen/sicherungen",
              badge: "Neu",
            },
          ],
        },
      ]}
    />
  )
}
