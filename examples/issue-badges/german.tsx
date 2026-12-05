import {
  ISSUE_PRIORITY_LABELS,
  IssuePriorityIcon,
  IssueStatusBadge,
  IssueTypeIcon,
} from "@/components/opngw/issue-badges"

const PRIORITIES = Object.keys(
  ISSUE_PRIORITY_LABELS
) as (keyof typeof ISSUE_PRIORITY_LABELS)[]

const PRIORITY_DE = {
  lowest: "Niedrigste",
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch",
  highest: "Höchste",
}

/** German labels via `labels`: type names (hover or a screen reader), priorities and statuses. */
export default function IssueBadgesGerman() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <IssueTypeIcon type="story" labels={{ story: "Story" }} />
        <IssueTypeIcon type="task" labels={{ task: "Aufgabe" }} />
        <IssueTypeIcon type="bug" labels={{ bug: "Fehler" }} />
        <IssueTypeIcon type="subtask" labels={{ subtask: "Unteraufgabe" }} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {PRIORITIES.map((p) => (
          <IssuePriorityIcon
            key={p}
            priority={p}
            withLabel
            labels={PRIORITY_DE}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <IssueStatusBadge category="todo">Zu erledigen</IssueStatusBadge>
        <IssueStatusBadge category="in_progress">In Prüfung</IssueStatusBadge>
        <IssueStatusBadge category="done">Erledigt</IssueStatusBadge>
      </div>
    </div>
  )
}
