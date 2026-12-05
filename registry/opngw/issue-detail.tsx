"use client"

import { ChevronRightIcon, LinkIcon } from "lucide-react"

import {
  EstimateBadge,
  type IssuePriority,
  IssuePriorityIcon,
  IssueLabel,
  type IssueStatusCategory,
  IssueStatusBadge,
  type IssueType,
  IssueTypeIcon,
} from "@/components/opngw/issue-badges"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

type Person = { name: string; email: string }

/** A workflow status the issue can move to. */
export interface IssueStatusOption {
  value: string
  label: string
  category: IssueStatusCategory
}

/** A sub-task or a linked issue. */
export interface IssueReference {
  id: string
  key: string
  title: string
  href: string
  type?: IssueType
  done?: boolean
  /** For links: "blocks", "is blocked by", "relates to". */
  relation?: string
}

/** The issue as its page shows it; dates come formatted. */
export interface IssueDetailData {
  key: string
  title: string
  type: IssueType
  priority: IssuePriority
  status: string
  statusCategory: IssueStatusCategory
  /** The description, rendered by the application (Markdown, rich text). */
  description?: React.ReactNode
  assignee?: Person
  reporter?: Person
  estimate?: number
  sprint?: string
  labels?: string[]
  due?: string
  created?: string
  updated?: string
  epic?: { key: string; name: string; href: string; color?: string }
  project?: { name: string; href: string }
  subtasks?: IssueReference[]
  links?: IssueReference[]
}

/** The texts of the issue detail. */
export interface IssueDetailLabels {
  description: string
  noDescription: string
  subtasks: string
  subtasksDone: string
  links: string
  activity: string
  details: string
  status: string
  assignee: string
  reporter: string
  priority: string
  estimate: string
  sprint: string
  labels: string
  due: string
  created: string
  updated: string
  none: string
  unassigned: string
}

export const ISSUE_DETAIL_LABELS: IssueDetailLabels = {
  description: "Description",
  noDescription: "No description yet.",
  subtasks: "Sub-tasks",
  subtasksDone: "{done} of {total} done",
  links: "Linked issues",
  activity: "Activity",
  details: "Details",
  status: "Status",
  assignee: "Assignee",
  reporter: "Reporter",
  priority: "Priority",
  estimate: "Estimate",
  sprint: "Sprint",
  labels: "Labels",
  due: "Due date",
  created: "Created",
  updated: "Updated",
  none: "None",
  unassigned: "Unassigned",
}

/**
 * An issue's page like in Jira: breadcrumb (project, epic, key), title, description, sub-tasks
 * with a progress bar and checkboxes, linked issues and the activity (`children`, e.g. a
 * `TicketThread` or a comment composer); on the right the details with a status select. The
 * select calls `onStatusChange`, the checkboxes `onSubtaskToggle`; without them they are
 * read-only. `actions` sits next to the title (watch, share, `…`).
 */
