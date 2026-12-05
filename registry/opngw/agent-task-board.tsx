"use client"

import { HandIcon, UsersIcon } from "lucide-react"
import * as React from "react"

import { AgentAvatar, type AgentRef } from "@/components/opngw/agent-avatar"
import type {
  IssuePriority,
  IssueStatusCategory,
  IssueType,
} from "@/components/opngw/issue-badges"
import type { IssueSummary } from "@/components/opngw/issue-card"
import {
  KanbanBoard,
  type KanbanBoardLabels,
} from "@/components/opngw/kanban-board"
import { cn } from "@/lib/utils"

/** A ticket assigned to an agent (or a human); dates come formatted. */
export interface AgentTask {
  id: string
  /** The key people refer to (`FRN-44`). */
  key: string
  title: string
  href: string
  /** The id of the column it sits in. */
  columnId: string
  priority: IssuePriority
  /** Default `task`. */
  type?: IssueType
  assignee?: AgentRef
  /** The goal or project it serves, shown as the card's tag. */
  goal?: string
  /** It waits for a human approval before the agent may go on. */
  blocked?: boolean
  /** "Dec 12". */
  due?: string
  overdue?: boolean
  estimate?: number
  labels?: string[]
  subtasks?: { done: number; total: number }
}

/** A column of the board. */
export interface AgentTaskColumn {
  id: string
  title: string
  category: IssueStatusCategory
  /** Work-in-progress limit. */
  limit?: number
}

/** The texts of the agent task board. */
export interface AgentTaskBoardLabels {
  /** Accessible name of the filter toolbar. */
  filters: string
  /** The "everyone" chip. */
  everyone: string
  /** The toggle that shows only tasks waiting for approval: `{n}`. */
  blocked: string
  /** The tag on a card waiting for approval. */
  awaitingApproval: string
  /** Count of shown tasks: `{shown}`, `{total}`. */
  shown: string
  board?: Partial<KanbanBoardLabels>
}

export const AGENT_TASK_BOARD_LABELS: AgentTaskBoardLabels = {
  filters: "Filter tasks",
  everyone: "Everyone",
  blocked: "Awaiting approval ({n})",
  awaitingApproval: "Awaiting approval",
  shown: "{shown} of {total} tasks",
  board: { add: "Create task", label: "Tasks" },
}

function toIssue(task: AgentTask, labels: AgentTaskBoardLabels): IssueSummary {
  return {
    id: task.id,
    key: task.key,
    title: task.title,
    href: task.href,
    type: task.type ?? "task",
    priority: task.priority,
    assignee: task.assignee
      ? {
          name: task.assignee.name,
          email: task.assignee.email ?? `${task.assignee.id}@agents.invalid`,
        }
      : undefined,
    epic: task.goal ? { name: task.goal, color: "bg-chart-3" } : undefined,
    labels: [
      ...(task.blocked ? [labels.awaitingApproval] : []),
      ...(task.labels ?? []),
    ],
    due: task.due,
    overdue: task.overdue,
    estimate: task.estimate,
    subtasks: task.subtasks,
  }
}

/**
 * The tickets of an agent company as a Kanban board: one column per state, cards with goal,
 * key, priority, due date and the assigned agent, and a tag on every task that waits for a
 * human approval. A toolbar filters by assignee (chips with the agents' avatars) and shows only
 * the blocked tasks. Cards move by dragging or with their "Move to" menu (keyboard); every move
 * goes to `onMove` with the position among all tasks of the column, not only the shown ones.
 */
