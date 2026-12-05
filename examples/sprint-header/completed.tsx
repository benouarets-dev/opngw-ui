import { SprintHeader } from "@/components/opngw/sprint-header"
import { Button } from "@/components/ui/button"

/** A finished sprint with German labels: every point done, no days left, a review link. */
export default function SprintHeaderCompleted() {
  return (
    <SprintHeader
      name="OPS Sprint 7"
      dates="18. Nov. – 29. Nov."
      remaining="Abgeschlossen"
      goal="Backups laufen nachts zuverlässig und melden Fehler sofort."
      progress={{ todo: 0, inProgress: 0, done: 21 }}
      unit="Punkte"
      actions={<Button variant="outline">Sprint-Review öffnen</Button>}
      labels={{
        goal: "Sprintziel",
        progress: "Sprintfortschritt",
        todo: "Zu erledigen",
        inProgress: "In Arbeit",
        done: "Erledigt",
      }}
      className="w-full"
    />
  )
}
