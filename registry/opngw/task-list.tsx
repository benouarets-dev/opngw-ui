"use client"

import {
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleIcon,
  FlagIcon,
  ListTodoIcon,
  PlusIcon,
  SunIcon,
  Trash2Icon,
  CircleCheckIcon,
} from "lucide-react"
import * as React from "react"

import {
  addDays,
  dateKey,
  type GwTask,
  type GwTaskList,
  itemColor,
} from "@/components/opngw/groupware-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface TaskListLabels {
  tasks: string
  today: string
  upcoming: string
  all: string
  lists: string
  add: string
  addPlaceholder: string
  addSubtask: string
  due: string
  priority: string
  priorities: Record<"0" | "1" | "5" | "9", string>
  complete: string
  reopen: string
  delete: string
  expand: string
  collapse: string
  overdue: string
  showCompleted: string
  hideCompleted: string
  empty: string
  todayEmpty: string
  subtasks: string
  completed: string
  loading: string
}

export const TASK_LIST_LABELS: TaskListLabels = {
  tasks: "Tasks",
  today: "Today",
  upcoming: "Upcoming",
  all: "All tasks",
  lists: "Lists",
  add: "Add task",
  addPlaceholder: "Add a task, press Enter",
  addSubtask: "Add subtask",
  due: "Due date",
  priority: "Priority",
  priorities: { "0": "No priority", "1": "High", "5": "Medium", "9": "Low" },
  complete: "Mark {title} complete",
  reopen: "Mark {title} not complete",
  delete: "Delete {title}",
  expand: "Show subtasks",
  collapse: "Hide subtasks",
  overdue: "Overdue",
  showCompleted: "Show completed ({count})",
  hideCompleted: "Hide completed",
  empty: "No tasks here.",
  todayEmpty: "Nothing due today. Enjoy.",
  subtasks: "{done}/{count}",
  completed: "{title} completed",
  loading: "Loading tasks",
}

const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))

const PRIORITY_COLOR: Record<string, string> = {
  "1": "text-red-500",
  "5": "text-amber-500",
  "9": "text-sky-500",
}
const bucket = (p?: number) => (!p ? "0" : p <= 4 ? "1" : p === 5 ? "5" : "9")

/**
 * Tasks (VTODO): lists with colours, Today (due or overdue), Upcoming (next seven days, by day)
 * and per-list views, quick add with due date and priority, completion, subtasks (collapsible,
 * with progress) and a "show completed" fold. Controlled through `tasks` / `onTasksChange`.
 */
