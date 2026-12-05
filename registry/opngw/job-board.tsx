"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  KanbanIcon,
  ListFilterIcon,
  ListIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import {
  AssigneeStack,
  BudgetBar,
  JobCard,
  type JobCardLabels,
  jobCardLabels,
  JobPriorityIcon,
  JobStatusBadge,
  TradeTag,
} from "@/components/opngw/job-card"
import {
  fill,
  formatDay,
  type Job,
  JOB_PRIORITIES,
  JOB_STATUSES,
  type JobPriority,
  type JobStatus,
  money,
  type Resource,
  STATUS_DOTS,
  usePropState,
} from "@/components/opngw/trades"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

export type JobBoardView = "board" | "list"

/** The filters of the board; empty strings mean "all". */
export interface JobFilters {
  query: string
  trade: string
  assignee: string
  priority: JobPriority | ""
  status: JobStatus | ""
}

export const EMPTY_JOB_FILTERS: JobFilters = {
  query: "",
  trade: "",
  assignee: "",
  priority: "",
  status: "",
}

/** The texts of the job board; `card` holds the job card's texts (statuses, trades, …). */
export interface JobBoardLabels {
  label: string
  board: string
  list: string
  search: string
  allTrades: string
  allAssignees: string
  allPriorities: string
  allStatuses: string
  unassigned: string
  add: string
  empty: string
  dropHere: string
  /** `{job}` */
  move: string
  moveTo: string
  /** `{job}`, `{status}` */
  moved: string
  /** `{n}` jobs. */
  count: string
  /** The singular of `count` (`{n}` job), picked by the locale's plural rules. */
  countOne?: string
  number: string
  title: string
  customer: string
  status: string
  priority: string
  team: string
  due: string
  budget: string
  previous: string
  next: string
  /** `{from}`–`{to}` of `{total}`. */
  range: string
  /** The button that holds the filters on narrow widths; `{n}` active filters. */
  filters: string
  /** The column picker that scrolls the board on narrow widths. */
  goToColumn: string
  card?: Partial<JobCardLabels>
}

export const JOB_BOARD_LABELS: JobBoardLabels = {
  label: "Jobs",
  board: "Board",
  list: "List",
  search: "Search jobs…",
  allTrades: "All trades",
  allAssignees: "Everyone",
  allPriorities: "All priorities",
  allStatuses: "All statuses",
  unassigned: "Unassigned",
  add: "New job",
  empty: "No jobs",
  dropHere: "Drop jobs here",
  move: "Move {job}",
  moveTo: "Move to",
  moved: "{job} moved to {status}",
  count: "{n} jobs",
  countOne: "{n} job",
  number: "No.",
  title: "Job",
  customer: "Customer",
  status: "Status",
  priority: "Priority",
  team: "Team",
  due: "Due",
  budget: "Budget",
  previous: "Previous page",
  next: "Next page",
  range: "{from}–{to} of {total}",
  filters: "Filters",
  goToColumn: "Go to column",
  card: undefined,
}

/** Whether a job passes the filters. */
export function matchesJobFilters(job: Job, filters: JobFilters): boolean {
  const q = filters.query.trim().toLowerCase()
  if (
    q &&
    ![
      job.number,
      job.title,
      job.customer.name,
      job.site.street,
      job.site.city,
    ].some((t) => t.toLowerCase().includes(q))
  )
    return false
  if (filters.trade && job.trade !== filters.trade) return false
  if (filters.priority && job.priority !== filters.priority) return false
  if (filters.status && job.status !== filters.status) return false
  if (filters.assignee === "none") return job.assignees.length === 0
  if (filters.assignee && !job.assignees.includes(filters.assignee))
    return false
  return true
}

/**
 * The jobs (Aufträge) of a craft business as a Kanban board along the status pipeline, or as a
 * list with paging. Search, trade, assignee, priority and (in the list) status filters. Cards
 * move by dragging or with their `…` menu (the keyboard path); each move calls `onStatusChange`
 * and is announced. Filters and view are controlled or internal, so they can live in the URL.
 */
