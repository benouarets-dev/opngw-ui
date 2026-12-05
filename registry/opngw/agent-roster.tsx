"use client"

import {
  LayoutGridIcon,
  ListIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  AGENT_STATUS_LABELS,
  AgentAvatar,
  type AgentStatus,
  type AgentStatusLabels,
  AgentStatusBadge,
  type AgentSummary,
  budgetTone,
  formatCost,
  formatRelative,
} from "@/components/opngw/agent-avatar"
import {
  AGENT_CARD_LABELS,
  AgentCard,
  type AgentCardLabels,
} from "@/components/opngw/agent-card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

/** The texts of the roster. */
export interface AgentRosterLabels {
  label: string
  search: string
  status: string
  allStatuses: string
  view: string
  grid: string
  list: string
  /** `{n}` agents selected. */
  selected: string
  selectAll: string
  /** Accessible name of a row's checkbox: `{name}`. */
  select: string
  pause: string
  resume: string
  clear: string
  /** No agent matches the search and filter. */
  empty: string
  /** Column headings of the list view. */
  name: string
  model: string
  task: string
  spend: string
  lastRun: string
  /** Announced after a bulk action: `{n}`. */
  paused: string
  resumed: string
  /** Shown after the count of shown agents: `{shown}`, `{total}`. */
  count: string
  statuses?: Partial<AgentStatusLabels>
  card?: Partial<AgentCardLabels>
}

export const AGENT_ROSTER_LABELS: AgentRosterLabels = {
  label: "Agents",
  search: "Search agents",
  status: "Status",
  allStatuses: "All statuses",
  view: "View",
  grid: "Grid",
  list: "List",
  selected: "{n} selected",
  selectAll: "Select all shown agents",
  select: "Select {name}",
  pause: "Pause",
  resume: "Resume",
  clear: "Clear selection",
  empty: "No agent matches.",
  name: "Agent",
  model: "Model",
  task: "Current task",
  spend: "Spend",
  lastRun: "Last run",
  paused: "{n} agents paused",
  resumed: "{n} agents resumed",
  count: "{shown} of {total}",
  statuses: undefined,
  card: undefined,
}

const STATUSES: AgentStatus[] = [
  "working",
  "waiting",
  "idle",
  "paused",
  "error",
]

/**
 * The company's agents as cards or a list: search by name, role or model, filter by state,
 * select with checkboxes and pause or resume the selection at once. The list view turns into
 * stacked rows in narrow containers. Pausing and resuming go to `onPause` / `onResume` with the
 * ids; the caller updates `agents`.
 */
