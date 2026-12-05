import { Checklist } from "@/components/opngw/checklist"
import { Button } from "@/components/ui/button"

/**
 * German labels with every step done: all steps closed and struck through, the meter full and a
 * button to hide the guide.
 */
export default function ChecklistComplete() {
  return (
    <div className="w-full max-w-2xl">
      <Checklist
        title="Erste Schritte"
        description="Alles erledigt – die Anleitung kann ausgeblendet werden."
        progress="Einrichtung"
        steps={[
          {
            id: "runner",
            title: "Runner verbinden",
            done: true,
            content: "Runner „fra-1“ ist verbunden.",
          },
          {
            id: "app",
            title: "Erste Anwendung bereitstellen",
            done: true,
            content: "„Wetterdienst“ läuft seit 3 Tagen.",
          },
          {
            id: "domain",
            title: "Eigene Domain hinzufügen",
            done: true,
            content: "wetter.example.org ist verifiziert.",
          },
        ]}
        footer={
          <Button variant="ghost" size="sm">
            Ausblenden
          </Button>
        }
      />
    </div>
  )
}
