"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"

import {
  DECISION_ORIGIN_LABELS,
  DECISION_SCOPE_LABELS,
  DECISION_TYPE_LABELS,
  DecisionOriginLabel,
  DecisionTypeBadge,
  SourceAddress,
} from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatDateTime,
  formatSpan,
  guessScope,
  normalizeAsn,
  parseDuration,
  useNow,
  validateDecisionValue,
  type DecisionOrigin,
  type DecisionScope,
  type DecisionType,
  type DecisionValueError,
  type SecurityDecision,
} from "@/components/opngw/security-format"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------------------------------
 * Countdown
 * -----------------------------------------------------------------------------------------------*/

/** The texts of a countdown. */
export interface DecisionCountdownLabels {
  /** `{time}` is the remaining time. */
  remaining: string
  expired: string
}

export const DECISION_COUNTDOWN_LABELS: DecisionCountdownLabels = {
  remaining: "Expires in {time}",
  expired: "Expired",
}

/**
 * The time left of a decision as "3h 05m", with the expiry as tooltip. Pass `now` from a ticking
 * clock (`useNow`) so every row updates together; a bar shows the share left of its duration.
 */
export function DecisionCountdown({
  createdAt,
  expiresAt,
  now,
  locale = "en-US",
  labels: custom,
}: {
  createdAt?: number
  expiresAt: number
  now: number
  locale?: string
  labels?: Partial<DecisionCountdownLabels>
}) {
  const labels = { ...DECISION_COUNTDOWN_LABELS, ...custom }
  const left = expiresAt - now
  const share =
    createdAt !== undefined && expiresAt > createdAt
      ? Math.max(0, Math.min(1, left / (expiresAt - createdAt)))
      : undefined
  const text =
    left <= 0
      ? labels.expired
      : fillLabel(labels.remaining, { time: formatSpan(left) })
  return (
    <span
      className="inline-flex min-w-24 flex-col gap-1"
      title={formatDateTime(expiresAt, locale)}
    >
      <span
        className={cn(
          "font-mono text-xs tabular-nums",
          left <= 0 && "text-muted-foreground",
          left > 0 && left < 5 * 60_000 && "text-warning"
        )}
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden>{left <= 0 ? labels.expired : formatSpan(left)}</span>
      </span>
      {share !== undefined && (
        <span aria-hidden className="h-1 w-full rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-muted-foreground/60"
            style={{ width: `${share * 100}%` }}
          />
        </span>
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * New decision dialog
 * -----------------------------------------------------------------------------------------------*/

/** What the new-decision dialog submits. */
export interface NewDecisionInput {
  type: DecisionType
  scope: DecisionScope
  /** Normalized: upper-case country, "AS64496". */
  value: string
  /** Milliseconds. */
  duration: number
  reason: string
}

/** The texts of the new-decision dialog. */
export interface NewDecisionLabels {
  title: string
  description: string
  type: string
  scope: string
  value: string
  valuePlaceholder: Record<DecisionScope, string>
  duration: string
  durationHint: string
  reason: string
  reasonPlaceholder: string
  cancel: string
  submit: string
  submitting: string
  errors: Record<DecisionValueError | "duration", string>
  types: Record<DecisionType, string>
  scopes: Record<DecisionScope, string>
}

export const NEW_DECISION_LABELS: NewDecisionLabels = {
  title: "New decision",
  description:
    "Ban, challenge or throttle an address, a range, a country or a network.",
  type: "Remediation",
  scope: "Scope",
  value: "Value",
  valuePlaceholder: {
    ip: "192.0.2.10 or 2001:db8::1",
    range: "198.51.100.0/24",
    country: "Two-letter code, e.g. KP",
    as: "AS64496",
  },
  duration: "Duration",
  durationHint: "e.g. 30m, 4h, 7d or 1h30m",
  reason: "Reason",
  reasonPlaceholder: "Why, for the audit log",
  cancel: "Cancel",
  submit: "Add decision",
  submitting: "Adding…",
  errors: {
    required: "Enter a value.",
    ip: "Enter an IPv4 or IPv6 address.",
    range: "Enter a CIDR range like 198.51.100.0/24.",
    country: "Enter an ISO 3166-1 alpha-2 code like FR.",
    as: "Enter an AS number like AS64496.",
    duration: "Enter a duration like 4h or 7d.",
  },
  types: DECISION_TYPE_LABELS,
  scopes: DECISION_SCOPE_LABELS,
}

/**
 * A dialog to add a decision with validation of the value per scope (IPv4/IPv6 address, CIDR
 * range, ISO country code, AS number) and of the duration. Pasting a value switches the scope to
 * the one it looks like. `onSubmit` may return a promise; the dialog closes when it resolves.
 */
export function NewDecisionDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultValue,
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: NewDecisionInput) => void | Promise<void>
  /** Prefills the form, e.g. the address of an alert. */
  defaultValue?: Partial<NewDecisionInput> & { durationText?: string }
  labels?: Partial<NewDecisionLabels>
}) {
  const labels = { ...NEW_DECISION_LABELS, ...custom }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        {open && (
          <NewDecisionForm
            labels={labels}
            defaultValue={defaultValue}
            onCancel={() => onOpenChange(false)}
            onSubmit={async (input) => {
              await onSubmit(input)
              onOpenChange(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function NewDecisionForm({
  labels,
  defaultValue,
  onCancel,
  onSubmit,
}: {
  labels: NewDecisionLabels
  defaultValue?: Partial<NewDecisionInput> & { durationText?: string }
  onCancel: () => void
  onSubmit: (input: NewDecisionInput) => Promise<void>
}) {
  const id = React.useId()
  const [type, setType] = React.useState<DecisionType>(
    defaultValue?.type ?? "ban"
  )
  const [scope, setScope] = React.useState<DecisionScope>(
    defaultValue?.scope ?? "ip"
  )
  const [value, setValue] = React.useState(defaultValue?.value ?? "")
  const [duration, setDuration] = React.useState(
    defaultValue?.durationText ?? "4h"
  )
  const [reason, setReason] = React.useState(defaultValue?.reason ?? "")
  const [touched, setTouched] = React.useState({
    value: false,
    duration: false,
  })
  const [busy, setBusy] = React.useState(false)

  const valueError = validateDecisionValue(scope, value)
  const durationMs = parseDuration(duration)
  const showValue = touched.value && valueError
  const showDuration = touched.duration && !durationMs

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ value: true, duration: true })
    if (valueError || !durationMs) return
    const v = value.trim()
    setBusy(true)
    try {
      await onSubmit({
        type,
        scope,
        value:
          scope === "country"
            ? v.toUpperCase()
            : scope === "as"
              ? (normalizeAsn(v) ?? v)
              : v.toLowerCase(),
        duration: durationMs,
        reason: reason.trim(),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <FieldGroup className="gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-type`}>{labels.type}</FieldLabel>
            <NativeSelect
              id={`${id}-type`}
              value={type}
              onChange={(e) => setType(e.target.value as DecisionType)}
            >
              {(Object.keys(labels.types) as DecisionType[]).map((t) => (
                <NativeSelectOption key={t} value={t}>
                  {labels.types[t]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-scope`}>{labels.scope}</FieldLabel>
            <NativeSelect
              id={`${id}-scope`}
              value={scope}
              onChange={(e) => setScope(e.target.value as DecisionScope)}
            >
              {(Object.keys(labels.scopes) as DecisionScope[]).map((s) => (
                <NativeSelectOption key={s} value={s}>
                  {labels.scopes[s]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <Field data-invalid={!!showValue || undefined}>
          <FieldLabel htmlFor={`${id}-value`}>{labels.value}</FieldLabel>
          <Input
            id={`${id}-value`}
            value={value}
            autoComplete="off"
            spellCheck={false}
            className="font-mono"
            placeholder={labels.valuePlaceholder[scope]}
            aria-invalid={!!showValue || undefined}
            aria-describedby={showValue ? `${id}-value-error` : undefined}
            onChange={(e) => setValue(e.target.value)}
            onPaste={(e) => {
              const guessed = guessScope(e.clipboardData.getData("text"))
              if (guessed) setScope(guessed)
            }}
            onBlur={() => setTouched((t) => ({ ...t, value: true }))}
          />
          {showValue && (
            <FieldError id={`${id}-value-error`}>
              {labels.errors[valueError]}
            </FieldError>
          )}
        </Field>
        <Field data-invalid={showDuration || undefined}>
          <FieldLabel htmlFor={`${id}-duration`}>{labels.duration}</FieldLabel>
          <Input
            id={`${id}-duration`}
            value={duration}
            autoComplete="off"
            className="font-mono"
            aria-invalid={showDuration || undefined}
            aria-describedby={`${id}-duration-hint`}
            onChange={(e) => setDuration(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, duration: true }))}
          />
          {showDuration ? (
            <FieldError id={`${id}-duration-hint`}>
              {labels.errors.duration}
            </FieldError>
          ) : (
            <FieldDescription id={`${id}-duration-hint`}>
              {labels.durationHint}
            </FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-reason`}>{labels.reason}</FieldLabel>
          <Input
            id={`${id}-reason`}
            value={reason}
            placeholder={labels.reasonPlaceholder}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? labels.submitting : labels.submit}
        </Button>
      </DialogFooter>
    </form>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Decision table and list
 * -----------------------------------------------------------------------------------------------*/

/** The texts of the decision list. */
export interface DecisionListLabels {
  search: string
  allTypes: string
  allOrigins: string
  type: string
  scope: string
  value: string
  origin: string
  scenario: string
  expires: string
  select: string
  selectAll: string
  selected: string
  delete: string
  deleteOne: string
  create: string
  empty: string
  noMatch: string
  range: string
  previous: string
  next: string
  types: Record<DecisionType, string>
  scopes: Record<DecisionScope, string>
  origins: Record<DecisionOrigin, string>
  countdown: DecisionCountdownLabels
  newDecision: Partial<NewDecisionLabels>
  /** The accessible name of the card list that replaces the table on narrow widths. */
  label: string
}

export const DECISION_LIST_LABELS: DecisionListLabels = {
  search: "Search value, scenario or list",
  allTypes: "All remediations",
  allOrigins: "All origins",
  type: "Remediation",
  scope: "Scope",
  value: "Value",
  origin: "Origin",
  scenario: "Scenario / reason",
  expires: "Expires in",
  select: "Select {value}",
  selectAll: "Select all on this page",
  selected: "{count} selected",
  delete: "Delete",
  deleteOne: "Delete decision on {value}",
  create: "New decision",
  empty: "No active decisions",
  noMatch: "No decisions match the filters",
  range: "{from}–{to} of {total}",
  previous: "Previous page",
  next: "Next page",
  types: DECISION_TYPE_LABELS,
  scopes: DECISION_SCOPE_LABELS,
  origins: DECISION_ORIGIN_LABELS,
  countdown: DECISION_COUNTDOWN_LABELS,
  newDecision: {},
  label: "Decisions",
}

/**
 * The rows of decisions without toolbar: remediation, scope and value (with the flag of a
 * country), origin, scenario and a live countdown. Shared by the decision list and the alert
 * detail; `selected`/`onSelectedChange` add checkboxes. Below 42rem of its own width (a container
 * query) the rows turn into cards.
 */
export function DecisionTable({
  decisions,
  now,
  selected,
  onSelectedChange,
  onDelete,
  empty,
  locale = "en-US",
  labels: custom,
}: {
  decisions: SecurityDecision[]
  /** The current time of a ticking clock. */
  now: number
  selected?: Set<string>
  onSelectedChange?: (selected: Set<string>) => void
  onDelete?: (ids: string[]) => void
  empty?: React.ReactNode
  locale?: string
  labels?: Partial<DecisionListLabels>
}) {
  const labels = { ...DECISION_LIST_LABELS, ...custom }
  const selectable = !!selected && !!onSelectedChange
  const all =
    decisions.length > 0 && decisions.every((d) => selected?.has(d.id))
  const some = decisions.some((d) => selected?.has(d.id))
  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected)
    if (on) next.add(id)
    else next.delete(id)
    onSelectedChange?.(next)
  }
  const toggleAll = (on: boolean) => {
    const next = new Set(selected)
    for (const d of decisions)
      if (on) next.add(d.id)
      else next.delete(d.id)
    onSelectedChange?.(next)
  }
  return (
    <div data-slot="decision-table" className="@container/decisions">
      <ul
        aria-label={labels.label}
        className="flex flex-col divide-y rounded-lg border @2xl/decisions:hidden"
      >
        {decisions.length === 0 && (
          <li className="flex h-20 items-center justify-center px-4 text-center text-sm text-muted-foreground">
            {empty ?? labels.empty}
          </li>
        )}
        {selectable && decisions.length > 0 && (
          <li className="flex items-center gap-3 px-3 py-2 text-xs text-muted-foreground">
            <Checkbox
              aria-label={labels.selectAll}
              checked={all}
              indeterminate={some && !all}
              onCheckedChange={toggleAll}
            />
            <span aria-hidden>{labels.selectAll}</span>
          </li>
        )}
        {decisions.map((d) => (
          <li
            key={d.id}
            data-state={selected?.has(d.id) ? "selected" : undefined}
            className="flex min-w-0 items-start gap-3 p-3 data-[state=selected]:bg-muted"
          >
            {selectable && (
              <Checkbox
                className="mt-1"
                aria-label={fillLabel(labels.select, { value: d.value })}
                checked={selected.has(d.id)}
                onCheckedChange={(on) => toggle(d.id, !!on)}
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <DecisionTypeBadge type={d.type} labels={labels.types} />
                <span className="text-xs text-muted-foreground">
                  {labels.scopes[d.scope]}
                </span>
                <span className="ml-auto text-xs">
                  <DecisionCountdown
                    createdAt={d.createdAt}
                    expiresAt={d.expiresAt}
                    now={now}
                    locale={locale}
                    labels={labels.countdown}
                  />
                </span>
              </div>
              <div className="min-w-0 truncate">
                <SourceAddress
                  value={d.value}
                  country={d.scope === "country" ? d.value : undefined}
                  locale={locale}
                />
              </div>
              <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                <DecisionOriginLabel
                  origin={d.origin}
                  list={d.list}
                  labels={labels.origins}
                />
                {d.scenario && (
                  <span
                    title={d.scenario}
                    className="min-w-0 truncate font-mono"
                  >
                    {d.scenario}
                  </span>
                )}
              </div>
            </div>
            {onDelete && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="-mr-1"
                aria-label={fillLabel(labels.deleteOne, { value: d.value })}
                onClick={() => onDelete([d.id])}
              >
                <Trash2Icon />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-lg border @2xl/decisions:block">
        <Table>
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className="w-8">
                  <Checkbox
                    aria-label={labels.selectAll}
                    checked={all}
                    indeterminate={some && !all}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
              )}
              <TableHead>{labels.type}</TableHead>
              <TableHead>{labels.scope}</TableHead>
              <TableHead>{labels.value}</TableHead>
              <TableHead>{labels.origin}</TableHead>
              <TableHead className="hidden md:table-cell">
                {labels.scenario}
              </TableHead>
              <TableHead>{labels.expires}</TableHead>
              {onDelete && (
                <TableHead className="w-10">
                  <span className="sr-only">{labels.delete}</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {decisions.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-20 text-center text-muted-foreground"
                >
                  {empty ?? labels.empty}
                </TableCell>
              </TableRow>
            )}
            {decisions.map((d) => (
              <TableRow
                key={d.id}
                data-state={selected?.has(d.id) ? "selected" : undefined}
              >
                {selectable && (
                  <TableCell>
                    <Checkbox
                      aria-label={fillLabel(labels.select, { value: d.value })}
                      checked={selected.has(d.id)}
                      onCheckedChange={(on) => toggle(d.id, !!on)}
                    />
                  </TableCell>
                )}
                <TableCell>
                  <DecisionTypeBadge type={d.type} labels={labels.types} />
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {labels.scopes[d.scope]}
                </TableCell>
                <TableCell>
                  <SourceAddress
                    value={d.value}
                    country={d.scope === "country" ? d.value : undefined}
                    locale={locale}
                  />
                </TableCell>
                <TableCell className="max-w-40">
                  <DecisionOriginLabel
                    origin={d.origin}
                    list={d.list}
                    labels={labels.origins}
                  />
                </TableCell>
                <TableCell className="hidden max-w-64 truncate font-mono text-xs md:table-cell">
                  {d.scenario}
                </TableCell>
                <TableCell>
                  <DecisionCountdown
                    createdAt={d.createdAt}
                    expiresAt={d.expiresAt}
                    now={now}
                    locale={locale}
                    labels={labels.countdown}
                  />
                </TableCell>
                {onDelete && (
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={fillLabel(labels.deleteOne, {
                        value: d.value,
                      })}
                      onClick={() => onDelete([d.id])}
                    >
                      <Trash2Icon />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

/**
 * Active decisions like `cscli decisions list` in the CrowdSec console: ban, captcha or throttle
 * on an IP, range, country or AS, with origin (local, community, a list, manual), the scenario
 * and a countdown that ticks every second. Expired decisions drop out by themselves. Search and
 * filters, bulk selection and delete (`onDelete`), and a "new decision" dialog with validation
 * (`onCreate`).
 */
export function DecisionList({
  decisions,
  onDelete,
  onCreate,
  pageSize = 25,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  decisions: SecurityDecision[]
  onDelete?: (ids: string[]) => void
  onCreate?: (input: NewDecisionInput) => void | Promise<void>
  pageSize?: number
  /** The clock of the countdowns (stable function; defaults to Date.now). */
  now?: () => number
  /** The time on the server and in the first render. */
  initialNow?: number
  locale?: string
  labels?: Partial<DecisionListLabels>
  className?: string
}) {
  const labels = { ...DECISION_LIST_LABELS, ...custom }
  const current = useNow(now, initialNow, 1_000)
  const [query, setQuery] = React.useState("")
  const [type, setType] = React.useState<DecisionType | "">("")
  const [origin, setOrigin] = React.useState<DecisionOrigin | "">("")
  const [page, setPage] = React.useState(0)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [creating, setCreating] = React.useState(false)
  const number = new Intl.NumberFormat(locale ?? "en-US")

  const q = query.trim().toLowerCase()
  const active = decisions.filter((d) => d.expiresAt > current)
  const filtered = active.filter(
    (d) =>
      (!type || d.type === type) &&
      (!origin || d.origin === origin) &&
      (!q ||
        [d.value, d.scenario, d.list].some((v) => v?.toLowerCase().includes(q)))
  )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages - 1)
  const shown = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize)
  const selectedIds = active.filter((d) => selected.has(d.id)).map((d) => d.id)

  return (
    <div
      data-slot="decision-list"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <NativeSelect
          aria-label={labels.type}
          value={type}
          onChange={(e) => {
            setType(e.target.value as DecisionType | "")
            setPage(0)
          }}
        >
          <NativeSelectOption value="">{labels.allTypes}</NativeSelectOption>
          {(Object.keys(labels.types) as DecisionType[]).map((t) => (
            <NativeSelectOption key={t} value={t}>
              {labels.types[t]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={labels.origin}
          value={origin}
          onChange={(e) => {
            setOrigin(e.target.value as DecisionOrigin | "")
            setPage(0)
          }}
        >
          <NativeSelectOption value="">{labels.allOrigins}</NativeSelectOption>
          {(Object.keys(labels.origins) as DecisionOrigin[]).map((o) => (
            <NativeSelectOption key={o} value={o}>
              {labels.origins[o]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {onDelete && selectedIds.length > 0 && (
          <Button
            variant="destructive"
            onClick={() => {
              onDelete(selectedIds)
              setSelected(new Set())
            }}
          >
            <Trash2Icon />
            {labels.delete}
            <span className="tabular-nums">
              (
              {fillLabel(labels.selected, {
                count: number.format(selectedIds.length),
              })}
              )
            </span>
          </Button>
        )}
        {onCreate && (
          <Button onClick={() => setCreating(true)}>
            <PlusIcon />
            {labels.create}
          </Button>
        )}
      </div>
      <DecisionTable
        decisions={shown}
        now={current}
        selected={onDelete ? selected : undefined}
        onSelectedChange={onDelete ? setSelected : undefined}
        onDelete={onDelete}
        empty={active.length ? labels.noMatch : labels.empty}
        locale={locale}
        labels={labels}
      />
      {filtered.length > pageSize && (
        <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
          <span className="tabular-nums">
            {fillLabel(labels.range, {
              from: number.format(safePage * pageSize + 1),
              to: number.format(
                Math.min(filtered.length, (safePage + 1) * pageSize)
              ),
              total: number.format(filtered.length),
            })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.previous}
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={labels.next}
            disabled={safePage >= pages - 1}
            onClick={() => setPage(safePage + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      )}
      {onCreate && (
        <NewDecisionDialog
          open={creating}
          onOpenChange={setCreating}
          onSubmit={onCreate}
          labels={labels.newDecision}
        />
      )}
    </div>
  )
}
