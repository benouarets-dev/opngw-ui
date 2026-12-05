"use client"

import {
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  CompassIcon,
  FolderKanbanIcon,
  type LucideIcon,
  TargetIcon,
  TrendingUpIcon,
  TriangleAlertIcon,
} from "lucide-react"
import * as React from "react"

import {
  AgentAvatar,
  type AgentRef,
  formatDateTime,
} from "@/components/opngw/agent-avatar"
import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The level of a node: the company mission, its goals, their projects and tasks. */
export type GoalKind = "mission" | "goal" | "project" | "task"

/** How a node is doing. */
export type GoalStatus =
  "not_started" | "on_track" | "at_risk" | "off_track" | "done"

/** One node of the goal tree. */
export interface GoalNode {
  id: string
  kind: GoalKind
  title: string
  /** The node's page. */
  href?: string
  /** The agent or human accountable for it. */
  owner?: AgentRef
  status?: GoalStatus
  /** 0–1; without it, the average of the children (tasks: 1 when done, else 0). */
  progress?: number
  /** ISO date of the target. */
  due?: string
  children?: GoalNode[]
}

/** The texts of the goal tree. */
export interface GoalTreeLabels {
  /** Accessible name of the tree. */
  label: string
  expandAll: string
  collapseAll: string
  /** `{done}` of `{total}` tasks below a node. */
  tasks: string
  /** Accessible name of a progress bar: `{title}`. */
  progress: string
  /** Before a due date. */
  due: string
  unowned: string
  empty: string
  kinds: Record<GoalKind, string>
  statuses: Record<GoalStatus, string>
}

export const GOAL_TREE_LABELS: GoalTreeLabels = {
  label: "Goals",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  tasks: "{done}/{total} tasks",
  progress: "Progress of {title}",
  due: "Due",
  unowned: "No owner",
  empty: "No goals yet.",
  kinds: {
    mission: "Mission",
    goal: "Goal",
    project: "Project",
    task: "Task",
  },
  statuses: {
    not_started: "Not started",
    on_track: "On track",
    at_risk: "At risk",
    off_track: "Off track",
    done: "Done",
  },
}

const KIND_ICON: Record<GoalKind, LucideIcon> = {
  mission: CompassIcon,
  goal: TargetIcon,
  project: FolderKanbanIcon,
  task: CircleDotIcon,
}

const STATUS: Record<GoalStatus, { tone: Tone; icon: LucideIcon }> = {
  not_started: { tone: "neutral", icon: CircleDashedIcon },
  on_track: { tone: "info", icon: TrendingUpIcon },
  at_risk: { tone: "warning", icon: TriangleAlertIcon },
  off_track: { tone: "danger", icon: CircleAlertIcon },
  done: { tone: "success", icon: CircleCheckIcon },
}

const BAR: Record<GoalStatus, string> = {
  not_started: "bg-muted-foreground/40",
  on_track: "bg-primary",
  at_risk: "bg-warning",
  off_track: "bg-destructive",
  done: "bg-success",
}

/** A node's progress: its own, or rolled up from its children. */
export function goalProgress(node: GoalNode): number {
  if (node.progress !== undefined) return node.progress
  if (node.children?.length) {
    return (
      node.children.reduce((sum, c) => sum + goalProgress(c), 0) /
      node.children.length
    )
  }
  return node.status === "done" ? 1 : 0
}

function countTasks(node: GoalNode): { done: number; total: number } {
  if (node.kind === "task") {
    return { done: node.status === "done" ? 1 : 0, total: 1 }
  }
  return (node.children ?? []).reduce(
    (acc, c) => {
      const n = countTasks(c)
      return { done: acc.done + n.done, total: acc.total + n.total }
    },
    { done: 0, total: 0 }
  )
}

type Row = { node: GoalNode; depth: number; parent?: string }

function flatten(
  nodes: GoalNode[],
  open: Set<string>,
  depth = 0,
  parent?: string
): Row[] {
  const rows: Row[] = []
  for (const node of nodes) {
    rows.push({ node, depth, parent })
    if (node.children?.length && open.has(node.id)) {
      rows.push(...flatten(node.children, open, depth + 1, node.id))
    }
  }
  return rows
}

function branchIds(nodes: GoalNode[], maxDepth = Infinity, depth = 0) {
  const ids: string[] = []
  for (const node of nodes) {
    if (!node.children?.length || depth >= maxDepth) continue
    ids.push(node.id, ...branchIds(node.children, maxDepth, depth + 1))
  }
  return ids
}

