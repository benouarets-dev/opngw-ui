import {
  EstimateBadge,
  IssueLabel,
  IssuePriorityIcon,
  IssueStatusBadge,
  IssueTypeIcon,
} from "@/components/opngw/issue-badges"

export default function IssueBadgesDemo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <IssueTypeIcon type="epic" />
        <IssueTypeIcon type="story" />
        <IssueTypeIcon type="task" />
        <IssueTypeIcon type="bug" />
        <IssueTypeIcon type="subtask" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <IssuePriorityIcon priority="lowest" withLabel />
        <IssuePriorityIcon priority="low" withLabel />
        <IssuePriorityIcon priority="medium" withLabel />
        <IssuePriorityIcon priority="high" withLabel />
        <IssuePriorityIcon priority="highest" withLabel />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <IssueStatusBadge category="todo">To do</IssueStatusBadge>
        <IssueStatusBadge category="in_progress">In review</IssueStatusBadge>
        <IssueStatusBadge category="done">Done</IssueStatusBadge>
        <EstimateBadge value={5} />
        <IssueLabel>frontend</IssueLabel>
      </div>
    </div>
  )
}
