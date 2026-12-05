import { AreaNav } from "@/components/opngw/area-nav"
import { MockLink } from "@/blocks/mock"

/** Vertical, e.g. in a mobile menu, with German areas and label; "Anleitungen" is current. */
export default function AreaNavVertical() {
  return (
    <AreaNav
      vertical
      areas={[
        { title: "Anleitungen", href: "/anleitungen" },
        { title: "Plattform", href: "/plattform" },
        { title: "Kommandozeile", href: "/cli" },
        { title: "API-Referenz", href: "/api" },
      ]}
      current="/anleitungen/erste-schritte"
      labels={{ label: "Bereiche" }}
      linkAs={MockLink}
      className="w-56"
    />
  )
}
