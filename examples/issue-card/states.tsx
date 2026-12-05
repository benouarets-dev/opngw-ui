import { IssueCard } from "@/components/opngw/issue-card"

/**
 * The edge cases of a card: a long title that wraps, an overdue unassigned bug, a done issue
 * with its key struck through, and a card dimmed while it is dragged.
 */
export default function IssueCardStates() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <IssueCard
        issue={{
          id: "1",
          key: "OPS-311",
          title:
            "Rotate the TLS certificates of every edge gateway before the intermediate expires, and document the manual fallback for air-gapped installs",
          href: "#",
          type: "task",
          priority: "highest",
          labels: ["infra", "security", "runbook"],
          epic: { name: "Certificate automation", color: "bg-teal-500" },
          subtasks: { done: 2, total: 7 },
          estimate: 13,
          assignee: { name: "Mira Lindqvist", email: "mira@example.com" },
        }}
      />
      <IssueCard
        issue={{
          id: "2",
          key: "OPS-298",
          title: "Backups skip volumes created after midnight",
          href: "#",
          type: "bug",
          priority: "high",
          due: "Dec 1",
          overdue: true,
        }}
      />
      <IssueCard
        issue={{
          id: "3",
          key: "OPS-290",
          title: "Alert when disk usage passes 85%",
          href: "#",
          type: "story",
          priority: "medium",
          statusCategory: "done",
          estimate: 3,
          assignee: { name: "Tomas Ruiz", email: "tomas@example.com" },
        }}
      />
      <IssueCard
        dragging
        issue={{
          id: "4",
          key: "OPS-305",
          title: "Move the status page to the new host",
          href: "#",
          type: "task",
          priority: "low",
        }}
      />
    </div>
  )
}