export function JobBoard({
  jobs: jobsProp,
  resources = [],
  trades,
  onStatusChange,
  onOpen,
  onAdd,
  view: viewProp,
  defaultView = "board",
  onViewChange,
  filters: filtersProp,
  onFiltersChange,
  pageSize = 10,
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: {
  jobs: Job[]
  /** The team, for avatars and the assignee filter. */
  resources?: Resource[]
  /** Trade keys of the trade filter; by default the trades of `jobs`. */
  trades?: string[]
  onStatusChange?: (job: Job, status: JobStatus) => void
  onOpen?: (job: Job) => void
  /** Shows a New job button; on the board it gets the column's status. */
  onAdd?: (status?: JobStatus) => void
  view?: JobBoardView
  defaultView?: JobBoardView
  onViewChange?: (view: JobBoardView) => void
  filters?: JobFilters
  onFiltersChange?: (filters: JobFilters) => void
  /** Rows per page of the list. */
  pageSize?: number
  locale?: string
  currency?: string
  labels?: Partial<JobBoardLabels>
  className?: string
}) {
  const labels = { ...JOB_BOARD_LABELS, ...custom }
  // A custom plural without its singular keeps the custom text for every count.
  if (custom?.count && !custom.countOne) labels.countOne = undefined
  const card = jobCardLabels(custom?.card)
  const [jobs, setJobs] = usePropState(jobsProp)
  const [viewState, setViewState] = React.useState(defaultView)
  const view = viewProp ?? viewState
  const [filtersState, setFiltersState] = React.useState(EMPTY_JOB_FILTERS)
  const filters = filtersProp ?? filtersState
  const [page, setPage] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<JobStatus | null>(null)
  const boardRef = React.useRef<HTMLDivElement>(null)

  const tradeKeys = trades ?? [...new Set(jobsProp.map((j) => j.trade))]
  const visible = jobs.filter((j) =>
    matchesJobFilters(
      j,
      view === "board" ? { ...filters, status: "" } : filters
    )
  )

  function setFilters(next: Partial<JobFilters>) {
    const merged = { ...filters, ...next }
    setFiltersState(merged)
    setPage(0)
    onFiltersChange?.(merged)
  }

  function move(id: string, status: JobStatus) {
    const job = jobs.find((j) => j.id === id)
    if (!job || job.status === status) return
    setJobs(jobs.map((j) => (j.id === id ? { ...j, status } : j)))
    setAnnouncement(
      fill(labels.moved, { job: job.number, status: card.status[status] })
    )
    onStatusChange?.(job, status)
  }

  const pages = Math.max(1, Math.ceil(visible.length / pageSize))
  const current = Math.min(page, pages - 1)
  const rows = visible.slice(current * pageSize, (current + 1) * pageSize)

  const activeFilters = [
    filters.trade,
    filters.assignee,
    filters.priority,
    view === "list" ? filters.status : "",
  ].filter(Boolean).length
  const filterSelects = (
    <>
      <NativeSelect
        aria-label={labels.allTrades}
        value={filters.trade}
        onChange={(e) => setFilters({ trade: e.target.value })}
      >
        <NativeSelectOption value="">{labels.allTrades}</NativeSelectOption>
        {tradeKeys.map((t) => (
          <NativeSelectOption key={t} value={t}>
            {card.trades[t] ?? t}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label={labels.allAssignees}
        value={filters.assignee}
        onChange={(e) => setFilters({ assignee: e.target.value })}
      >
        <NativeSelectOption value="">{labels.allAssignees}</NativeSelectOption>
        <NativeSelectOption value="none">
          {labels.unassigned}
        </NativeSelectOption>
        {resources
          .filter((r) => r.kind !== "vehicle")
          .map((r) => (
            <NativeSelectOption key={r.id} value={r.id}>
              {r.name}
            </NativeSelectOption>
          ))}
      </NativeSelect>
      <NativeSelect
        aria-label={labels.allPriorities}
        value={filters.priority}
        onChange={(e) =>
          setFilters({ priority: e.target.value as JobPriority | "" })
        }
      >
        <NativeSelectOption value="">{labels.allPriorities}</NativeSelectOption>
        {JOB_PRIORITIES.map((p) => (
          <NativeSelectOption key={p} value={p}>
            {card.priority[p]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {view === "list" && (
        <NativeSelect
          aria-label={labels.allStatuses}
          value={filters.status}
          onChange={(e) =>
            setFilters({ status: e.target.value as JobStatus | "" })
          }
        >
          <NativeSelectOption value="">{labels.allStatuses}</NativeSelectOption>
          {JOB_STATUSES.map((s) => (
            <NativeSelectOption key={s} value={s}>
              {card.status[s]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </>
  )

  return (
    <section
      aria-label={labels.label}
      className={cn("@container flex min-h-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 @2xl:w-56 @2xl:flex-none">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={filters.query}
            onChange={(e) => setFilters({ query: e.target.value })}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <div className="hidden flex-wrap items-center gap-2 @2xl:contents">
          {filterSelects}
        </div>
        <Popover>
          <PopoverTrigger
            render={<Button variant="outline" className="@2xl:hidden" />}
          >
            <ListFilterIcon />
            {labels.filters}
            {activeFilters > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
                {activeFilters}
              </span>
            )}
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="flex w-64 flex-col gap-2 *:w-full"
          >
            {filterSelects}
          </PopoverContent>
        </Popover>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {fill(
              labels.countOne &&
                new Intl.PluralRules(locale ?? "en-US").select(
                  visible.length
                ) === "one"
                ? labels.countOne
                : labels.count,
              { n: visible.length }
            )}
          </span>
          <ToggleGroup
            value={[view]}
            onValueChange={(value: string[]) => {
              const next = value[0] as JobBoardView | undefined
              if (!next) return
              setViewState(next)
              onViewChange?.(next)
            }}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="board" aria-label={labels.board}>
              <KanbanIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label={labels.list}>
              <ListIcon />
            </ToggleGroupItem>
          </ToggleGroup>
          {onAdd && (
            <Button size="sm" onClick={() => onAdd()}>
              <PlusIcon /> {labels.add}
            </Button>
          )}
        </div>
      </div>

      {view === "board" && (
        <NativeSelect
          aria-label={labels.goToColumn}
          defaultValue={JOB_STATUSES[0]}
          onChange={(e) => {
            const status = e.currentTarget.value
            boardRef.current
              ?.querySelector<HTMLElement>(`[data-status="${status}"]`)
              ?.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "start",
              })
          }}
          className="w-full @2xl:hidden"
        >
          {JOB_STATUSES.map((status) => (
            <NativeSelectOption key={status} value={status}>
              {`${card.status[status]} (${visible.filter((j) => j.status === status).length})`}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
      {view === "board" ? (
        <div
          ref={boardRef}
          className="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto pb-2 @2xl:snap-none"
        >
          {JOB_STATUSES.map((status) => {
            const column = visible.filter((j) => j.status === status)
            return (
              <section
                key={status}
                data-status={status}
                aria-label={card.status[status]}
                className={cn(
                  "flex w-[min(16rem,85cqw)] shrink-0 snap-start flex-col rounded-xl bg-muted/50 p-2 transition-colors",
                  over === status &&
                    dragging &&
                    "bg-primary/10 ring-2 ring-primary/40"
                )}
                onDragOver={(e) => {
                  if (!dragging) return
                  e.preventDefault()
                  e.dataTransfer.dropEffect = "move"
                  if (over !== status) setOver(status)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node))
                    setOver(null)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  const id = e.dataTransfer.getData("text/x-job") || dragging
                  if (id) move(id, status)
                  setDragging(null)
                  setOver(null)
                }}
              >
                <header className="flex items-center gap-2 px-1 pb-2">
                  <span
                    className={cn("size-2 rounded-full", STATUS_DOTS[status])}
                    aria-hidden
                  />
                  <h3 className="text-sm font-medium">{card.status[status]}</h3>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {column.length}
                  </span>
                  {onAdd && (
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="ml-auto"
                      aria-label={`${labels.add}: ${card.status[status]}`}
                      onClick={() => onAdd(status)}
                    >
                      <PlusIcon />
                    </Button>
                  )}
                </header>
                <ul className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto">
                  {column.map((job) => (
                    <li
                      key={job.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/x-job", job.id)
                        e.dataTransfer.effectAllowed = "move"
                        setDragging(job.id)
                      }}
                      onDragEnd={() => {
                        setDragging(null)
                        setOver(null)
                      }}
                      className={cn(
                        "cursor-grab active:cursor-grabbing",
                        dragging === job.id && "opacity-50"
                      )}
                    >
                      <JobCard
                        job={job}
                        resources={resources}
                        onOpen={onOpen}
                        compact
                        locale={locale}
                        currency={currency}
                        labels={card}
                        actions={
                          <MoveMenu
                            job={job}
                            labels={labels}
                            statusLabels={card.status}
                            onMove={(s) => move(job.id, s)}
                          />
                        }
                      />
                    </li>
                  ))}
                  {!column.length && (
                    <li className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
                      {labels.dropHere}
                    </li>
                  )}
                </ul>
              </section>
            )
          })}
        </div>
      ) : (
        <>
          {/* Below @2xl the list shows job cards instead of the wide table. */}
          <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto @2xl:hidden">
            {rows.map((job) => (
              <li key={job.id}>
                <JobCard
                  job={job}
                  resources={resources}
                  onOpen={onOpen}
                  compact
                  locale={locale}
                  currency={currency}
                  labels={card}
                />
              </li>
            ))}
            {!rows.length && (
              <li className="rounded-xl border px-3 py-10 text-center text-sm text-muted-foreground">
                {labels.empty}
              </li>
            )}
          </ul>
          <div className="hidden min-h-0 flex-1 overflow-auto rounded-xl border @2xl:block">
            <table className="w-full min-w-[56rem] text-sm">
              <thead className="sticky top-0 bg-muted/80 text-left text-xs text-muted-foreground backdrop-blur">
                <tr>
                  <th className="px-3 py-2 font-medium">{labels.number}</th>
                  <th className="px-3 py-2 font-medium">{labels.title}</th>
                  <th className="px-3 py-2 font-medium">{labels.status}</th>
                  <th className="px-3 py-2 font-medium">{labels.priority}</th>
                  <th className="px-3 py-2 font-medium">{labels.team}</th>
                  <th className="px-3 py-2 font-medium">{labels.due}</th>
                  <th className="w-48 px-3 py-2 font-medium">
                    {labels.budget}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((job) => (
                  <tr key={job.id} className="border-t hover:bg-muted/40">
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {job.number}
                    </td>
                    <td className="px-3 py-2">
                      {onOpen ? (
                        <button
                          type="button"
                          className="text-left font-medium hover:underline focus-visible:underline focus-visible:outline-none"
                          onClick={() => onOpen(job)}
                        >
                          {job.title}
                        </button>
                      ) : (
                        <span className="font-medium">{job.title}</span>
                      )}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {job.customer.name}
                        <TradeTag trade={job.trade} labels={card.trades} />
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <JobStatusBadge
                        status={job.status}
                        labels={card.status}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <JobPriorityIcon
                        priority={job.priority}
                        labels={card.priority}
                        showLabel
                      />
                    </td>
                    <td className="px-3 py-2">
                      <AssigneeStack
                        ids={job.assignees}
                        resources={resources}
                        emptyLabel={labels.unassigned}
                      />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground tabular-nums">
                      {job.due ? formatDay(job.due, locale) : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {job.budget ? (
                        <BudgetBar
                          budget={job.budget}
                          actual={job.actual ?? 0}
                          locale={locale}
                          currency={currency}
                          labels={card}
                        />
                      ) : (
                        <span className="text-muted-foreground">
                          {money(0, locale, currency)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-3 py-10 text-center text-muted-foreground"
                    >
                      {labels.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      {view === "list" && visible.length > pageSize && (
        <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {fill(labels.range, {
              from: current * pageSize + 1,
              to: Math.min((current + 1) * pageSize, visible.length),
              total: visible.length,
            })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  )
}

function MoveMenu({
  job,
  labels,
  statusLabels,
  onMove,
}: {
  job: Job
  labels: JobBoardLabels
  statusLabels: Record<JobStatus, string>
  onMove: (status: JobStatus) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={fill(labels.move, { job: job.number })}
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
          {JOB_STATUSES.filter((s) => s !== job.status).map((s) => (
            <DropdownMenuItem key={s} onClick={() => onMove(s)}>
              <span
                aria-hidden
                className={cn("size-2 rounded-full", STATUS_DOTS[s])}
              />
              {statusLabels[s]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
