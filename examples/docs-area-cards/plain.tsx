import { BookOpenIcon, CodeIcon, TerminalIcon } from "lucide-react"

import { DocsAreaCards } from "@/components/opngw/docs-area-cards"
import { MockLink } from "@/blocks/mock"

/**
 * Three areas with icons and descriptions only, no quick links, and a long German description
 * that wraps.
 */
export default function DocsAreaCardsPlain() {
  return (
    <DocsAreaCards
      linkAs={MockLink}
      className="w-full max-w-4xl"
      areas={[
        {
          title: "Anleitungen",
          href: "/anleitungen",
          icon: <BookOpenIcon />,
          description:
            "Schritt für Schritt von der ersten Anwendung bis zur eigenen Domain mit Zertifikat, Protokollen und Warnungen.",
        },
        {
          title: "Kommandozeile",
          href: "/cli",
          icon: <TerminalIcon />,
          description: "Jeder Befehl mit seinen Optionen.",
        },
        {
          title: "API-Referenz",
          href: "/api",
          icon: <CodeIcon />,
          description: "Endpunkte, Felder und Fehlercodes.",
        },
      ]}
    />
  )
}