export function TaskList({
  lists,
  tasks,
  onTasksChange,
  view: viewProp,
  defaultView = "today",
  onViewChange,
  showSidebar = true,
  locale,
  today: todayProp,
  loading = false,
  labels: custom,
  className,
}: {
  lists: GwTaskList[]
  tasks: GwTask[]
  onTasksChange: (tasks: GwTask[]) => void
  /** `today`, `upcoming`, `all` or `list:<id>`. */
  view?: string
  defaultView?: string
  onViewChange?: (view: string) => void
  showSidebar?: boolean
  locale?: string
  /** `YYYY-MM-DD`; the local date by default. */
  today?: string
  /** Skeleton rows in place of the tasks while they load; lists and the add form stay. */
  loading?: boolean
  labels?: Partial<TaskListLabels>
  className?: string
}) {
  const labels = {
    ...TASK_LIST_LABELS,
    ...custom,
    priorities: { ...TASK_LIST_LABELS.priorities, ...custom?.priorities },
  }
  const [viewState, setViewState] = React.useState(defaultView)
  const view = viewProp ?? viewState
  const [title, setTitle] = React.useState("")
  const [due, setDue] = React.useState("")
  const [priority, setPriority] = React.useState("0")
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set())
  const [showDone, setShowDone] = React.useState(false)
  const [adding, setAdding] = React.useState<string>()
  const [announce, setAnnounce] = React.useState("")
  const today = todayProp ?? dateKey(new Date())
  const setView = (v: string) => {
    setViewState(v)
    onViewChange?.(v)
  }
  const day = (t: GwTask) => t.due?.slice(0, 10)
  const top = tasks.filter((t) => !t.parentId)
  const subtasks = (id: string) => tasks.filter((t) => t.parentId === id)
  const in7 = dateKey(addDays(new Date(`${today}T00:00`), 7))
  const matches = (t: GwTask) =>
    view === "today"
      ? !!day(t) && day(t)! <= today
      : view === "upcoming"
        ? !!day(t) && day(t)! > today && day(t)! <= in7
        : view === "all"
          ? true
          : t.listId === view.slice(5)
  const shown = top.filter(matches)
  const open = shown.filter((t) => !t.completed)
  const done = shown.filter((t) => t.completed)
  const listId = view.startsWith("list:") ? view.slice(5) : lists[0]?.id
  const update = (id: string, patch: Partial<GwTask>) =>
    onTasksChange(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const add = (parentId?: string) => {
    const text = title.trim()
    if (!text) return
    const parent = tasks.find((t) => t.id === parentId)
    onTasksChange([
      ...tasks,
      {
        id: `task-${Math.random().toString(36).slice(2, 10)}`,
        listId: parent?.listId ?? listId ?? "default",
        title: text,
        due: parentId
          ? undefined
          : due || (view === "today" ? today : undefined),
        priority: Number(priority) || undefined,
        parentId,
      },
    ])
    setTitle("")
    setDue("")
    setPriority("0")
  }
  const count = (v: string) =>
    top.filter(
      (t) =>
        !t.completed &&
        (v === "today"
          ? !!day(t) && day(t)! <= today
          : v === "upcoming"
            ? !!day(t) && day(t)! > today && day(t)! <= in7
            : v === "all"
              ? true
              : t.listId === v.slice(5))
    ).length
  const fmtDue = (d: string) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(new Date(`${d}T00:00`))

  const row = (t: GwTask, depth = 0): React.ReactNode => {
    const subs = subtasks(t.id)
    const isOpen = !collapsed.has(t.id)
    const list = lists.findIndex((l) => l.id === t.listId)
    const overdue = !t.completed && day(t) && day(t)! < today
    return (
      <li key={t.id} className="flex flex-col">
        <div
          className={cn(
            "group/task flex items-center gap-2 rounded-md py-1.5 pr-2 hover:bg-muted/60"
          )}
          style={{ paddingLeft: 8 + depth * 24 }}
        >
          {subs.length ? (
            <button
              type="button"
              aria-label={isOpen ? labels.collapse : labels.expand}
              aria-expanded={isOpen}
              onClick={() =>
                setCollapsed((c) => {
                  const n = new Set(c)
                  if (n.has(t.id)) n.delete(t.id)
                  else n.add(t.id)
                  return n
                })
              }
              className="grid size-5 place-items-center text-muted-foreground"
            >
              {isOpen ? (
                <ChevronDownIcon className="size-3.5" />
              ) : (
                <ChevronRightIcon className="size-3.5" />
              )}
            </button>
          ) : (
            <span className="w-5" />
          )}
          <button
            type="button"
            role="checkbox"
            aria-checked={!!t.completed}
            aria-label={fill(t.completed ? labels.reopen : labels.complete, {
              title: t.title,
            })}
            onClick={() => {
              update(t.id, {
                completed: t.completed ? undefined : new Date().toISOString(),
              })
              if (!t.completed)
                setAnnounce(fill(labels.completed, { title: t.title }))
            }}
            className={cn(
              "shrink-0",
              t.completed
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.completed ? (
              <CircleCheckIcon className="size-5" />
            ) : (
              <CircleIcon className="size-5" />
            )}
          </button>
          <span className="flex min-w-0 flex-1 flex-col">
            <span
              className={cn(
                "truncate text-sm",
                t.completed && "text-muted-foreground line-through"
              )}
            >
              {t.title}
            </span>
            <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {day(t) ? (
                <span
                  className={cn(
                    "flex items-center gap-1",
                    overdue && "text-destructive"
                  )}
                >
                  <CalendarDaysIcon className="size-3" />
                  {overdue ? `${labels.overdue} · ` : ""}
                  {day(t) === today ? labels.today : fmtDue(day(t)!)}
                </span>
              ) : null}
              {subs.length ? (
                <span>
                  {fill(labels.subtasks, {
                    done: subs.filter((s) => s.completed).length,
                    count: subs.length,
                  })}
                </span>
              ) : null}
              {depth === 0 && view !== `list:${t.listId}` && list >= 0 ? (
                <span className="flex items-center gap-1">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: itemColor(lists[list], list) }}
                  />
                  {lists[list].name}
                </span>
              ) : null}
            </span>
          </span>
          {bucket(t.priority) !== "0" ? (
            <FlagIcon
              aria-label={`${labels.priority}: ${labels.priorities[bucket(t.priority) as "1"]}`}
              className={cn(
                "size-3.5 fill-current",
                PRIORITY_COLOR[bucket(t.priority)]
              )}
            />
          ) : null}
          {depth === 0 ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.addSubtask}
              title={labels.addSubtask}
              className="group-hover/task:opacity-100 focus-visible:opacity-100 pointer-fine:opacity-0"
              onClick={() => setAdding(adding === t.id ? undefined : t.id)}
            >
              <PlusIcon />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={fill(labels.delete, { title: t.title })}
            className="group-hover/task:opacity-100 focus-visible:opacity-100 pointer-fine:opacity-0"
            onClick={() =>
              onTasksChange(
                tasks.filter((x) => x.id !== t.id && x.parentId !== t.id)
              )
            }
          >
            <Trash2Icon />
          </Button>
        </div>
        {subs.length && isOpen ? (
          <ul>{subs.map((s) => row(s, depth + 1))}</ul>
        ) : null}
        {adding === t.id ? (
          <form
            className="flex gap-2 py-1"
            style={{ paddingLeft: 8 + (depth + 1) * 24 + 28 }}
            onSubmit={(e) => {
              e.preventDefault()
              add(t.id)
              setAdding(undefined)
            }}
          >
            <Input
              autoFocus
              aria-label={labels.addSubtask}
              placeholder={labels.addSubtask}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8"
            />
          </form>
        ) : null}
      </li>
    )
  }

  const groupedUpcoming = () => {
    const days = [...new Set(open.map((t) => day(t)!))].sort()
    return days.map((d) => (
      <section key={d} className="flex flex-col">
        <h3 className="px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">
          {fmtDue(d)}
        </h3>
        <ul>{open.filter((t) => day(t) === d).map((t) => row(t))}</ul>
      </section>
    ))
  }

  const navItem = (id: string, name: string, icon: React.ReactNode) => (
    <li key={id}>
      <button
        type="button"
        aria-current={view === id ? "page" : undefined}
        onClick={() => setView(id)}
        className={cn(
          "flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm",
          view === id ? "bg-accent font-medium" : "hover:bg-muted"
        )}
      >
        {icon}
        <span className="flex-1 truncate">{name}</span>
        {count(id) ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {count(id)}
          </span>
        ) : null}
      </button>
    </li>
  )
  const heading =
    view === "today"
      ? labels.today
      : view === "upcoming"
        ? labels.upcoming
        : view === "all"
          ? labels.all
          : (lists.find((l) => `list:${l.id}` === view)?.name ?? labels.tasks)

  return (
    <div className={cn("flex min-h-0", className)}>
      {showSidebar ? (
        <nav
          aria-label={labels.tasks}
          className="hidden w-56 shrink-0 flex-col gap-4 border-r p-3 md:flex"
        >
          <ul className="flex flex-col gap-0.5">
            {navItem(
              "today",
              labels.today,
              <SunIcon className="size-4 text-amber-500" />
            )}
            {navItem(
              "upcoming",
              labels.upcoming,
              <CalendarDaysIcon className="size-4 text-muted-foreground" />
            )}
            {navItem(
              "all",
              labels.all,
              <ListTodoIcon className="size-4 text-muted-foreground" />
            )}
          </ul>
          <section className="flex flex-col gap-1">
            <h3 className="px-2 text-xs font-medium text-muted-foreground">
              {labels.lists}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {lists.map((l, i) =>
                navItem(
                  `list:${l.id}`,
                  l.name,
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: itemColor(l, i) }}
                  />
                )
              )}
            </ul>
          </section>
        </nav>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col gap-3 border-b p-4">
          <h2 className="text-lg font-semibold">{heading}</h2>
          {showSidebar ? null : (
            <select
              aria-label={labels.lists}
              value={view}
              onChange={(e) => setView(e.target.value)}
              className="h-8 w-fit rounded-lg border bg-transparent px-2 text-sm md:hidden"
            >
              <option value="today">{labels.today}</option>
              <option value="upcoming">{labels.upcoming}</option>
              <option value="all">{labels.all}</option>
              {lists.map((l) => (
                <option key={l.id} value={`list:${l.id}`}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              add()
            }}
          >
            <Input
              aria-label={labels.add}
              placeholder={labels.addPlaceholder}
              value={adding ? "" : title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 min-w-48 flex-1"
            />
            <Input
              type="date"
              aria-label={labels.due}
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="h-9 w-auto"
            />
            <select
              aria-label={labels.priority}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="h-9 rounded-lg border bg-transparent px-2 text-sm dark:bg-input/30"
            >
              {Object.entries(labels.priorities).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <Button type="submit" size="sm" className="h-9">
              <PlusIcon /> {labels.add}
            </Button>
          </form>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {loading ? (
            <ul role="status">
              <li className="sr-only">{labels.loading}</li>
              {[0, 1, 2, 3, 4].map((i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 py-1.5 pr-2 pl-2"
                >
                  <span className="w-5" />
                  <Skeleton className="size-5 shrink-0 rounded-full" />
                  <span className="flex flex-1 flex-col gap-1.5 py-0.5">
                    <Skeleton
                      className={cn(
                        "h-3.5",
                        ["w-2/3", "w-1/2", "w-3/5"][i % 3]
                      )}
                    />
                    <Skeleton className={cn("h-3", i % 2 ? "w-16" : "w-28")} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {loading ? null : open.length === 0 && !done.length ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              {view === "today" ? labels.todayEmpty : labels.empty}
            </p>
          ) : null}
          {loading ? null : view === "upcoming" ? (
            groupedUpcoming()
          ) : (
            <ul>{open.map((t) => row(t))}</ul>
          )}
          {!loading && done.length ? (
            <div className="mt-3 border-t pt-2">
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={showDone}
                onClick={() => setShowDone((s) => !s)}
              >
                {showDone ? <ChevronDownIcon /> : <ChevronRightIcon />}
                {showDone
                  ? labels.hideCompleted
                  : fill(labels.showCompleted, { count: done.length })}
              </Button>
              {showDone ? <ul>{done.map((t) => row(t))}</ul> : null}
            </div>
          ) : null}
        </div>
        <div aria-live="polite" className="sr-only">
          {announce}
        </div>
      </div>
    </div>
  )
}
