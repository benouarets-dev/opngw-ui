import { CalendarIcon, ListChecksIcon } from "lucide-react"

import {
  EstimateBadge,
  type IssuePriority,
  IssuePriorityIcon,
  IssueLabel,
  type IssueStatusCategory,
  type IssueType,
  IssueTypeIcon,
} from "@/components/opngw/issue-badges"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { cn } from "@/lib/utils"

/** An issue as boards and backlogs show it; dates come formatted. */
export interface IssueSummary {
  id: string
  /** The key people refer to (`WEB-142`). */
  key: string
  title: string
  href: string
  type: IssueType
  priority: IssuePriority
  /** The status's name ("In review"). */
  status?: string
  statusCategory?: IssueStatusCategory
  /** Story points or another estimate. */
  estimate?: number
  labels?: string[]
  assignee?: { name: string; email: string }
  /** "Dec 12". */
  due?: string
  overdue?: boolean
  /** Sub-tasks done and in total. */
  subtasks?: { done: number; total: number }
  /** The epic it belongs to, with a colour class for its stripe (`bg-violet-500`). */
  epic?: { name: string; color?: string }
}

/** The texts of the issue card. */
export interface IssueCardLabels {
  unassigned: string
  subtasks: string
  estimate: string
}

export const ISSUE_CARD_LABELS: IssueCardLabels = {
  unassigned: "Unassigned",
  subtasks: "{done} of {total} sub-tasks done",
  estimate: "{n} points",
}

/**
 * An issue on a board: title, epic, labels, then type, key, priority, sub-task progress, due
 * date, estimate and assignee in one footer line. Done issues show their key struck through.
 * The title links to the issue; `dragging` dims the card while it is moved.
 */
export function IssueCard({
  issue,
  dragging,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
  ...props
}: {
  issue: IssueSummary
  dragging?: boolean
  labels?: Partial<IssueCardLabels>
  linkAs?: React.ElementType
} & Omit<React.ComponentProps<"article">, "children">) {
  const labels = { ...ISSUE_CARD_LABELS, ...custom }
  const done = issue.statusCategory === "done"
  return (
    <article
      data-slot="issue-card"
      data-dragging={dragging || undefined}
      className={cn(
        "group/issue relative flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground shadow-xs transition-[box-shadow,opacity] hover:shadow-sm",
        dragging && "opacity-40",
        className
      )}
      {...props}
    >
      <LinkAs
        href={issue.href}
        className="text-sm leading-snug font-medium group-has-[a:focus-visible]/issue:ring-2 group-has-[a:focus-visible]/issue:ring-ring after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none"
      >
        {issue.title}
      </LinkAs>
      {(issue.epic || (issue.labels?.length ?? 0) > 0) && (
        <div className="flex flex-wrap items-center gap-1">
          {issue.epic && (
            <span className="inline-flex h-5 max-w-full items-center gap-1 truncate rounded-sm bg-muted px-1.5 text-[11px] font-medium">
              <span
                aria-hidden
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  issue.epic.color ?? "bg-violet-500"
                )}
              />
              {issue.epic.name}
            </span>
          )}
          {issue.labels?.map((label) => (
            <IssueLabel key={label}>{label}</IssueLabel>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <IssueTypeIcon type={issue.type} />
        <span
          className={cn("font-medium tabular-nums", done && "line-through")}
        >
          {issue.key}
        </span>
        <IssuePriorityIcon priority={issue.priority} />
        {issue.subtasks && issue.subtasks.total > 0 && (
          <span
            title={labels.subtasks
              .replace("{done}", String(issue.subtasks.done))
              .replace("{total}", String(issue.subtasks.total))}
            className="inline-flex items-center gap-0.5 tabular-nums"
          >
            <ListChecksIcon aria-hidden className="size-3.5" />
            {issue.subtasks.done}/{issue.subtasks.total}
          </span>
        )}
        {issue.due && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5",
              issue.overdue && !done && "text-destructive"
            )}
          >
            <CalendarIcon aria-hidden className="size-3.5" />
            {issue.due}
          </span>
        )}
        <span className="ml-auto flex items-center gap-1.5">
          <EstimateBadge value={issue.estimate} label={labels.estimate} />
          {issue.assignee ? (
            <span title={issue.assignee.name}>
              <UserAvatar
                name={issue.assignee.name}
                email={issue.assignee.email}
                className="size-6 rounded-full [&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:text-[10px]"
              />
            </span>
          ) : (
            <span
              title={labels.unassigned}
              className="size-6 rounded-full border border-dashed"
            >
              <span className="sr-only">{labels.unassigned}</span>
            </span>
          )}
        </span>
      </div>
    </article>
  )
}
