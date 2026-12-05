"use client"

import { MoreHorizontalIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import type { IssueStatusCategory } from "@/components/opngw/issue-badges"
import {
  IssueCard,
  type IssueCardLabels,
  type IssueSummary,
} from "@/components/opngw/issue-card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** A column of the board: one workflow status and its issues, top to bottom. */
export interface KanbanColumn {
  id: string
  title: string
  category: IssueStatusCategory
  issues: IssueSummary[]
  /** Work-in-progress limit; the count turns red above it. */
  limit?: number
}

/** The texts of the board. */
export interface KanbanBoardLabels {
  label: string
  add: string
  empty: string
  move: string
  moveTo: string
  /** Announced after a move: `{issue}`, `{column}`. */
  moved: string
  /** Shown next to the count when a column is over its limit: `{n}` is the limit. */
  limit: string
  loading: string
  card?: Partial<IssueCardLabels>
}

export const KANBAN_BOARD_LABELS: KanbanBoardLabels = {
  label: "Board",
  add: "Create issue",
  empty: "Drop issues here",
  move: "Move {issue}",
  moveTo: "Move to",
  moved: "{issue} moved to {column}",
  limit: "max {n}",
  loading: "Loading board",
  card: undefined,
}

const CATEGORY_DOT: Record<IssueStatusCategory, string> = {
  todo: "bg-muted-foreground/50",
  in_progress: "bg-sky-500",
  done: "bg-success",
}

type DropTarget = { column: string; index: number }

/** Moves an issue to `index` of `column`; the index counts without the moved issue. */
function moveIssue(
  columns: KanbanColumn[],
  issueId: string,
  column: string,
  index: number
): KanbanColumn[] {
  let moved: IssueSummary | undefined
  const without = columns.map((c) => {
    const at = c.issues.findIndex((i) => i.id === issueId)
    if (at < 0) return c
    moved = c.issues[at]
    return { ...c, issues: c.issues.filter((i) => i.id !== issueId) }
  })
  if (!moved) return columns
  return without.map((c) => {
    if (c.id !== column) return c
    const issue = {
      ...moved!,
      status: c.title,
      statusCategory: c.category,
    }
    const issues = [...c.issues]
    issues.splice(Math.min(index, issues.length), 0, issue)
    return { ...c, issues }
  })
}

/**
 * A Kanban board like Trello or a Jira board: one column per status with its count, the
 * work-in-progress limit and the issue cards. Cards are dragged between and within columns;
 * every card also has a "Move to" menu, so the board works with the keyboard. The board keeps
 * the order itself and reports each move to `onMove` (e.g. a Server Action); `columns` is the
 * initial state. `onAdd` shows a "Create issue" button under each column.
 */
export function KanbanBoard({
  columns: initial,
  onMove,
  onAdd,
  loading = false,
  labels: custom,
  linkAs,
  className,
}: {
  /** Shown as given while `loading` (headers only), then the initial state once it ends. */
  columns: KanbanColumn[]
  onMove?: (move: {
    issueId: string
    fromColumn: string
    toColumn: string
    index: number
  }) => void
  onAdd?: (columnId: string) => void
  /**
   * Skeleton cards while the issues load: under the given columns' headers, or three blank
   * columns. The board takes `columns` as its state when loading ends.
   */
  loading?: boolean
  labels?: Partial<KanbanBoardLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...KANBAN_BOARD_LABELS, ...custom }
  const [columns, setColumns] = React.useState(initial)
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [target, setTarget] = React.useState<DropTarget | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [wasLoading, setWasLoading] = React.useState(loading)
  if (wasLoading !== loading) {
    setWasLoading(loading)
    if (!loading) setColumns(initial)
  }

  function move(issueId: string, toColumn: string, index: number) {
    const from = columns.find((c) => c.issues.some((i) => i.id === issueId))
    const issue = from?.issues.find((i) => i.id === issueId)
    const to = columns.find((c) => c.id === toColumn)
    if (!from || !issue || !to) return
    let at = index
    // Dropping below the issue's own place in the same column: it leaves its slot first.
    if (from.id === toColumn) {
      const own = from.issues.indexOf(issue)
      if (own < index) at -= 1
      if (own === at) return
    }
    setColumns((current) => moveIssue(current, issueId, toColumn, at))
    setAnnouncement(
      labels.moved.replace("{issue}", issue.key).replace("{column}", to.title)
    )
    onMove?.({ issueId, fromColumn: from.id, toColumn, index: at })
  }

  function dragOver(event: React.DragEvent, column: string, index: number) {
    if (!dragged) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    if (target?.column !== column || target.index !== index) {
      setTarget({ column, index })
    }
  }

  function drop(event: React.DragEvent) {
    event.preventDefault()
    if (dragged && target) move(dragged, target.column, target.index)
    setDragged(null)
    setTarget(null)
  }

  if (loading) {
    const shown: Partial<KanbanColumn>[] =
      initial.length > 0 ? initial : [{ id: "0" }, { id: "1" }, { id: "2" }]
    return (
      <div
        role="status"
        data-slot="kanban-board"
        className={cn("flex min-h-0 gap-3 overflow-hidden pb-2", className)}
      >
        <span className="sr-only">{labels.loading}</span>
        {shown.map((column, c) => (
          <div
            key={column.id}
            className="flex w-72 shrink-0 flex-col rounded-xl bg-muted/50"
          >
            <div className="flex h-9.5 items-center gap-2 px-3 pt-3 pb-2">
              {column.title && column.category ? (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "size-2 rounded-full",
                      CATEGORY_DOT[column.category]
                    )}
                  />
                  <span className="truncate text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {column.title}
                  </span>
                </>
              ) : (
                <Skeleton className="h-3 w-20 bg-muted-foreground/15" />
              )}
            </div>
            <div className="flex flex-col gap-2 px-2 pb-2">
              {Array.from({ length: 3 - (c % 2) }, (_, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2.5 rounded-lg border bg-card p-3 shadow-xs"
                >
                  <Skeleton className={cn("h-4", i % 2 ? "w-2/3" : "w-5/6")} />
                  {i % 2 === 0 && <Skeleton className="h-4 w-16" />}
                  <span className="flex items-center gap-2">
                    <Skeleton className="size-3.5 rounded-sm" />
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="ml-auto size-6 rounded-full" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      role="region"
      aria-label={labels.label}
      data-slot="kanban-board"
      className={cn(
        "@container relative flex min-h-0 snap-x snap-proximity [scrollbar-width:thin] gap-3 overflow-x-auto pb-2",
        className
      )}
    >
      {columns.map((column) => {
        const over =
          column.limit !== undefined && column.issues.length > column.limit
        const dropping = target?.column === column.id
        return (
          <section
            key={column.id}
            aria-labelledby={`kanban-${column.id}`}
            data-over-limit={over || undefined}
            className={cn(
              // On phones a column is most of the width and snaps, so the next one peeks in.
              "flex max-h-full w-[min(18rem,85cqw)] shrink-0 snap-start flex-col rounded-xl bg-muted/50 transition-colors",
              dropping && "bg-muted",
              over && "bg-destructive/5"
            )}
            onDragOver={(event) =>
              dragOver(
                event,
                column.id,
                // Over the column's free space: append.
                event.target === event.currentTarget
                  ? column.issues.length
                  : target?.column === column.id
                    ? target.index
                    : column.issues.length
              )
            }
            onDrop={drop}
          >
            <header className="flex items-center gap-2 px-3 pt-3 pb-2">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  CATEGORY_DOT[column.category]
                )}
              />
              <h3
                id={`kanban-${column.id}`}
                className="truncate text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {column.title}
              </h3>
              <span
                className={cn(
                  "text-xs text-muted-foreground tabular-nums",
                  over && "font-medium text-destructive"
                )}
              >
                {column.issues.length}
                {column.limit !== undefined &&
                  ` · ${labels.limit.replace("{n}", String(column.limit))}`}
              </span>
            </header>
            <ol className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
              {column.issues.map((issue, index) => (
                <li
                  key={issue.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move"
                    event.dataTransfer.setData("text/plain", issue.key)
                    setDragged(issue.id)
                  }}
                  onDragEnd={() => {
                    setDragged(null)
                    setTarget(null)
                  }}
                  onDragOver={(event) => {
                    const box = event.currentTarget.getBoundingClientRect()
                    const after = event.clientY > box.top + box.height / 2
                    dragOver(event, column.id, index + (after ? 1 : 0))
                    event.stopPropagation()
                  }}
                  className="group/kanban relative cursor-grab active:cursor-grabbing"
                >
                  {dropping && target.index === index && <DropLine />}
                  <IssueCard
                    issue={issue}
                    dragging={dragged === issue.id}
                    labels={labels.card}
                    linkAs={linkAs}
                  />
                  <MoveMenu
                    issue={issue}
                    column={column.id}
                    columns={columns}
                    labels={labels}
                    onMove={(to) =>
                      move(
                        issue.id,
                        to,
                        columns.find((c) => c.id === to)?.issues.length ?? 0
                      )
                    }
                  />
                  {dropping &&
                    index === column.issues.length - 1 &&
                    target.index === column.issues.length && (
                      <DropLine bottom />
                    )}
                </li>
              ))}
              {column.issues.length === 0 && (
                <li
                  className={cn(
                    "flex h-16 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground",
                    dropping && "border-primary/50"
                  )}
                >
                  {labels.empty}
                </li>
              )}
            </ol>
            {onAdd && (
              <div className="px-2 pb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => onAdd(column.id)}
                >
                  <PlusIcon />
                  {labels.add}
                </Button>
              </div>
            )}
          </section>
        )
      })}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

function DropLine({ bottom }: { bottom?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-x-1 z-10 h-0.5 rounded-full bg-primary",
        bottom ? "-bottom-[5px]" : "-top-[5px]"
      )}
    />
  )
}

/** The keyboard alternative to dragging: a menu on the card with the other columns. */
function MoveMenu({
  issue,
  column,
  columns,
  labels,
  onMove,
}: {
  issue: IssueSummary
  column: string
  columns: KanbanColumn[]
  labels: KanbanBoardLabels
  onMove: (column: string) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={labels.move.replace("{issue}", issue.key)}
            className="absolute top-2 right-2 z-10 bg-card group-hover/kanban:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:size-8 pointer-fine:opacity-0"
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
          {columns
            .filter((c) => c.id !== column)
            .map((c) => (
              <DropdownMenuItem key={c.id} onClick={() => onMove(c.id)}>
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    CATEGORY_DOT[c.category]
                  )}
                />
                {c.title}
              </DropdownMenuItem>
            ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
