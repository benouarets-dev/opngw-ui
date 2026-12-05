import { DangerZone } from "@/components/opngw/danger-zone"
import { Button } from "@/components/ui/button"

/**
 * German labels with a section description and three rows of long texts, as on an
 * organization's settings page; the actions wrap under the text on narrow screens.
 */
export default function DangerZoneGerman() {
  return (
    <div className="w-full max-w-2xl">
      <DangerZone
        title="Gefahrenbereich"
        description="Diese Aktionen lassen sich nicht rückgängig machen."
        rows={[
          {
            title: "Organisation archivieren",
            description:
              "Alle Anwendungen werden angehalten, Domains und Zertifikate bleiben 30 Tage lang reserviert.",
            action: <Button variant="outline">Archivieren</Button>,
          },
          {
            title: "Eigentümerschaft übertragen",
            description:
              "Ein anderes Mitglied mit der Rolle Administrator wird Eigentümer der Organisation.",
            action: <Button variant="outline">Übertragen</Button>,
          },
          {
            title: "Organisation löschen",
            description:
              "Löscht Nordlicht Studio mit 14 Anwendungen, allen Deployments, Protokollen und Backups.",
            action: <Button variant="destructive">Endgültig löschen</Button>,
          },
        ]}
      />
    </div>
  )
}