/**
 * The company's direction as a tree: the mission, the goals that serve it, the projects under
 * each goal and the tasks of each project, so every task traces back to why it exists. Each row
 * shows the level, title, state (icon and word), progress (rolled up from the children when not
 * given), tasks done, owner and due date. Keyboard as in a tree view: ↑ ↓ move, → opens or goes
 * to the first child, ← closes or goes to the parent, Home and End jump, Enter follows the link
 * (or selects), Space selects. In a narrow container the details wrap under the title.
 */
export function GoalTree({
  nodes,
  defaultOpen,
  selected: controlled,
  defaultSelected,
  onSelect,
  locale,
  timeZone,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  /** The top-level nodes, usually one mission. */
  nodes: GoalNode[]
  /** Ids open at first; default the mission and its goals. */
  defaultOpen?: string[]
  /** The selected node's id (controlled). */
  selected?: string
  /** The node selected at first when `selected` is not set. */
  defaultSelected?: string
  /** Called with the node on click, Space, or Enter on a node without a link. */
  onSelect?: (node: GoalNode) => void
  /** BCP 47 locale of dates and percentages; default "en-US". */
  locale?: string
  /** Time zone of the due dates; default "UTC". */
  timeZone?: string
  labels?: Partial<GoalTreeLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...GOAL_TREE_LABELS, ...custom }
  const [open, setOpen] = React.useState(
    () => new Set(defaultOpen ?? branchIds(nodes, 1))
  )
  const [own, setOwn] = React.useState(defaultSelected)
  const selected = controlled ?? own
  const rows = flatten(nodes, open)
  const [focusedId, setFocused] = React.useState<string | undefined>(
    selected ?? nodes[0]?.id
  )
  const focused = rows.some((r) => r.node.id === focusedId)
    ? focusedId
    : rows[0]?.node.id
  const items = React.useRef(new Map<string, HTMLDivElement>())
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
  })

  function focus(id: string | undefined) {
    if (!id) return
    setFocused(id)
    items.current.get(id)?.focus()
  }

  function select(node: GoalNode) {
    setOwn(node.id)
    onSelect?.(node)
  }

  function toggle(id: string, value?: boolean) {
    setOpen((current) => {
      const next = new Set(current)
      if (value ?? !next.has(id)) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function keyDown(event: React.KeyboardEvent, index: number) {
    const { node, parent } = rows[index]
    const branch = !!node.children?.length
    const isOpen = branch && open.has(node.id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => focus(rows[index + 1]?.node.id),
      ArrowUp: () => focus(rows[index - 1]?.node.id),
      Home: () => focus(rows[0]?.node.id),
      End: () => focus(rows[rows.length - 1]?.node.id),
      ArrowRight: () =>
        branch && !isOpen
          ? toggle(node.id, true)
          : isOpen && focus(node.children?.[0]?.id),
      ArrowLeft: () => (isOpen ? toggle(node.id, false) : focus(parent)),
      Enter: () => {
        const link =
          items.current
            .get(node.id)
            ?.querySelector<HTMLElement>("[data-goal-link]") ?? null
        if (link && !onSelect) link.click()
        else select(node)
      },
      " ": () => select(node),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  if (nodes.length === 0) {
    return (
      <p
        data-slot="goal-tree"
        className={cn("py-6 text-sm text-muted-foreground", className)}
      >
        {labels.empty}
      </p>
    )
  }

  return (
    <div
      data-slot="goal-tree"
      className={cn("@container flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex flex-wrap gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen(new Set(branchIds(nodes)))}
        >
          <ChevronsUpDownIcon />
          {labels.expandAll}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(new Set())}>
          <ChevronsDownUpIcon />
          {labels.collapseAll}
        </Button>
      </div>
      <div
        role="tree"
        aria-label={labels.label}
        className="flex flex-col rounded-xl border bg-card p-1 text-sm"
      >
        {rows.map(({ node, depth }, index) => {
          const branch = !!node.children?.length
          const isOpen = branch && open.has(node.id)
          const Kind = KIND_ICON[node.kind]
          const status = node.status ?? "not_started"
          const meta = STATUS[status]
          const StatusIcon = meta.icon
          const progress = goalProgress(node)
          const tasks = node.kind === "task" ? undefined : countTasks(node)
          return (
            <div
              key={node.id}
              ref={(element) => {
                if (element) items.current.set(node.id, element)
                else items.current.delete(node.id)
              }}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={branch ? isOpen : undefined}
              aria-selected={node.id === selected}
              aria-label={`${labels.kinds[node.kind]}: ${node.title}, ${labels.statuses[status]}, ${percent.format(progress)}`}
              tabIndex={node.id === focused ? 0 : -1}
              onFocus={() => setFocused(node.id)}
              onKeyDown={(event) => keyDown(event, index)}
              onClick={() => {
                if (branch) toggle(node.id)
                setFocused(node.id)
                select(node)
              }}
              // Indentation shrinks in narrow containers so deep tasks keep room for the title.
              style={{ "--depth": depth } as React.CSSProperties}
              className={cn(
                "flex cursor-default flex-wrap items-center gap-x-3 gap-y-1 rounded-lg py-2 pr-2 pl-[calc(var(--depth)*0.75rem+0.25rem)] outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 @2xl:flex-nowrap @2xl:pl-[calc(var(--depth)*1.25rem+0.25rem)]",
                node.id === selected && "bg-muted",
                node.kind === "mission" && "py-3"
              )}
            >
              <span className="flex min-w-0 flex-1 basis-full items-center gap-1.5 @2xl:basis-auto">
                <ChevronRightIcon
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground transition-transform",
                    !branch && "invisible",
                    isOpen && "rotate-90"
                  )}
                />
                <Kind
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground",
                    node.kind === "mission" && "text-primary"
                  )}
                />
                <span className="sr-only">{labels.kinds[node.kind]}: </span>
                {node.href ? (
                  <LinkAs
                    href={node.href}
                    data-goal-link
                    tabIndex={-1}
                    onClick={(event: React.MouseEvent) =>
                      event.stopPropagation()
                    }
                    className={cn(
                      "min-w-0 truncate underline-offset-4 hover:underline",
                      node.kind === "task" ? "font-normal" : "font-medium",
                      status === "done" &&
                        node.kind === "task" &&
                        "text-muted-foreground line-through"
                    )}
                  >
                    {node.title}
                  </LinkAs>
                ) : (
                  <span
                    className={cn(
                      "min-w-0 truncate",
                      node.kind === "task" ? "font-normal" : "font-medium",
                      node.kind === "mission" && "font-semibold",
                      status === "done" &&
                        node.kind === "task" &&
                        "text-muted-foreground line-through"
                    )}
                  >
                    {node.title}
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 pl-5 text-xs text-muted-foreground @2xl:shrink-0 @2xl:flex-nowrap @2xl:pl-0">
                <span className="inline-flex w-24 items-center gap-1">
                  <StatusIcon
                    aria-hidden
                    className={cn("size-3.5 shrink-0", TONE_TEXT[meta.tone])}
                  />
                  <span className="truncate">{labels.statuses[status]}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    role="progressbar"
                    aria-label={labels.progress.replace("{title}", node.title)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                    className="h-1.5 w-16 overflow-hidden rounded-full bg-muted @md:w-24"
                  >
                    <span
                      className={cn("block h-full rounded-full", BAR[status])}
                      style={{ width: `${Math.min(progress, 1) * 100}%` }}
                    />
                  </span>
                  <span className="w-9 text-right tabular-nums">
                    {percent.format(progress)}
                  </span>
                </span>
                <span className="hidden w-20 tabular-nums @lg:inline">
                  {tasks && tasks.total > 0
                    ? labels.tasks
                        .replace("{done}", String(tasks.done))
                        .replace("{total}", String(tasks.total))
                    : null}
                </span>
                <span className="inline-flex w-24 items-center gap-1.5">
                  {node.due && (
                    <>
                      <span className="sr-only">{labels.due} </span>
                      <time dateTime={node.due} className="tabular-nums">
                        {formatDateTime(node.due, locale, timeZone, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </time>
                    </>
                  )}
                </span>
                {node.owner ? (
                  <span
                    className="inline-flex items-center gap-1.5"
                    title={node.owner.name}
                  >
                    <AgentAvatar agent={node.owner} size="sm" />
                    <span className="max-w-24 truncate @2xl:sr-only">
                      {node.owner.name}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex size-6 items-center justify-center">
                    <span className="sr-only">{labels.unowned}</span>
                    <span
                      aria-hidden
                      className="size-6 rounded-full border border-dashed"
                    />
                  </span>
                )}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
