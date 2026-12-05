import { IssueCard } from "@/components/opngw/issue-card"
import { sprintIssues } from "@/examples/projects"

export default function IssueCardDemo() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <IssueCard issue={sprintIssues[0]} />
      <IssueCard issue={sprintIssues[1]} />
      <IssueCard issue={sprintIssues[4]} />
    </div>
  )
}