export function IssueDetail({
  issue,
  statuses,
  onStatusChange,
  onSubtaskToggle,
  actions,
  children,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  issue: IssueDetailData
  statuses?: IssueStatusOption[]
  onStatusChange?: (status: string) => void
  onSubtaskToggle?: (id: string, done: boolean) => void
  actions?: React.ReactNode
  /** The activity: comments and history. */
  children?: React.ReactNode
  labels?: Partial<IssueDetailLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...ISSUE_DETAIL_LABELS, ...custom }
  const subtasks = issue.subtasks ?? []
  const done = subtasks.filter((s) => s.done).length
  const person = (p?: Person, empty = labels.unassigned) =>
    p ? (
      <span className="flex items-center gap-2">
        <UserAvatar
          name={p.name}
          email={p.email}
          className="size-6 rounded-full [&_[data-slot=avatar-fallback]]:rounded-full [&_[data-slot=avatar-fallback]]:text-[10px]"
        />
        <span className="truncate">{p.name}</span>
      </span>
    ) : (
      <span className="text-muted-foreground">{empty}</span>
    )
  const details: [string, React.ReactNode][] = [
    [labels.assignee, person(issue.assignee)],
    [labels.reporter, person(issue.reporter, labels.none)],
    [
      labels.priority,
      <IssuePriorityIcon key="p" priority={issue.priority} withLabel />,
    ],
    [
      labels.estimate,
      issue.estimate !== undefined ? (
        <EstimateBadge value={issue.estimate} />
      ) : (
        <span className="text-muted-foreground">{labels.none}</span>
      ),
    ],
    [
      labels.sprint,
      issue.sprint ?? (
        <span className="text-muted-foreground">{labels.none}</span>
      ),
    ],
    [
      labels.labels,
      issue.labels?.length ? (
        <span className="flex flex-wrap gap-1">
          {issue.labels.map((l) => (
            <IssueLabel key={l}>{l}</IssueLabel>
          ))}
        </span>
      ) : (
        <span className="text-muted-foreground">{labels.none}</span>
      ),
    ],
    [
      labels.due,
      issue.due ?? <span className="text-muted-foreground">{labels.none}</span>,
    ],
  ]

  return (
    <div
      data-slot="issue-detail"
      className={cn("grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]", className)}
    >
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
          >
            {issue.project && (
              <>
                <LinkAs href={issue.project.href} className="hover:underline">
                  {issue.project.name}
                </LinkAs>
                <ChevronRightIcon aria-hidden className="size-3.5" />
              </>
            )}
            {issue.epic && (
              <>
                <LinkAs
                  href={issue.epic.href}
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <IssueTypeIcon type="epic" />
                  {issue.epic.key}
                </LinkAs>
                <ChevronRightIcon aria-hidden className="size-3.5" />
              </>
            )}
            <span className="inline-flex items-center gap-1 text-foreground">
              <IssueTypeIcon type={issue.type} />
              {issue.key}
            </span>
          </nav>
          <div className="flex flex-wrap items-start gap-3">
            <h1 className="min-w-0 flex-1 text-2xl font-semibold tracking-tight">
              {issue.title}
            </h1>
            {actions && (
              <div className="flex items-center gap-2">{actions}</div>
            )}
          </div>
        </div>

        <section
          aria-labelledby="issue-description"
          className="flex flex-col gap-2"
        >
          <h2 id="issue-description" className="text-sm font-semibold">
            {labels.description}
          </h2>
          {issue.description ? (
            <div className="text-sm leading-relaxed [&_li]:ml-5 [&_ol]:list-decimal [&_p+p]:mt-3 [&_ul]:list-disc">
              {issue.description}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {labels.noDescription}
            </p>
          )}
        </section>

        {subtasks.length > 0 && (
          <section
            aria-labelledby="issue-subtasks"
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-3">
              <h2 id="issue-subtasks" className="text-sm font-semibold">
                {labels.subtasks}
              </h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {labels.subtasksDone
                  .replace("{done}", String(done))
                  .replace("{total}", String(subtasks.length))}
              </span>
              <span
                aria-hidden
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
              >
                <span
                  className="block h-full rounded-full bg-success"
                  style={{ width: `${(done / subtasks.length) * 100}%` }}
                />
              </span>
            </div>
            <ul className="divide-y rounded-lg border">
              {subtasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm"
                >
                  <Checkbox
                    checked={!!task.done}
                    disabled={!onSubtaskToggle}
                    aria-label={`${task.key} ${task.title}`}
                    onCheckedChange={(checked) =>
                      onSubtaskToggle?.(task.id, checked === true)
                    }
                  />
                  <IssueTypeIcon type={task.type ?? "subtask"} />
                  <span
                    className={cn(
                      "shrink-0 text-xs font-medium text-muted-foreground tabular-nums",
                      task.done && "line-through"
                    )}
                  >
                    {task.key}
                  </span>
                  <LinkAs
                    href={task.href}
                    className={cn(
                      "min-w-0 flex-1 truncate hover:underline",
                      task.done && "text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </LinkAs>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(issue.links?.length ?? 0) > 0 && (
          <section
            aria-labelledby="issue-links"
            className="flex flex-col gap-2"
          >
            <h2 id="issue-links" className="text-sm font-semibold">
              {labels.links}
            </h2>
            <ul className="divide-y rounded-lg border">
              {issue.links!.map((link) => (
                <li
                  key={link.id}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm"
                >
                  <LinkIcon
                    aria-hidden
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                  {link.relation && (
                    <span className="w-24 shrink-0 text-xs text-muted-foreground">
                      {link.relation}
                    </span>
                  )}
                  {link.type && <IssueTypeIcon type={link.type} />}
                  <span
                    className={cn(
                      "shrink-0 text-xs font-medium text-muted-foreground tabular-nums",
                      link.done && "line-through"
                    )}
                  >
                    {link.key}
                  </span>
                  <LinkAs
                    href={link.href}
                    className="min-w-0 flex-1 truncate hover:underline"
                  >
                    {link.title}
                  </LinkAs>
                </li>
              ))}
            </ul>
          </section>
        )}

        {children && (
          <section
            aria-labelledby="issue-activity"
            className="flex flex-col gap-3"
          >
            <h2 id="issue-activity" className="text-sm font-semibold">
              {labels.activity}
            </h2>
            {children}
          </section>
        )}
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-4 lg:self-start">
        {statuses && onStatusChange ? (
          <NativeSelect
            aria-label={labels.status}
            value={issue.status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="w-fit"
          >
            {statuses.map((s) => (
              <NativeSelectOption key={s.value} value={s.value}>
                {s.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : (
          <IssueStatusBadge category={issue.statusCategory} className="w-fit">
            {issue.status}
          </IssueStatusBadge>
        )}
        <section className="rounded-xl border">
          <h2 className="border-b px-4 py-2.5 text-sm font-semibold">
            {labels.details}
          </h2>
          <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 px-4 py-3 text-sm">
            {details.map(([term, value]) => (
              <div key={term} className="contents">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="min-w-0">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {(issue.created || issue.updated) && (
          <p className="flex flex-col gap-0.5 px-1 text-xs text-muted-foreground">
            {issue.created && (
              <span>
                {labels.created} {issue.created}
              </span>
            )}
            {issue.updated && (
              <span>
                {labels.updated} {issue.updated}
              </span>
            )}
          </p>
        )}
      </aside>
    </div>
  )
}
