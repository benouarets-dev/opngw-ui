import { OnThisPage } from "@/components/opngw/on-this-page"

/**
 * A long German article: many headings, two levels and titles that wrap in the narrow column,
 * without a footer.
 */
export default function OnThisPageLong() {
  return (
    <OnThisPage
      labels={{ title: "Auf dieser Seite" }}
      className="w-56"
      headings={[
        { id: "voraussetzungen", title: "Voraussetzungen", depth: 2 },
        { id: "dockerfile", title: "Ein Dockerfile schreiben", depth: 2 },
        { id: "mehrstufig", title: "Mehrstufige Builds", depth: 3 },
        {
          id: "cache",
          title: "Den Build-Cache zwischen Läufen nutzen",
          depth: 3,
        },
        { id: "registry", title: "In die Registry pushen", depth: 2 },
        {
          id: "anmelden",
          title: "Anmelden mit dem Credential-Helper",
          depth: 3,
        },
        { id: "bereitstellen", title: "Bereitstellen", depth: 2 },
        { id: "gesundheit", title: "Gesundheitsprüfungen", depth: 3 },
        { id: "rollback", title: "Zurückrollen", depth: 3 },
        { id: "fehler", title: "Häufige Fehler und ihre Ursachen", depth: 2 },
      ]}
    />
  )
}
