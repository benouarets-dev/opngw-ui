"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  BellIcon,
  CalendarOffIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMinutes,
  makeIdFactory,
} from "@/components/opngw/commerce-format"
import {
  PriorityBadge,
  TICKET_PRIORITY_LABELS,
  type TicketPriority,
} from "@/components/opngw/ticket-badges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A measured target of a service level. */
export type SlaMetric = "firstResponse" | "nextResponse" | "resolution"

/** The targets of one priority, in minutes; `undefined` for no target. */
export interface SlaTarget {
  priority: TicketPriority
  firstResponse?: number
  nextResponse?: number
  resolution?: number
  /** Count only business hours (else calendar hours). */
  businessHours: boolean
}

/** What happens around a breach. */
export interface SlaBreachRule {
  id: string
  metric: SlaMetric
  /** `before` warns ahead of the target, `after` acts once it is breached. */
  when: "before" | "after"
  /** Minutes before or after the target. */
  offset: number
  action: "notifyAssignee" | "notifyLead" | "raisePriority" | "reassign"
}

/** A service level policy; the first enabled policy whose conditions match applies. */
export interface SlaPolicy {
  id: string
  name: string
  description?: string
  /** e.g. "Plan is Enterprise", shown as chips. */
  conditions: string[]
  targets: SlaTarget[]
  breachRules: SlaBreachRule[]
  scheduleId?: string
  enabled: boolean
}

/** Opening hours of one weekday; `null` when closed. Times as "HH:MM". */
export type DayHours = { open: string; close: string } | null

/** A business hours schedule with holidays. */
export interface BusinessSchedule {
  id: string
  name: string
  timeZone: string
  /** Monday first. */
  week: DayHours[]
  holidays: { id: string; date: string; name: string }[]
}

/** The texts of the SLA items. */
export interface SlaPoliciesLabels {
  policies: string
  policiesHint: string
  newPolicy: string
  enabled: string
  moveUp: string
  moveDown: string
  name: string
  description: string
  conditions: string
  anyTicket: string
  targets: string
  priority: string
  metrics: Record<SlaMetric, string>
  hours: string
  business: string
  calendar: string
  noTarget: string
  minutes: string
  hoursUnit: string
  days: string
  breachRules: string
  addRule: string
  removeRule: string
  before: string
  after: string
  ruleActions: Record<SlaBreachRule["action"], string>
  schedule: string
  save: string
  weekdays: string[]
  closed: string
  open: string
  timeZone: string
  holidays: string
  addHoliday: string
  holidayName: string
  removeHoliday: string
  noHolidays: string
  priorities: Record<TicketPriority, string>
}

export const SLA_POLICIES_LABELS: SlaPoliciesLabels = {
  policies: "SLA policies",
  policiesHint: "The first enabled policy that matches a ticket applies.",
  newPolicy: "New policy",
  enabled: "Enabled",
  moveUp: "Move up",
  moveDown: "Move down",
  name: "Name",
  description: "Description",
  conditions: "Applies to",
  anyTicket: "All tickets",
  targets: "Targets",
  priority: "Priority",
  metrics: {
    firstResponse: "First response",
    nextResponse: "Next response",
    resolution: "Resolution",
  },
  hours: "Hours",
  business: "Business",
  calendar: "Calendar",
  noTarget: "—",
  minutes: "min",
  hoursUnit: "h",
  days: "d",
  breachRules: "Breach rules",
  addRule: "Add rule",
  removeRule: "Remove rule",
  before: "before",
  after: "after",
  ruleActions: {
    notifyAssignee: "Notify assignee",
    notifyLead: "Notify team lead",
    raisePriority: "Raise priority",
    reassign: "Reassign to group",
  },
  schedule: "Business hours",
  save: "Save policy",
  weekdays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],
  closed: "Closed",
  open: "Open",
  timeZone: "Time zone",
  holidays: "Holidays",
  addHoliday: "Add holiday",
  holidayName: "Holiday name",
  removeHoliday: "Remove holiday",
  noHolidays: "No holidays.",
  priorities: TICKET_PRIORITY_LABELS,
}

const METRICS: SlaMetric[] = ["firstResponse", "nextResponse", "resolution"]
const nextId = makeIdFactory("sla-new")

/**
 * A duration field in minutes with a unit (min, h, d): the shown number is converted, the value
 * stays minutes. Empty means no target.
 */
