import { IssueDetail } from "@/components/opngw/issue-detail"

/**
 * A freshly filed bug, read-only: no description, sub-tasks, links or assignee yet, so the
 * empty texts show. Without the change handlers the status is a badge, not a select.
 */
export default function IssueDetailMinimal() {
  return (
    <IssueDetail
      issue={{
        key: "OPS-318",
        title: "Login page shows a blank screen in Safari 17",
        type: "bug",
        priority: "medium",
        status: "Open",
        statusCategory: "todo",
        reporter: { name: "Lena Okafor", email: "lena@example.com" },
        created: "Today, 09:14",
        updated: "Today, 09:14",
        project: { name: "Operations", href: "#" },
      }}
      className="w-full"
    />
  )
}
