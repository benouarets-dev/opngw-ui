import { LiveIndicator } from "@/components/opngw/live-indicator"
import { SiteHeader } from "@/components/opngw/site-header"
import { Button } from "@/components/ui/button"

/**
 * A help desk's header in German with a long brand and five links: at narrow widths the
 * navigation scrolls sideways while the brand and the actions stay in place.
 */
export default function SiteHeaderGerman() {
  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <SiteHeader
        brand="Stadtwerke Nordheim Hilfe"
        brandHref="#"
        navLabel="Hauptnavigation"
        nav={[
          { href: "#", label: "Übersicht" },
          { href: "#artikel", label: "Artikel", current: true },
          { href: "#anfragen", label: "Meine Anfragen" },
          { href: "#status", label: "Systemstatus" },
          { href: "#kontakt", label: "Kontakt" },
        ]}
        actions={
          <>
            <LiveIndicator
              state="connected"
              labels={{ connected: "Live" }}
              className="hidden sm:inline-flex"
            />
            <Button size="sm">Anmelden</Button>
          </>
        }
        className="static"
      />
    </div>
  )
}
