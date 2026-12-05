"use client"

import { ChevronRightIcon, MoreHorizontalIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import {
  EstimateBadge,
  IssuePriorityIcon,
  IssueStatusBadge,
  IssueTypeIcon,
} from "@/components/opngw/issue-badges"
import type { IssueSummary } from "@/components/opngw/issue-card"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** A sprint or the backlog itself, with its issues in rank order. */
export interface BacklogSection {
  id: string
  name: string
  /** "Dec 2 – Dec 13" or "Planned"; formatted by the application. */
  meta?: React.ReactNode
  /** The active sprint is marked and open by default. */
  active?: boolean
  issues: IssueSummary[]
  /** A button such as "Start sprint" or "Complete sprint". */
  action?: React.ReactNode
  /** Closed at first. */
  collapsed?: boolean
}

/** The texts of the backlog list. */
export interface BacklogListLabels {
  label: string
  active: string
  issues: string
  empty: string
  add: string
  move: string
  moveTo: string
  moved: string
  unassigned: string
}

export const BACKLOG_LIST_LABELS: BacklogListLabels = {
  label: "Backlog",
  active: "Active",
  issues: "{n} issues",
  empty: "Plan a sprint by dragging issues here.",
  add: "Create issue",
  move: "Move {issue}",
  moveTo: "Move to",
  moved: "{issue} moved to {section}",
  unassigned: "Unassigned",
}

/**
 * A Jira-style backlog: one collapsible section per sprint and one for the backlog, each with
 * its issue count, estimates per status category and an action ("Start sprint"). Rows show
 * type, key, title, epic, status, estimate, priority and assignee; they are ranked by dragging
 * within and between sections, or with the row's "Move to" menu. Every move goes to `onMove`;
 * `sections` is the initial state.
 */
export function BacklogList({
  sections: initial,
  onMove,
  onAdd,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  sections: BacklogSection[]
  onMove?: (move: {
    issueId: string
    fromSection: string
    toSection: string
    index: number
  }) => void
  onAdd?: (sectionId: string) => void
  labels?: Partial<BacklogListLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...BACKLOG_LIST_LABELS, ...custom }
  const [sections, setSections] = React.useState(initial)
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [target, setTarget] = React.useState<{
    section: string
    index: number
  } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  function move(issueId: string, toSection: string, index: number) {
    const from = sections.find((s) => s.issues.some((i) => i.id === issueId))
    const issue = from?.issues.find((i) => i.id === issueId)
    const to = sections.find((s) => s.id === toSection)
    if (!from || !issue || !to) return
    let at = index
    if (from.id === toSection) {
      const own = from.issues.indexOf(issue)
      if (own < index) at -= 1
      if (own === at) return
    }
    setSections((current) =>
      current
        .map((s) => ({
          ...s,
          issues: s.issues.filter((i) => i.id !== issueId),
        }))
        .map((s) => {
          if (s.id !== toSection) return s
          const issues = [...s.issues]
          issues.splice(Math.min(at, issues.length), 0, issue)
          return { ...s, issues }
        })
    )
    setAnnouncement(
      labels.moved.replace("{issue}", issue.key).replace("{section}", to.name)
    )
    onMove?.({ issueId, fromSection: from.id, toSection, index: at })
  }

  function dragOver(event: React.DragEvent, section: string, index: number) {
    if (!dragged) return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    if (target?.section !== section || target.index !== index) {
      setTarget({ section, index })
    }
  }

  function drop(event: React.DragEvent) {
    event.preventDefault()
    if (dragged && target) move(dragged, target.section, target.index)
    setDragged(null)
    setTarget(null)
  }

  return (
    <div
      role="region"
      aria-label={labels.label}
      data-slot="backlog-list"
      className={cn("flex flex-col gap-4", className)}
    >
      {sections.map((section) => {
        const points = { todo: 0, in_progress: 0, done: 0 }
        for (const issue of section.issues) {
          points[issue.statusCategory ?? "todo"] += issue.estimate ?? 0
        }
        const dropping = target?.section === section.id
        return (
          <Collapsible
            key={section.id}
            defaultOpen={!section.collapsed}
            className={cn(
              "rounded-xl border bg-card transition-colors",
              dropping && "border-primary/50"
            )}
            onDragOver={(event: React.DragEvent) =>
              dragOver(
                event,
                section.id,
                target?.section === section.id
                  ? target.index
                  : section.issues.length
              )
            }
            onDrop={drop}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
              <CollapsibleTrigger className="group/trigger flex min-w-0 items-center gap-1.5 rounded-md text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground transition-transform group-data-panel-open/trigger:rotate-90"
                />
                <span className="truncate">{section.name}</span>
              </CollapsibleTrigger>
              {section.active && (
                <span className="rounded-sm bg-sky-500/10 px-1.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-400">
                  {labels.active}
                </span>
              )}
              {section.meta && (
                <span className="text-xs text-muted-foreground">
                  {section.meta}
                </span>
              )}
              <span className="text-xs text-muted-foreground">
                {labels.issues.replace("{n}", String(section.issues.length))}
              </span>
              <span className="ml-auto flex items-center gap-1">
                <EstimateBadge value={points.todo} />
                <EstimateBadge
                  value={points.in_progress}
                  className="bg-sky-500/15 text-sky-700 dark:text-sky-400"
                />
                <EstimateBadge
                  value={points.done}
                  className="bg-success/15 text-success"
                />
              </span>
              {section.action}
            </div>
            <CollapsibleContent>
              <ol className="border-t">
                {section.issues.map((issue, index) => (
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
                      dragOver(event, section.id, index + (after ? 1 : 0))
                      event.stopPropagation()
                    }}
                    className={cn(
                      "group/row relative flex cursor-grab items-center gap-2 border-b px-3 py-1.5 text-sm last:border-b-0 hover:bg-muted/50 active:cursor-grabbing",
                      dragged === issue.id && "opacity-40"
                    )}
                  >
                    {dropping && target.index === index && (
                      <span
                        aria-hidden
                        className="absolute inset-x-2 -top-px z-10 h-0.5 rounded-full bg-primary"
                      />
                    )}
                    {dropping &&
                      index === section.issues.length - 1 &&
                      target.index === section.issues.length && (
                        <span
                          aria-hidden
                          className="absolute inset-x-2 -bottom-px z-10 h-0.5 rounded-full bg-primary"
                        />
                      )}
                    <IssueTypeIcon type={issue.type} />
                    <span
                      className={cn(
                        "shrink-0 text-xs font-medium text-muted-foreground tabular-nums",
                        issue.statusCategory === "done" && "line-through"
                      )}
                    >
                      {issue.key}
                    </span>
                    <LinkAs
                      href={issue.href}
                      className="min-w-0 flex-1 truncate hover:underline"
                    >
                      {issue.title}
                    </LinkAs>
                    {issue.epic && (
                      <span className="hidden h-5 max-w-40 items-center gap-1 truncate rounded-sm bg-muted px-1.5 text-[11px] font-medium md:inline-flex">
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
                    {issue.status && (
                      <IssueStatusBadge
                        category={issue.statusCategory ?? "todo"}
                        className="hidden sm:inline-flex"
                      >
                        {issue.status}
                      </IssueStatusBadge>
                    )}
                    <EstimateBadge value={issue.estimate} />
                    <IssuePriorityIcon priority={issue.priority} />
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
                        className="size-6 shrink-0 rounded-full border border-dashed"
                      >
                        <span className="sr-only">{labels.unassigned}</span>
                      </span>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={labels.move.replace(
                              "{issue}",
                              issue.key
                            )}
                            className="group-hover/row:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-fine:opacity-0"
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-44">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
                          {sections
                            .filter((s) => s.id !== section.id)
                            .map((s) => (
                              <DropdownMenuItem
                                key={s.id}
                                onClick={() =>
                                  move(issue.id, s.id, s.issues.length)
                                }
                              >
                                {s.name}
                              </DropdownMenuItem>
                            ))}
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ))}
                {section.issues.length === 0 && (
                  <li className="m-2 rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
                    {labels.empty}
                  </li>
                )}
              </ol>
              {onAdd && (
                <div className="border-t px-1.5 py-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    onClick={() => onAdd(section.id)}
                  >
                    <PlusIcon />
                    {labels.add}
                  </Button>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        )
      })}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
