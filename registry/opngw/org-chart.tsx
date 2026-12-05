"use client"

import {
  ChevronRightIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
  UserIcon,
} from "lucide-react"
import * as React from "react"

import {
  AGENT_STATUS,
  AGENT_STATUS_LABELS,
  AgentAvatar,
  AgentStatusBadge,
  type AgentStatusLabels,
  type AgentSummary,
} from "@/components/opngw/agent-avatar"
import { TONE_TEXT } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The texts of the org chart. */
export interface OrgChartLabels {
  /** Accessible name of the tree. */
  label: string
  zoomIn: string
  zoomOut: string
  /** Resets the zoom to 100 % and centres the chart. */
  reset: string
  expandAll: string
  collapseAll: string
  /** Shown instead of a status for humans. */
  human: string
  /** The toggle under a node: `{n}` direct reports. */
  reports: string
  /** Shown when there is nobody. */
  empty: string
  /** Above the chart: how to pan and zoom. */
  hint: string
  status?: Partial<AgentStatusLabels>
}

export const ORG_CHART_LABELS: OrgChartLabels = {
  label: "Organisation",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset view",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  human: "Human",
  reports: "{n} reports",
  empty: "Nobody here yet.",
  hint: "Drag or scroll to pan, Ctrl + wheel to zoom",
  status: undefined,
}

interface OrgNode {
  person: AgentSummary
  children: OrgNode[]
  /** Everyone below, at any depth. */
  size: number
}

/** Builds the reporting trees: people without a known manager are roots. */
function buildTree(people: AgentSummary[]): OrgNode[] {
  const ids = new Set(people.map((p) => p.id))
  const byManager = new Map<string, AgentSummary[]>()
  const roots: AgentSummary[] = []
  for (const person of people) {
    if (person.reportsTo && ids.has(person.reportsTo)) {
      const list = byManager.get(person.reportsTo) ?? []
      list.push(person)
      byManager.set(person.reportsTo, list)
    } else roots.push(person)
  }
  const seen = new Set<string>()
  const node = (person: AgentSummary): OrgNode => {
    seen.add(person.id)
    const children = (byManager.get(person.id) ?? [])
      .filter((c) => !seen.has(c.id))
      .map(node)
    return {
      person,
      children,
      size: children.reduce((n, c) => n + 1 + c.size, 0),
    }
  }
  return roots.map(node)
}

type Row = { node: OrgNode; depth: number; parent?: string }

function flatten(
  nodes: OrgNode[],
  collapsed: Set<string>,
  depth = 0,
  parent?: string
): Row[] {
  const rows: Row[] = []
  for (const node of nodes) {
    rows.push({ node, depth, parent })
    if (node.children.length && !collapsed.has(node.person.id)) {
      rows.push(...flatten(node.children, collapsed, depth + 1, node.person.id))
    }
  }
  return rows
}

const MIN_ZOOM = 0.4
const MAX_ZOOM = 1.6
const clampZoom = (z: number) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100))

/**
 * The reporting hierarchy of agents and humans as a top-down chart: one card per person with
 * avatar, name, role and state, lines to the direct reports and a toggle that folds a subtree.
 * The chart pans by dragging or scrolling and zooms with the buttons or Ctrl + wheel. It is a
 * tree for assistive technology: ↑ ↓ move in reading order, → opens or goes to the first report,
 * ← folds or goes to the manager, Home and End jump, Enter opens the person's link (or selects),
 * Space selects. Narrower than about 42rem (its own width), the same tree shows as an indented
 * list.
 */