export function AgentRoster({
  agents,
  now,
  onPause,
  onResume,
  view: viewProp,
  defaultView = "grid",
  onViewChange,
  locale,
  labels: custom,
  linkAs,
  className,
}: {
  agents: AgentSummary[]
  /** The reference time of "5 min ago". */
  now: string
  /** Called with the ids to pause; without it the pause actions are hidden. */
  onPause?: (ids: string[]) => void
  /** Called with the ids to resume; without it the resume actions are hidden. */
  onResume?: (ids: string[]) => void
  view?: "grid" | "list"
  defaultView?: "grid" | "list"
  onViewChange?: (view: "grid" | "list") => void
  /** For money and times; defaults to "en-US". */
  locale?: string
  labels?: Partial<AgentRosterLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...AGENT_ROSTER_LABELS, ...custom }
  const statusLabels = { ...AGENT_STATUS_LABELS, ...labels.statuses }
  const cardLabels = {
    ...AGENT_CARD_LABELS,
    ...labels.card,
    status: statusLabels,
  }
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<AgentStatus | "">("")
  const [selected, setSelected] = React.useState<string[]>([])
  const [innerView, setInnerView] = React.useState(defaultView)
  const [announcement, setAnnouncement] = React.useState("")
  const view = viewProp ?? innerView
  const q = query.trim().toLowerCase()
  const shown = agents.filter(
    (a) =>
      (!status || a.status === status) &&
      (!q ||
        [a.name, a.role, a.model ?? ""].some((v) =>
          v.toLowerCase().includes(q)
        ))
  )
  const chosen = selected.filter((id) => agents.some((a) => a.id === id))
  const shownIds = shown.map((a) => a.id)
  const allShown =
    shownIds.length > 0 && shownIds.every((id) => chosen.includes(id))
  const someShown = shownIds.some((id) => chosen.includes(id))
  const toggle = (id: string, on: boolean) =>
    setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)))
  const bulk = (kind: "pause" | "resume") => {
    const ids = chosen.filter((id) => {
      const a = agents.find((x) => x.id === id)
      if (!a || a.kind === "human") return false
      const stopped = a.status === "paused" || a.status === "error"
      return kind === "pause" ? !stopped : stopped
    })
    if (ids.length === 0) return
    if (kind === "pause") onPause?.(ids)
    else onResume?.(ids)
    setAnnouncement(
      (kind === "pause" ? labels.paused : labels.resumed).replace(
        "{n}",
        String(ids.length)
      )
    )
    setSelected([])
  }
  const setView = (next: "grid" | "list") => {
    setInnerView(next)
    onViewChange?.(next)
  }
  const checkbox = (a: AgentSummary) => (
    <Checkbox
      checked={chosen.includes(a.id)}
      onCheckedChange={(on) => toggle(a.id, on)}
      aria-label={labels.select.replace("{name}", a.name)}
      className="mt-0.5"
    />
  )

  return (
    <section
      data-slot="agent-roster"
      aria-label={labels.label}
      className={cn("@container flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-full @lg:w-64">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
          />
        </InputGroup>
        <NativeSelect
          value={status}
          onChange={(e) => setStatus(e.target.value as AgentStatus | "")}
          aria-label={labels.status}
          className="min-w-0 flex-1 @lg:w-48 @lg:flex-none"
        >
          <NativeSelectOption value="">{labels.allStatuses}</NativeSelectOption>
          {STATUSES.map((s) => (
            <NativeSelectOption key={s} value={s}>
              {statusLabels[s]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <span className="text-xs text-muted-foreground tabular-nums @lg:ml-auto">
          {labels.count
            .replace("{shown}", String(shown.length))
            .replace("{total}", String(agents.length))}
        </span>
        <ToggleGroup
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0] as "grid" | "list")}
          aria-label={labels.view}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem
            value="grid"
            aria-label={labels.grid}
            title={labels.grid}
          >
            <LayoutGridIcon />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label={labels.list}
            title={labels.list}
          >
            <ListIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {(onPause || onResume) && (
        <div
          className={cn(
            "flex min-h-10 flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-sm",
            chosen.length === 0 && "bg-muted/30"
          )}
        >
          <Checkbox
            checked={allShown}
            indeterminate={!allShown && someShown}
            onCheckedChange={(on) =>
              setSelected((s) =>
                on
                  ? [...new Set([...s, ...shownIds])]
                  : s.filter((id) => !shownIds.includes(id))
              )
            }
            aria-label={labels.selectAll}
          />
          <span className="text-muted-foreground tabular-nums">
            {labels.selected.replace("{n}", String(chosen.length))}
          </span>
          {chosen.length > 0 && (
            <div className="ml-auto flex flex-wrap items-center gap-1">
              {onPause && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => bulk("pause")}
                >
                  <PauseIcon />
                  {labels.pause}
                </Button>
              )}
              {onResume && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => bulk("resume")}
                >
                  <PlayIcon />
                  {labels.resume}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.clear}
                title={labels.clear}
                onClick={() => setSelected([])}
              >
                <XIcon />
              </Button>
            </div>
          )}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : view === "grid" ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
          {shown.map((a) => (
            <li key={a.id} className="flex">
              <AgentCard
                agent={a}
                now={now}
                locale={locale}
                linkAs={linkAs}
                labels={cardLabels}
                selection={onPause || onResume ? checkbox(a) : undefined}
                onPause={onPause ? (id) => onPause([id]) : undefined}
                onResume={onResume ? (id) => onResume([id]) : undefined}
                className="w-full"
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <div
            aria-hidden
            className="hidden grid-cols-[1.5rem_minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,2fr)_7rem_6rem] gap-3 border-b bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground @4xl:grid"
          >
            <span />
            <span>{labels.name}</span>
            <span>{labels.status}</span>
            <span>{labels.model}</span>
            <span>{labels.task}</span>
            <span className="text-right">{labels.spend}</span>
            <span className="text-right">{labels.lastRun}</span>
          </div>
          <ul className="divide-y">
            {shown.map((a) => (
              <ListRow
                key={a.id}
                agent={a}
                now={now}
                locale={locale}
                labels={labels}
                statusLabels={statusLabels}
                linkAs={linkAs}
                selection={onPause || onResume ? checkbox(a) : <span />}
              />
            ))}
          </ul>
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

function ListRow({
  agent: a,
  now,
  locale,
  labels,
  statusLabels,
  selection,
  linkAs: LinkAs = "a",
}: {
  agent: AgentSummary
  now: string
  locale?: string
  labels: AgentRosterLabels
  statusLabels: AgentStatusLabels
  selection: React.ReactNode
  linkAs?: React.ElementType
}) {
  const currency = a.currency ?? "EUR"
  const tone = budgetTone(a.spend ?? 0, a.budget)
  return (
    <li className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-3 py-2.5 text-sm @4xl:grid-cols-[1.5rem_minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,2fr)_7rem_6rem]">
      <span className="flex items-center">{selection}</span>
      <span className="flex min-w-0 items-center gap-2">
        <AgentAvatar agent={a} size="sm" />
        <span className="flex min-w-0 flex-col leading-tight">
          {a.href ? (
            <LinkAs
              href={a.href}
              className="truncate rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {a.name}
            </LinkAs>
          ) : (
            <span className="truncate font-medium">{a.name}</span>
          )}
          <span className="truncate text-xs text-muted-foreground">
            {a.role}
          </span>
        </span>
      </span>
      <span className="justify-self-end @4xl:justify-self-start">
        <AgentStatusBadge status={a.status} labels={statusLabels} />
      </span>
      <span className="col-start-2 truncate font-mono text-xs text-muted-foreground @4xl:col-start-auto">
        <span className="sr-only">{labels.model}: </span>
        {a.model ?? "–"}
      </span>
      <span className="col-span-2 col-start-2 truncate text-muted-foreground @4xl:col-span-1 @4xl:col-start-auto">
        <span className="sr-only">{labels.task}: </span>
        {a.status === "error" && a.error ? (
          <span className="text-destructive">{a.error}</span>
        ) : a.currentTask ? (
          <>
            {a.currentTask.key && (
              <span className="mr-1.5 font-mono text-xs">
                {a.currentTask.key}
              </span>
            )}
            <span className="text-foreground">{a.currentTask.title}</span>
          </>
        ) : (
          "–"
        )}
      </span>
      <span
        className={cn(
          "col-start-2 text-xs tabular-nums @4xl:col-start-auto @4xl:text-right @4xl:text-sm",
          tone === "danger" && "text-destructive",
          tone === "warning" && "text-warning"
        )}
      >
        <span className="sr-only">{labels.spend}: </span>
        {a.spend !== undefined ? formatCost(a.spend, currency, locale) : "–"}
        {a.budget ? (
          <span className="text-muted-foreground">
            {" / "}
            {formatCost(a.budget, currency, locale)}
          </span>
        ) : null}
      </span>
      <span className="justify-self-end text-xs text-muted-foreground tabular-nums @4xl:text-right">
        <span className="sr-only">{labels.lastRun}: </span>
        {a.lastRunAt ? formatRelative(a.lastRunAt, now, locale) : "–"}
      </span>
    </li>
  )
}
