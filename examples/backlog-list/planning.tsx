import { BacklogList } from "@/components/opngw/backlog-list"
import { backlogSections } from "@/examples/projects"

/**
 * Planning with German labels: an empty next sprint shows its drop hint, the active sprint
 * starts collapsed. Only data is passed, so it renders from a Server Component.
 */
export default function BacklogListPlanning() {
  const [active, , backlog] = backlogSections
  return (
    <BacklogList
      sections={[
        { ...active, collapsed: true },
        { id: "s15", name: "WEB Sprint 15", meta: "Geplant", issues: [] },
        backlog,
      ]}
      labels={{
        label: "Backlog",
        active: "Aktiv",
        issues: "{n} Vorgänge",
        empty: "Ziehen Sie Vorgänge hierher, um den Sprint zu planen.",
        add: "Vorgang anlegen",
        move: "{issue} verschieben",
        moveTo: "Verschieben nach",
        moved: "{issue} nach {section} verschoben",
        unassigned: "Nicht zugewiesen",
      }}
      className="w-full"
    />
  )
}