export function DurationInput({
  value,
  onChange,
  label,
  labels: custom,
}: {
  value?: number
  onChange: (minutes?: number) => void
  label: string
  labels?: Partial<SlaPoliciesLabels>
}) {
  const labels = { ...SLA_POLICIES_LABELS, ...custom }
  const initialUnit =
    value && value % 1440 === 0 ? 1440 : value && value % 60 === 0 ? 60 : 1
  const [unit, setUnit] = React.useState(initialUnit)
  return (
    <div className="flex min-w-32">
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        aria-label={label}
        placeholder={labels.noTarget}
        value={value === undefined ? "" : value / unit}
        onChange={(e) =>
          onChange(
            e.target.value === ""
              ? undefined
              : Math.round(Number(e.target.value) * unit)
          )
        }
        className="w-16 rounded-r-none tabular-nums"
      />
      <NativeSelect
        aria-label={`${label} (${labels.hours})`}
        value={String(unit)}
        onChange={(e) => setUnit(Number(e.target.value))}
        className="[&_select]:rounded-l-none [&_select]:border-l-0"
      >
        <NativeSelectOption value="1">{labels.minutes}</NativeSelectOption>
        <NativeSelectOption value="60">{labels.hoursUnit}</NativeSelectOption>
        <NativeSelectOption value="1440">{labels.days}</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}

/**
 * Edits one SLA policy: name and description, the conditions it applies to, a targets table per
 * priority (first response, next response, resolution in min/h/d, business or calendar hours),
 * the business hours schedule and breach rules that warn before or act after a breach.
 */
export function SlaPolicyEditor({
  defaultValue,
  schedules = [],
  onSave,
  labels: custom,
  className,
}: {
  defaultValue: SlaPolicy
  schedules?: BusinessSchedule[]
  onSave?: (policy: SlaPolicy) => void
  labels?: Partial<SlaPoliciesLabels>
  className?: string
}) {
  const labels = { ...SLA_POLICIES_LABELS, ...custom }
  const id = React.useId()
  const [policy, setPolicy] = React.useState(defaultValue)
  const set = (patch: Partial<SlaPolicy>) =>
    setPolicy((p) => ({ ...p, ...patch }))
  const setTarget = (priority: TicketPriority, patch: Partial<SlaTarget>) =>
    set({
      targets: policy.targets.map((t) =>
        t.priority === priority ? { ...t, ...patch } : t
      ),
    })
  const setRule = (rid: string, patch: Partial<SlaBreachRule>) =>
    set({
      breachRules: policy.breachRules.map((r) =>
        r.id === rid ? { ...r, ...patch } : r
      ),
    })
  return (
    <form
      data-slot="sla-policy-editor"
      onSubmit={(e) => {
        e.preventDefault()
        onSave?.(policy)
      }}
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-name`}>{labels.name}</Label>
          <Input
            id={`${id}-name`}
            required
            value={policy.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-sched`}>{labels.schedule}</Label>
          <NativeSelect
            id={`${id}-sched`}
            value={policy.scheduleId ?? ""}
            onChange={(e) => set({ scheduleId: e.target.value || undefined })}
            className="w-full"
          >
            {schedules.map((s) => (
              <NativeSelectOption key={s.id} value={s.id}>
                {s.name} ({s.timeZone})
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor={`${id}-desc`}>{labels.description}</Label>
          <Input
            id={`${id}-desc`}
            value={policy.description ?? ""}
            onChange={(e) => set({ description: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-sm font-medium">{labels.conditions}</span>
          <div className="flex flex-wrap gap-1.5">
            {policy.conditions.length === 0 ? (
              <span className="text-sm text-muted-foreground">
                {labels.anyTicket}
              </span>
            ) : (
              policy.conditions.map((c) => (
                <span
                  key={c}
                  className="rounded-md border bg-muted/50 px-2 py-0.5 text-sm"
                >
                  {c}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">{labels.targets}</h3>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">{labels.priority}</th>
                {METRICS.map((m) => (
                  <th key={m} className="px-3 py-2 font-medium">
                    {labels.metrics[m]}
                  </th>
                ))}
                <th className="px-3 py-2 font-medium">{labels.hours}</th>
              </tr>
            </thead>
            <tbody>
              {policy.targets.map((t) => (
                <tr key={t.priority} className="border-t">
                  <td className="px-3 py-2">
                    <PriorityBadge
                      priority={t.priority}
                      labels={labels.priorities}
                    />
                  </td>
                  {METRICS.map((m) => (
                    <td key={m} className="px-3 py-2">
                      <DurationInput
                        value={t[m]}
                        label={`${labels.metrics[m]}, ${labels.priorities[t.priority]}`}
                        onChange={(v) => setTarget(t.priority, { [m]: v })}
                        labels={custom}
                      />
                    </td>
                  ))}
                  <td className="px-3 py-2">
                    <NativeSelect
                      aria-label={`${labels.hours}, ${labels.priorities[t.priority]}`}
                      value={t.businessHours ? "b" : "c"}
                      onChange={(e) =>
                        setTarget(t.priority, {
                          businessHours: e.target.value === "b",
                        })
                      }
                    >
                      <NativeSelectOption value="b">
                        {labels.business}
                      </NativeSelectOption>
                      <NativeSelectOption value="c">
                        {labels.calendar}
                      </NativeSelectOption>
                    </NativeSelect>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">{labels.breachRules}</h3>
        <ul className="flex flex-col gap-2">
          {policy.breachRules.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border p-2"
            >
              <BellIcon aria-hidden className="size-4 text-muted-foreground" />
              <NativeSelect
                aria-label={labels.ruleActions[r.action]}
                value={r.action}
                onChange={(e) =>
                  setRule(r.id, {
                    action: e.target.value as SlaBreachRule["action"],
                  })
                }
              >
                {(
                  Object.keys(labels.ruleActions) as SlaBreachRule["action"][]
                ).map((a) => (
                  <NativeSelectOption key={a} value={a}>
                    {labels.ruleActions[a]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <DurationInput
                value={r.offset}
                label={labels.minutes}
                onChange={(v) => setRule(r.id, { offset: v ?? 0 })}
                labels={custom}
              />
              <NativeSelect
                aria-label={`${labels.before} / ${labels.after}`}
                value={r.when}
                onChange={(e) =>
                  setRule(r.id, { when: e.target.value as "before" | "after" })
                }
              >
                <NativeSelectOption value="before">
                  {labels.before}
                </NativeSelectOption>
                <NativeSelectOption value="after">
                  {labels.after}
                </NativeSelectOption>
              </NativeSelect>
              <NativeSelect
                aria-label={labels.targets}
                value={r.metric}
                onChange={(e) =>
                  setRule(r.id, { metric: e.target.value as SlaMetric })
                }
              >
                {METRICS.map((m) => (
                  <NativeSelectOption key={m} value={m}>
                    {labels.metrics[m]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="ml-auto"
                onClick={() =>
                  set({
                    breachRules: policy.breachRules.filter(
                      (x) => x.id !== r.id
                    ),
                  })
                }
              >
                <Trash2Icon />
                <span className="sr-only">{labels.removeRule}</span>
              </Button>
            </li>
          ))}
        </ul>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() =>
            set({
              breachRules: [
                ...policy.breachRules,
                {
                  id: nextId(),
                  metric: "firstResponse",
                  when: "before",
                  offset: 30,
                  action: "notifyAssignee",
                },
              ],
            })
          }
        >
          <PlusIcon /> {labels.addRule}
        </Button>
      </section>
      <Button type="submit" className="self-end">
        {labels.save}
      </Button>
    </form>
  )
}

/**
 * The ordered list of SLA policies: name, conditions, a summary of the urgent targets, an
 * enabled switch and up/down to set the order (the first match wins). `onChange` gets the list.
 */
export function SlaPolicyList({
  defaultPolicies,
  onChange,
  onSelect,
  selected,
  locale = "en-US",
  labels: custom,
  className,
}: {
  defaultPolicies: SlaPolicy[]
  onChange?: (policies: SlaPolicy[]) => void
  onSelect?: (id: string) => void
  selected?: string
  locale?: string
  labels?: Partial<SlaPoliciesLabels>
  className?: string
}) {
  const labels = { ...SLA_POLICIES_LABELS, ...custom }
  const [policies, setPolicies] = React.useState(defaultPolicies)
  const commit = (next: SlaPolicy[]) => {
    setPolicies(next)
    onChange?.(next)
  }
  const move = (i: number, d: number) => {
    const next = [...policies]
    const [p] = next.splice(i, 1)
    next.splice(i + d, 0, p)
    commit(next)
  }
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <p className="text-sm text-muted-foreground">{labels.policiesHint}</p>
      <ol className="flex flex-col divide-y rounded-xl border">
        {policies.map((p, i) => {
          const urgent = p.targets.find((t) => t.priority === "urgent")
          return (
            <li
              key={p.id}
              className={cn(
                "flex flex-wrap items-center gap-3 p-3",
                selected === p.id && "bg-muted/50",
                !p.enabled && "opacity-60"
              )}
            >
              <span className="w-5 text-sm text-muted-foreground tabular-nums">
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => onSelect?.(p.id)}
                className="flex min-w-0 flex-1 flex-col text-left"
              >
                <span className="font-medium">{p.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {p.conditions.join(" · ") || labels.anyTicket}
                  {urgent?.firstResponse !== undefined &&
                    ` · ${labels.priorities.urgent}: ${formatMinutes(urgent.firstResponse, locale)}`}
                </span>
              </button>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUpIcon />
                  <span className="sr-only">
                    {labels.moveUp} {p.name}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={i === policies.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDownIcon />
                  <span className="sr-only">
                    {labels.moveDown} {p.name}
                  </span>
                </Button>
                <Switch
                  aria-label={`${labels.enabled}: ${p.name}`}
                  checked={p.enabled}
                  onCheckedChange={(enabled) =>
                    commit(
                      policies.map((x) =>
                        x.id === p.id ? { ...x, enabled } : x
                      )
                    )
                  }
                />
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/**
 * Business hours with holidays: a time zone, opening and closing times per weekday (a switch
 * closes the day) and a list of holidays with date and name. `onChange` gets the schedule.
 */
export function BusinessHoursEditor({
  defaultValue,
  timeZones = ["Europe/Berlin", "Europe/London", "America/New_York", "UTC"],
  onChange,
  locale = "en-US",
  labels: custom,
  className,
}: {
  defaultValue: BusinessSchedule
  timeZones?: string[]
  onChange?: (schedule: BusinessSchedule) => void
  locale?: string
  labels?: Partial<SlaPoliciesLabels>
  className?: string
}) {
  const labels = { ...SLA_POLICIES_LABELS, ...custom }
  const id = React.useId()
  const [schedule, setSchedule] = React.useState(defaultValue)
  const [holiday, setHoliday] = React.useState({ date: "", name: "" })
  const commit = (patch: Partial<BusinessSchedule>) => {
    const next = { ...schedule, ...patch }
    setSchedule(next)
    onChange?.(next)
  }
  const setDay = (i: number, hours: DayHours) =>
    commit({ week: schedule.week.map((d, j) => (j === i ? hours : d)) })
  return (
    <div
      data-slot="business-hours-editor"
      className={cn("grid gap-6 lg:grid-cols-2", className)}
    >
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-tz`}>{labels.timeZone}</Label>
          <NativeSelect
            id={`${id}-tz`}
            value={schedule.timeZone}
            onChange={(e) => commit({ timeZone: e.target.value })}
            className="w-full"
          >
            {timeZones.map((tz) => (
              <NativeSelectOption key={tz} value={tz}>
                {tz}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <ul className="flex flex-col gap-2">
          {schedule.week.map((day, i) => (
            <li key={i} className="flex flex-wrap items-center gap-3">
              <Switch
                aria-label={`${labels.weekdays[i]}: ${labels.open}`}
                checked={day !== null}
                onCheckedChange={(on) =>
                  setDay(i, on ? { open: "09:00", close: "17:00" } : null)
                }
              />
              <span className="w-24 text-sm font-medium">
                {labels.weekdays[i]}
              </span>
              {day ? (
                <span className="flex items-center gap-2">
                  <Input
                    type="time"
                    aria-label={`${labels.weekdays[i]} ${labels.open}`}
                    value={day.open}
                    onChange={(e) =>
                      setDay(i, { ...day, open: e.target.value })
                    }
                    className="w-28"
                  />
                  –
                  <Input
                    type="time"
                    aria-label={`${labels.weekdays[i]} ${labels.closed}`}
                    value={day.close}
                    onChange={(e) =>
                      setDay(i, { ...day, close: e.target.value })
                    }
                    className="w-28"
                  />
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">
                  {labels.closed}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <CalendarOffIcon aria-hidden className="size-4" />
          {labels.holidays}
        </h3>
        <ul className="flex flex-col divide-y rounded-lg border">
          {schedule.holidays.length === 0 && (
            <li className="p-3 text-sm text-muted-foreground">
              {labels.noHolidays}
            </li>
          )}
          {[...schedule.holidays]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((h) => (
              <li key={h.id} className="flex items-center gap-3 px-3 py-2">
                <span className="w-28 text-sm text-muted-foreground tabular-nums">
                  {formatDate(h.date, locale)}
                </span>
                <span className="flex-1 text-sm">{h.name}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    commit({
                      holidays: schedule.holidays.filter((x) => x.id !== h.id),
                    })
                  }
                >
                  <Trash2Icon />
                  <span className="sr-only">
                    {labels.removeHoliday} {h.name}
                  </span>
                </Button>
              </li>
            ))}
        </ul>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!holiday.date || !holiday.name) return
            commit({
              holidays: [...schedule.holidays, { id: nextId(), ...holiday }],
            })
            setHoliday({ date: "", name: "" })
          }}
        >
          <Input
            type="date"
            required
            aria-label={labels.holidays}
            value={holiday.date}
            onChange={(e) => setHoliday({ ...holiday, date: e.target.value })}
            className="w-40"
          />
          <Input
            required
            aria-label={labels.holidayName}
            placeholder={labels.holidayName}
            value={holiday.name}
            onChange={(e) => setHoliday({ ...holiday, name: e.target.value })}
            className="min-w-32 flex-1"
          />
          <Button type="submit" variant="outline">
            <PlusIcon /> {labels.addHoliday}
          </Button>
        </form>
      </section>
    </div>
  )
}
