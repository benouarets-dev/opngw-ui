import {
  BookmarkIcon,
  BugIcon,
  ChevronDownIcon,
  ChevronsDownIcon,
  ChevronsUpIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  EqualIcon,
  type LucideIcon,
  SquareCheckIcon,
  WaypointsIcon,
  ZapIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type IssueType = "epic" | "story" | "task" | "bug" | "subtask"
export type IssuePriority = "lowest" | "low" | "medium" | "high" | "highest"
/**
 * The category of a workflow status: a project names its own columns ("In review", "QA"), but
 * each belongs to one of these three.
 */
export type IssueStatusCategory = "todo" | "in_progress" | "done"

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  epic: "Epic",
  story: "Story",
  task: "Task",
  bug: "Bug",
  subtask: "Sub-task",
}

export const ISSUE_PRIORITY_LABELS: Record<IssuePriority, string> = {
  lowest: "Lowest",
  low: "Low",
  medium: "Medium",
  high: "High",
  highest: "Highest",
}

const TYPE_ICON: Record<IssueType, LucideIcon> = {
  epic: ZapIcon,
  story: BookmarkIcon,
  task: SquareCheckIcon,
  bug: BugIcon,
  subtask: WaypointsIcon,
}

const TYPE_CLASS: Record<IssueType, string> = {
  epic: "bg-violet-600",
  story: "bg-emerald-600",
  task: "bg-sky-600",
  bug: "bg-rose-600",
  subtask: "bg-sky-500",
}

/** An issue's type as a small coloured square with an icon: epic, story, task, bug, sub-task. */
export function IssueTypeIcon({
  type,
  labels: custom,
  className,
}: {
  type: IssueType
  labels?: Partial<Record<IssueType, string>>
  className?: string
}) {
  const labels = { ...ISSUE_TYPE_LABELS, ...custom }
  const Icon = TYPE_ICON[type]
  return (
    <span
      role="img"
      aria-label={labels[type]}
      title={labels[type]}
      data-type={type}
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] text-white",
        TYPE_CLASS[type],
        className
      )}
    >
      <Icon aria-hidden className="size-2.5" strokeWidth={2.5} />
    </span>
  )
}

const PRIORITY_ICON: Record<IssuePriority, LucideIcon> = {
  lowest: ChevronsDownIcon,
  low: ChevronDownIcon,
  medium: EqualIcon,
  high: ChevronUpIcon,
  highest: ChevronsUpIcon,
}

const PRIORITY_CLASS: Record<IssuePriority, string> = {
  lowest: "text-sky-600",
  low: "text-sky-600",
  medium: "text-warning",
  high: "text-destructive",
  highest: "text-destructive",
}

/** An issue's priority as a chevron icon (two down to two up); `withLabel` adds the name. */
export function IssuePriorityIcon({
  priority,
  withLabel,
  labels: custom,
  className,
}: {
  priority: IssuePriority
  withLabel?: boolean
  labels?: Partial<Record<IssuePriority, string>>
  className?: string
}) {
  const labels = { ...ISSUE_PRIORITY_LABELS, ...custom }
  const Icon = PRIORITY_ICON[priority]
  return (
    <span
      data-priority={priority}
      title={labels[priority]}
      className={cn("inline-flex items-center gap-1 text-sm", className)}
    >
      <Icon
        aria-hidden
        className={cn("size-4 shrink-0", PRIORITY_CLASS[priority])}
      />
      {withLabel ? (
        labels[priority]
      ) : (
        <span className="sr-only">{labels[priority]}</span>
      )}
    </span>
  )
}

const STATUS_ICON: Record<IssueStatusCategory, LucideIcon> = {
  todo: CircleDashedIcon,
  in_progress: CircleDotIcon,
  done: CircleCheckIcon,
}

const STATUS_CLASS: Record<IssueStatusCategory, string> = {
  todo: "text-muted-foreground",
  in_progress: "border-sky-600/40 text-sky-700 dark:text-sky-400",
  done: "border-success/40 text-success",
}

/** A workflow status by name ("In review"), coloured by its category: grey, blue or green. */
export function IssueStatusBadge({
  category,
  children,
  className,
}: {
  category: IssueStatusCategory
  /** The status's name. */
  children: React.ReactNode
  className?: string
}) {
  const Icon = STATUS_ICON[category]
  return (
    <Badge
      variant="outline"
      data-category={category}
      className={cn(
        "gap-1 font-medium uppercase",
        STATUS_CLASS[category],
        className
      )}
    >
      <Icon aria-hidden className="size-3" />
      {children}
    </Badge>
  )
}

/** Story points (or any estimate) as a small grey pill; nothing when there is no estimate. */
export function EstimateBadge({
  value,
  label = "{n} points",
  className,
}: {
  value?: number | null
  /** Accessible text; `{n}` is the value. */
  label?: string
  className?: string
}) {
  if (value === undefined || value === null) return null
  return (
    <span
      title={label.replace("{n}", String(value))}
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground tabular-nums",
        className
      )}
    >
      {value}
      <span className="sr-only"> ({label.replace("{n}", String(value))})</span>
    </span>
  )
}

/** A free-form label of an issue ("frontend", "billing") as a compact outlined badge. */
export function IssueLabel({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("h-5 px-1.5 text-[11px] font-normal", className)}
    >
      {children}
    </Badge>
  )
}