export function OrgChart({
  people,
  selected: controlled,
  defaultSelected,
  onSelect,
  defaultCollapsed = [],
  height = "32rem",
  locale,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  /** Agents and humans; the hierarchy comes from `reportsTo`. */
  people: AgentSummary[]
  /** The selected person's id (controlled). */
  selected?: string
  /** The person selected at first when `selected` is not set. */
  defaultSelected?: string
  /** Called with the id on click, Space, or Enter on a person without a link. */
  onSelect?: (id: string) => void
  /** Ids of the people whose reports start folded. */
  defaultCollapsed?: string[]
  /** The height of the chart viewport (CSS length). */
  height?: string
  /** BCP 47 locale of the zoom percentage; default "en-US". */
  locale?: string
  labels?: Partial<OrgChartLabels>
  /** A framework link (e.g. Next.js `Link`) for the names; defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...ORG_CHART_LABELS, ...custom }
  const status = { ...AGENT_STATUS_LABELS, ...labels.status }
  const tree = React.useMemo(() => buildTree(people), [people])
  const [collapsed, setCollapsed] = React.useState(
    () => new Set(defaultCollapsed)
  )
  const [own, setOwn] = React.useState(defaultSelected)
  const selected = controlled ?? own
  const rows = flatten(tree, collapsed)
  const [focusedId, setFocused] = React.useState<string | undefined>(
    selected ?? rows[0]?.node.person.id
  )
  const focused = rows.some((r) => r.node.person.id === focusedId)
    ? focusedId
    : rows[0]?.node.person.id
  const [zoom, setZoom] = React.useState(1)
  const items = React.useRef(new Map<string, HTMLElement>())
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const drag = React.useRef<{
    x: number
    y: number
    left: number
    top: number
    moved: boolean
  } | null>(null)

  const register = (key: string) => (element: HTMLElement | null) => {
    if (element) items.current.set(key, element)
    else items.current.delete(key)
  }

  function focus(id: string | undefined) {
    if (!id) return
    setFocused(id)
    // Both views keep a node; the hidden one ignores focus().
    items.current.get(`chart:${id}`)?.focus({ preventScroll: false })
    items.current.get(`list:${id}`)?.focus()
  }

  function select(id: string) {
    setOwn(id)
    onSelect?.(id)
  }

  function toggle(id: string, value?: boolean) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (value ?? !next.has(id)) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function keyDown(event: React.KeyboardEvent, view: "chart" | "list") {
    const index = rows.findIndex((r) => r.node.person.id === focused)
    if (index < 0) return
    const { node, parent } = rows[index]
    const id = node.person.id
    const hasReports = node.children.length > 0
    const open = hasReports && !collapsed.has(id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => focus(rows[index + 1]?.node.person.id),
      ArrowUp: () => focus(rows[index - 1]?.node.person.id),
      Home: () => focus(rows[0]?.node.person.id),
      End: () => focus(rows[rows.length - 1]?.node.person.id),
      ArrowRight: () =>
        hasReports && !open
          ? toggle(id, false)
          : open && focus(node.children[0]?.person.id),
      ArrowLeft: () => (open ? toggle(id, true) : focus(parent)),
      Enter: () => {
        const link = items.current
          .get(`${view}:${id}`)
          ?.querySelector<HTMLElement>("[data-org-link]")
        if (link && !onSelect) link.click()
        else select(id)
      },
      " ": () => select(id),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    event.stopPropagation()
    action()
  }

  // Ctrl/⌘ + wheel zooms; the listener must be non-passive to stop the page zoom.
  const viewportRef = React.useCallback((element: HTMLDivElement | null) => {
    viewport.current = element
    if (!element) return
    element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      setZoom((z) => clampZoom(z * (event.deltaY < 0 ? 1.1 : 1 / 1.1)))
    }
    element.addEventListener("wheel", wheel, { passive: false })
    return () => element.removeEventListener("wheel", wheel)
  }, [])

  function reset() {
    setZoom(1)
    const element = viewport.current
    if (element) {
      // After the zoom applies.
      requestAnimationFrame(() => {
        element.scrollTo({
          left: (element.scrollWidth - element.clientWidth) / 2,
          top: 0,
        })
      })
    }
  }

  const allIds = rows.length
    ? tree.flatMap(function ids(n): string[] {
        return n.children.length
          ? [n.person.id, ...n.children.flatMap(ids)]
          : []
      })
    : []

  if (people.length === 0) {
    return (
      <p
        data-slot="org-chart"
        className={cn("py-6 text-sm text-muted-foreground", className)}
      >
        {labels.empty}
      </p>
    )
  }

  function card(node: OrgNode) {
    const person = node.person
    const human = person.kind === "human"
    return (
      <div
        data-card
        className={cn(
          "flex w-52 flex-col gap-2 rounded-xl border bg-card p-3 text-left text-card-foreground shadow-xs transition-colors",
          person.id === selected && "border-primary bg-accent"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <AgentAvatar agent={person} />
          <div className="flex min-w-0 flex-col leading-tight">
            {person.href ? (
              <LinkAs
                href={person.href}
                data-org-link
                tabIndex={-1}
                onClick={(event: React.MouseEvent) => event.stopPropagation()}
                className="truncate text-sm font-medium underline-offset-4 hover:underline"
              >
                {person.name}
              </LinkAs>
            ) : (
              <span className="truncate text-sm font-medium">
                {person.name}
              </span>
            )}
            <span className="truncate text-xs text-muted-foreground">
              {person.role}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {human ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <UserIcon aria-hidden className="size-3.5" />
              {labels.human}
            </span>
          ) : (
            <AgentStatusBadge status={person.status} labels={status} />
          )}
          {person.model && (
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              {person.model}
            </span>
          )}
        </div>
      </div>
    )
  }

  // Render functions, not components: nodes keep their identity (and focus) across renders.
  function chartNode(
    node: OrgNode,
    depth: number,
    index: number,
    count: number
  ): React.ReactNode {
    const id = node.person.id
    const hasReports = node.children.length > 0
    const open = hasReports && !collapsed.has(id)
    const first = index === 0
    const last = index === count - 1
    const only = count === 1
    return (
      <li
        key={id}
        ref={register(`chart:${id}`)}
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={hasReports ? open : undefined}
        aria-selected={id === selected}
        aria-label={`${node.person.name}, ${node.person.role}`}
        tabIndex={id === focused ? 0 : -1}
        onFocus={(event) => {
          if (event.target === event.currentTarget) setFocused(id)
        }}
        onKeyDown={(event) => keyDown(event, "chart")}
        onClick={(event) => {
          event.stopPropagation()
          setFocused(id)
          select(id)
        }}
        className={cn(
          "relative flex cursor-default flex-col items-center px-2 outline-none select-none",
          "[&:focus-visible>[data-card]]:ring-3 [&:focus-visible>[data-card]]:ring-ring/50",
          depth > 0 &&
            !only && [
              "pt-5",
              // Half of the horizontal line on each side, the right half carries the drop.
              "before:absolute before:top-0 before:right-1/2 before:h-5 before:w-1/2 before:border-border",
              "after:absolute after:top-0 after:left-1/2 after:h-5 after:w-1/2 after:border-border",
              first
                ? "after:rounded-tl-md after:border-t after:border-l"
                : last
                  ? "before:rounded-tr-md before:border-t before:border-r"
                  : "before:border-t after:border-t after:border-l",
            ]
        )}
      >
        {card(node)}
        {hasReports && (
          <span
            aria-hidden
            title={labels.reports.replace("{n}", String(node.children.length))}
            onClick={(event) => {
              event.stopPropagation()
              toggle(id)
            }}
            className="relative z-10 -mt-2.5 inline-flex h-5 cursor-pointer items-center gap-0.5 rounded-full border bg-background px-1.5 text-[11px] text-muted-foreground tabular-nums hover:text-foreground"
          >
            <ChevronRightIcon
              className={cn("size-3 transition-transform", open && "rotate-90")}
            />
            {open ? node.children.length : `+${node.size}`}
          </span>
        )}
        {open && (
          <ul
            role="group"
            className="relative flex pt-5 before:absolute before:top-0 before:left-1/2 before:h-5 before:border-l before:border-border"
          >
            {node.children.map((child, i) =>
              chartNode(child, depth + 1, i, node.children.length)
            )}
          </ul>
        )}
      </li>
    )
  }

  return (
    <div
      data-slot="org-chart"
      className={cn("@container flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(new Set())}
        >
          <ChevronsUpDownIcon />
          {labels.expandAll}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(new Set(allIds))}
        >
          <ChevronsDownUpIcon />
          {labels.collapseAll}
        </Button>
        <div className="ml-auto hidden items-center gap-1 @2xl:flex">
          <span className="mr-2 text-xs text-muted-foreground">
            {labels.hint}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.zoomOut}
            title={labels.zoomOut}
            disabled={zoom <= MIN_ZOOM}
            onClick={() => setZoom((z) => clampZoom(z - 0.1))}
          >
            <MinusIcon />
          </Button>
          <output
            aria-live="polite"
            className="w-12 text-center text-xs text-muted-foreground tabular-nums"
          >
            {new Intl.NumberFormat(locale ?? "en-US", {
              style: "percent",
            }).format(zoom)}
          </output>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.zoomIn}
            title={labels.zoomIn}
            disabled={zoom >= MAX_ZOOM}
            onClick={() => setZoom((z) => clampZoom(z + 0.1))}
          >
            <PlusIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.reset}
            title={labels.reset}
            onClick={reset}
          >
            <RotateCcwIcon />
          </Button>
        </div>
      </div>

      {/* Wide: the chart. */}
      <div
        ref={viewportRef}
        style={{ height }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return
          const element = event.currentTarget
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            left: element.scrollLeft,
            top: element.scrollTop,
            moved: false,
          }
        }}
        onPointerMove={(event) => {
          const d = drag.current
          if (!d) return
          const dx = event.clientX - d.x
          const dy = event.clientY - d.y
          if (!d.moved && Math.hypot(dx, dy) < 4) return
          d.moved = true
          event.currentTarget.scrollLeft = d.left - dx
          event.currentTarget.scrollTop = d.top - dy
        }}
        onPointerUp={() => {
          // Keep `moved` for the click that follows; clear on the next tick.
          const d = drag.current
          setTimeout(() => {
            if (drag.current === d) drag.current = null
          })
        }}
        onPointerLeave={() => {
          drag.current = null
        }}
        onClickCapture={(event) => {
          if (drag.current?.moved) {
            event.stopPropagation()
            event.preventDefault()
          }
        }}
        className="hidden cursor-grab [scrollbar-width:thin] overflow-auto rounded-xl border bg-muted/30 active:cursor-grabbing @2xl:block"
      >
        <div
          style={{ zoom }}
          className="flex w-max min-w-full justify-center p-6"
        >
          <ul
            role="tree"
            aria-label={labels.label}
            className="flex items-start gap-6"
          >
            {tree.map((node, i) => chartNode(node, 0, i, tree.length))}
          </ul>
        </div>
      </div>

      {/* Narrow: the same tree as an indented list. */}
      <div
        role="tree"
        aria-label={labels.label}
        className="flex flex-col rounded-xl border bg-card p-1 @2xl:hidden"
      >
        {rows.map(({ node, depth }) => {
          const person = node.person
          const id = person.id
          const hasReports = node.children.length > 0
          const open = hasReports && !collapsed.has(id)
          const meta = AGENT_STATUS[person.status]
          const Icon = meta.icon
          return (
            <div
              key={id}
              ref={register(`list:${id}`)}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={hasReports ? open : undefined}
              aria-selected={id === selected}
              tabIndex={id === focused ? 0 : -1}
              onFocus={() => setFocused(id)}
              onKeyDown={(event) => keyDown(event, "list")}
              onClick={() => {
                if (hasReports) toggle(id)
                setFocused(id)
                select(id)
              }}
              style={{ paddingLeft: depth * 16 + 4 }}
              className={cn(
                "flex min-h-11 cursor-default items-center gap-2 rounded-lg py-1.5 pr-2 outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                id === selected && "bg-muted"
              )}
            >
              <ChevronRightIcon
                aria-hidden
                className={cn(
                  "size-3.5 shrink-0 text-muted-foreground transition-transform",
                  !hasReports && "invisible",
                  open && "rotate-90"
                )}
              />
              <AgentAvatar agent={person} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                {person.href ? (
                  <LinkAs
                    href={person.href}
                    data-org-link
                    tabIndex={-1}
                    onClick={(event: React.MouseEvent) =>
                      event.stopPropagation()
                    }
                    className="truncate text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {person.name}
                  </LinkAs>
                ) : (
                  <span className="truncate text-sm font-medium">
                    {person.name}
                  </span>
                )}
                <span className="truncate text-xs text-muted-foreground">
                  {person.role}
                </span>
              </span>
              {person.kind === "human" ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <UserIcon aria-hidden className="size-3.5" />
                  <span className="hidden @xs:inline">{labels.human}</span>
                </span>
              ) : (
                <span
                  className="inline-flex max-w-[45%] shrink-0 items-center gap-1 text-xs text-muted-foreground"
                  title={status[person.status]}
                >
                  <Icon
                    aria-hidden
                    className={cn("size-3.5 shrink-0", TONE_TEXT[meta.tone])}
                  />
                  <span className="truncate">{status[person.status]}</span>
                </span>
              )}
              {hasReports && !open && (
                <span className="shrink-0 rounded-full bg-muted px-1.5 text-[11px] text-muted-foreground tabular-nums">
                  +{node.size}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