export function AgentTaskBoard({
  columns,
  tasks: initial,
  agents,
  onMove,
  onAdd,
  defaultAssignee,
  labels: custom,
  linkAs,
  className,
}: {
  columns: AgentTaskColumn[]
  /** The initial tasks, in board order within each column. */
  tasks: AgentTask[]
  /** The filter chips; default every assignee of the tasks, in first-seen order. */
  agents?: AgentRef[]
  /** Called after a move with the task, its new column and its index in that column. */
  onMove?: (move: { taskId: string; columnId: string; index: number }) => void
  /** Shows a "Create task" button under each column. */
  onAdd?: (columnId: string) => void
  /** The assignee id selected in the filter at first. */
  defaultAssignee?: string
  labels?: Partial<AgentTaskBoardLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = {
    ...AGENT_TASK_BOARD_LABELS,
    ...custom,
    board: { ...AGENT_TASK_BOARD_LABELS.board, ...custom?.board },
  }
  const [tasks, setTasks] = React.useState(initial)
  const [assignee, setAssignee] = React.useState<string | undefined>(
    defaultAssignee
  )
  const [onlyBlocked, setOnlyBlocked] = React.useState(false)

  const chips =
    agents ??
    tasks.reduce<AgentRef[]>((list, t) => {
      if (t.assignee && !list.some((a) => a.id === t.assignee!.id)) {
        list.push(t.assignee)
      }
      return list
    }, [])
  const visible = (t: AgentTask) =>
    (!assignee || t.assignee?.id === assignee) && (!onlyBlocked || t.blocked)
  const shown = tasks.filter(visible)
  const blockedCount = tasks.filter((t) => t.blocked).length

  function move({
    issueId,
    toColumn,
    index,
  }: {
    issueId: string
    toColumn: string
    index: number
  }) {
    const task = tasks.find((t) => t.id === issueId)
    if (!task) return
    const rest = tasks.filter((t) => t.id !== issueId)
    const target = rest.filter((t) => t.columnId === toColumn && visible(t))
    let at = rest.length
    if (index < target.length) at = rest.indexOf(target[index])
    else if (target.length) at = rest.indexOf(target[target.length - 1]) + 1
    else {
      rest.forEach((t, i) => {
        if (t.columnId === toColumn) at = i + 1
      })
    }
    const next = [
      ...rest.slice(0, at),
      { ...task, columnId: toColumn },
      ...rest.slice(at),
    ]
    setTasks(next)
    onMove?.({
      taskId: issueId,
      columnId: toColumn,
      index: next
        .filter((t) => t.columnId === toColumn)
        .findIndex((t) => t.id === issueId),
    })
  }

  const chip =
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-accent"

  return (
    <div
      data-slot="agent-task-board"
      className={cn(
        "@container flex min-h-0 min-w-0 flex-col gap-3",
        className
      )}
    >
      <div
        role="toolbar"
        aria-label={labels.filters}
        className="flex min-w-0 flex-wrap items-center gap-2"
      >
        <div className="flex min-w-0 flex-1 [scrollbar-width:thin] gap-1.5 overflow-x-auto pb-1 @3xl:flex-wrap @3xl:overflow-visible @3xl:pb-0">
          <button
            type="button"
            aria-pressed={!assignee}
            onClick={() => setAssignee(undefined)}
            className={chip}
          >
            <UsersIcon aria-hidden className="size-3.5" />
            {labels.everyone}
          </button>
          {chips.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={assignee === a.id}
              onClick={() => setAssignee(assignee === a.id ? undefined : a.id)}
              className={cn(chip, "pl-1")}
            >
              <AgentAvatar agent={a} size="sm" className="size-6" />
              {a.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={onlyBlocked}
          onClick={() => setOnlyBlocked(!onlyBlocked)}
          className={chip}
        >
          <HandIcon aria-hidden className="size-3.5 text-warning" />
          {labels.blocked.replace("{n}", String(blockedCount))}
        </button>
        <p
          aria-live="polite"
          className="text-xs text-muted-foreground tabular-nums"
        >
          {labels.shown
            .replace("{shown}", String(shown.length))
            .replace("{total}", String(tasks.length))}
        </p>
      </div>
      <KanbanBoard
        // The board keeps its own order; a new filter starts it from the filtered tasks.
        key={`${assignee ?? "all"}:${onlyBlocked}`}
        columns={columns.map((c) => ({
          ...c,
          issues: shown
            .filter((t) => t.columnId === c.id)
            .map((t) => ({
              ...toIssue(t, labels),
              status: c.title,
              statusCategory: c.category,
            })),
        }))}
        onMove={move}
        onAdd={onAdd}
        labels={labels.board}
        linkAs={linkAs}
        className="min-h-0 flex-1"
      />
    </div>
  )
}
