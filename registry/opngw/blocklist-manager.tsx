"use client"

import * as React from "react"
import {
  CloudIcon,
  ListIcon,
  PlusIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"

import {
  DECISION_TYPE_LABELS,
  DecisionTypeBadge,
} from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatAgo,
  formatDateTime,
  formatSpan,
  isCidr,
  isIP,
  useNow,
  type DecisionType,
} from "@/components/opngw/security-format"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A blocklist the instance subscribes to. */
export interface SubscribedBlocklist {
  id: string
  /** Machine name, e.g. `community-blocklist`. */
  name: string
  /** Display name. */
  label?: string
  source: "community" | "third-party"
  /** Entries. */
  size: number
  updatedAt?: number
  remediation: DecisionType
  scope: "ip" | "range"
  enabled: boolean
}

/** An entry of a custom list or allowlist. */
export interface ListEntry {
  /** An IP address or CIDR range. */
  value: string
  comment?: string
  addedAt?: number
  /** Allowlist entries can expire. */
  expiresAt?: number
}

/** A list maintained by hand or by import. */
export interface CustomList {
  id: string
  name: string
  remediation: DecisionType
  entries: ListEntry[]
}

/** Addresses that are never blocked. */
export interface AllowList {
  id: string
  name: string
  entries: ListEntry[]
}

/** The texts of the blocklist manager. */
export interface BlocklistManagerLabels {
  subscriptions: string
  custom: string
  allowlists: string
  sources: Record<SubscribedBlocklist["source"], string>
  entries: string
  updated: string
  remediation: string
  scope: string
  scopes: Record<SubscribedBlocklist["scope"], string>
  subscribe: string
  value: string
  comment: string
  added: string
  expires: string
  never: string
  expired: string
  expiresIn: string
  list: string
  add: string
  addPlaceholder: string
  commentPlaceholder: string
  invalid: string
  duplicate: string
  remove: string
  import: string
  importTitle: string
  importDescription: string
  importFile: string
  importText: string
  importPreview: string
  importInvalid: string
  importSubmit: string
  cancel: string
  expiry: string
  expiries: { value: number; label: string }[]
  empty: string
  types: Record<DecisionType, string>
}

const DAY = 86_400_000

export const BLOCKLIST_MANAGER_LABELS: BlocklistManagerLabels = {
  subscriptions: "Subscriptions",
  custom: "Custom lists",
  allowlists: "Allowlists",
  sources: { community: "Community", "third-party": "Third party" },
  entries: "{count} entries",
  updated: "Updated {ago}",
  remediation: "Remediation",
  scope: "Scope",
  scopes: { ip: "IP", range: "Range" },
  subscribe: "Subscribe to {name}",
  value: "IP or range",
  comment: "Comment",
  added: "Added",
  expires: "Expires",
  never: "Never",
  expired: "Expired",
  expiresIn: "in {time}",
  list: "List",
  add: "Add",
  addPlaceholder: "192.0.2.10 or 198.51.100.0/24",
  commentPlaceholder: "Optional",
  invalid: "Enter an IP address or a CIDR range.",
  duplicate: "Already on the list.",
  remove: "Remove {value}",
  import: "Import",
  importTitle: "Import entries",
  importDescription:
    "One address or range per line, or a CSV with the value in the first column and an optional comment in the second. Lines starting with # are skipped.",
  importFile: "File (CSV or text)",
  importText: "Entries",
  importPreview: "{valid} valid, {invalid} invalid, {duplicate} already listed",
  importInvalid: "Invalid: {values}",
  importSubmit: "Import {count}",
  cancel: "Cancel",
  expiry: "Expiry",
  expiries: [
    { value: 0, label: "Never" },
    { value: DAY, label: "1 day" },
    { value: 7 * DAY, label: "7 days" },
    { value: 30 * DAY, label: "30 days" },
  ],
  empty: "No entries",
  types: DECISION_TYPE_LABELS,
}

/** Parses pasted text or a CSV into entries; returns the valid and invalid values. */
export function parseListImport(text: string) {
  const valid: ListEntry[] = []
  const invalid: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    const [first, ...rest] = line.split(/[,;\t]/)
    const value = first.trim().replace(/^"|"$/g, "")
    if (/^(value|ip|address|range)$/i.test(value)) continue
    if (isIP(value) || isCidr(value))
      valid.push({
        value: value.toLowerCase(),
        comment: rest.join(",").trim().replace(/^"|"$/g, "") || undefined,
      })
    else invalid.push(value)
  }
  return { valid, invalid }
}

/** An input row that adds one validated entry. */
function AddEntry({
  existing,
  onAdd,
  withExpiry,
  labels,
}: {
  existing: ListEntry[]
  onAdd: (entry: ListEntry, expiresIn: number) => void
  withExpiry?: boolean
  labels: BlocklistManagerLabels
}) {
  const id = React.useId()
  const [value, setValue] = React.useState("")
  const [comment, setComment] = React.useState("")
  const [expiry, setExpiry] = React.useState(0)
  const [error, setError] = React.useState<string>()
  return (
    <form
      noValidate
      className="flex flex-wrap items-start gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const v = value.trim().toLowerCase()
        if (!isIP(v) && !isCidr(v)) return setError(labels.invalid)
        if (existing.some((x) => x.value === v))
          return setError(labels.duplicate)
        onAdd({ value: v, comment: comment.trim() || undefined }, expiry)
        setValue("")
        setComment("")
        setError(undefined)
      }}
    >
      <div className="flex min-w-48 flex-1 flex-col gap-1">
        <Input
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(undefined)
          }}
          placeholder={labels.addPlaceholder}
          aria-label={labels.value}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="font-mono"
        />
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {error}
          </p>
        )}
      </div>
      <Input
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={labels.commentPlaceholder}
        aria-label={labels.comment}
        className="w-48"
      />
      {withExpiry && (
        <NativeSelect
          aria-label={labels.expiry}
          value={String(expiry)}
          onChange={(e) => setExpiry(Number(e.target.value))}
        >
          {labels.expiries.map((x) => (
            <NativeSelectOption key={x.value} value={String(x.value)}>
              {x.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
      <Button type="submit" variant="outline">
        <PlusIcon />
        {labels.add}
      </Button>
    </form>
  )
}

function EntryTable({
  entries,
  current,
  showExpiry,
  onRemove,
  locale,
  labels,
}: {
  entries: ListEntry[]
  current: number
  showExpiry?: boolean
  onRemove?: (value: string) => void
  locale: string
  labels: BlocklistManagerLabels
}) {
  const expiry = (e: ListEntry, expired: boolean) =>
    e.expiresAt === undefined
      ? labels.never
      : expired
        ? labels.expired
        : fillLabel(labels.expiresIn, {
            time: formatSpan(e.expiresAt - current),
          })
  return (
    <div className="@container/entries">
      <ul className="flex max-h-96 flex-col divide-y overflow-y-auto rounded-lg border @xl/entries:hidden">
        {entries.length === 0 && (
          <li className="flex h-16 items-center justify-center text-sm text-muted-foreground">
            {labels.empty}
          </li>
        )}
        {entries.map((e) => {
          const expired = e.expiresAt !== undefined && e.expiresAt <= current
          return (
            <li
              key={e.value}
              className={cn(
                "flex min-w-0 items-start gap-2 px-3 py-2",
                expired && "text-muted-foreground"
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-mono text-xs" title={e.value}>
                  {e.value}
                </span>
                {e.comment && (
                  <span className="truncate text-sm" title={e.comment}>
                    {e.comment}
                  </span>
                )}
                <span className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                  {e.addedAt && (
                    <span>{formatAgo(e.addedAt, current, locale)}</span>
                  )}
                  {showExpiry && (
                    <span
                      className="font-mono whitespace-nowrap"
                      title={
                        e.expiresAt
                          ? formatDateTime(e.expiresAt, locale)
                          : undefined
                      }
                    >
                      {labels.expires}: {expiry(e, expired)}
                    </span>
                  )}
                </span>
              </div>
              {onRemove && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={fillLabel(labels.remove, { value: e.value })}
                  onClick={() => onRemove(e.value)}
                >
                  <Trash2Icon />
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      <div className="hidden max-h-96 overflow-auto rounded-lg border @xl/entries:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.value}</TableHead>
              <TableHead>{labels.comment}</TableHead>
              <TableHead className="hidden sm:table-cell">
                {labels.added}
              </TableHead>
              {showExpiry && <TableHead>{labels.expires}</TableHead>}
              {onRemove && (
                <TableHead className="w-10">
                  <span className="sr-only">{labels.remove}</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-16 text-center text-muted-foreground"
                >
                  {labels.empty}
                </TableCell>
              </TableRow>
            )}
            {entries.map((e) => {
              const expired =
                e.expiresAt !== undefined && e.expiresAt <= current
              return (
                <TableRow
                  key={e.value}
                  className={cn(expired && "text-muted-foreground")}
                >
                  <TableCell className="font-mono text-xs">{e.value}</TableCell>
                  <TableCell className="max-w-56 truncate text-sm">
                    {e.comment ?? ""}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {e.addedAt ? formatAgo(e.addedAt, current, locale) : ""}
                  </TableCell>
                  {showExpiry && (
                    <TableCell
                      className="font-mono text-xs whitespace-nowrap"
                      title={
                        e.expiresAt
                          ? formatDateTime(e.expiresAt, locale)
                          : undefined
                      }
                    >
                      {expiry(e, expired)}
                    </TableCell>
                  )}
                  {onRemove && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={fillLabel(labels.remove, {
                          value: e.value,
                        })}
                        onClick={() => onRemove(e.value)}
                      >
                        <Trash2Icon />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function ImportDialog({
  open,
  onOpenChange,
  existing,
  onImport,
  labels,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  existing: ListEntry[]
  onImport: (entries: ListEntry[]) => void
  labels: BlocklistManagerLabels
}) {
  const id = React.useId()
  const [text, setText] = React.useState("")
  const { valid, invalid } = parseListImport(text)
  const known = new Set(existing.map((e) => e.value))
  const fresh = valid.filter(
    (e, i) =>
      !known.has(e.value) && valid.findIndex((x) => x.value === e.value) === i
  )
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setText("")
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{labels.importTitle}</DialogTitle>
          <DialogDescription>{labels.importDescription}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-file`} className="text-sm font-medium">
            {labels.importFile}
          </label>
          <Input
            id={`${id}-file`}
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (file) setText(await file.text())
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-text`} className="text-sm font-medium">
            {labels.importText}
          </label>
          <Textarea
            id={`${id}-text`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            className="font-mono text-xs"
            placeholder={"192.0.2.10,Card testing\n198.51.100.0/24"}
          />
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {fillLabel(labels.importPreview, {
              valid: fresh.length,
              invalid: invalid.length,
              duplicate: valid.length - fresh.length,
            })}
          </p>
          {invalid.length > 0 && (
            <p className="text-xs break-all text-destructive">
              {fillLabel(labels.importInvalid, {
                values: invalid.slice(0, 5).join(", "),
              })}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {labels.cancel}
          </Button>
          <Button
            disabled={fresh.length === 0}
            onClick={() => {
              onImport(fresh)
              setText("")
              onOpenChange(false)
            }}
          >
            <UploadIcon />
            {fillLabel(labels.importSubmit, { count: fresh.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Blocklists like the CrowdSec console's blocklist page: subscribed community and third-party
 * lists (size, last update, remediation, scope, a subscription switch), custom lists with entries
 * added by hand or imported from CSV or text (validated, duplicates skipped), and allowlists whose
 * entries can expire. All changes go out through callbacks; the lists are props.
 */
export function BlocklistManager({
  subscriptions,
  customLists = [],
  allowlists = [],
  onToggleSubscription,
  onAddEntries,
  onRemoveEntry,
  onAddAllow,
  onRemoveAllow,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  subscriptions: SubscribedBlocklist[]
  customLists?: CustomList[]
  allowlists?: AllowList[]
  onToggleSubscription?: (id: string, enabled: boolean) => void
  onAddEntries?: (listId: string, entries: ListEntry[]) => void
  onRemoveEntry?: (listId: string, value: string) => void
  /** `expiresIn` in ms, 0 for never. */
  onAddAllow?: (listId: string, entry: ListEntry, expiresIn: number) => void
  onRemoveAllow?: (listId: string, value: string) => void
  /** The clock (stable function; defaults to Date.now). */
  now?: () => number
  initialNow?: number
  locale?: string
  labels?: Partial<BlocklistManagerLabels>
  className?: string
}) {
  const labels = { ...BLOCKLIST_MANAGER_LABELS, ...custom }
  const current = useNow(now, initialNow, 30_000)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const [listId, setListId] = React.useState(customLists[0]?.id)
  const [allowId, setAllowId] = React.useState(allowlists[0]?.id)
  const [importing, setImporting] = React.useState(false)
  const list = customLists.find((l) => l.id === listId) ?? customLists[0]
  const allow = allowlists.find((l) => l.id === allowId) ?? allowlists[0]

  return (
    <UnderlineTabs
      data-slot="blocklist-manager"
      defaultValue="subscriptions"
      className={className}
    >
      <UnderlineTabsList>
        <UnderlineTabsTrigger value="subscriptions">
          {labels.subscriptions}
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="custom">
          {labels.custom}
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="allow">
          {labels.allowlists}
        </UnderlineTabsTrigger>
      </UnderlineTabsList>
      <UnderlineTabsContent value="subscriptions">
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {subscriptions.map((b) => (
            <li key={b.id}>
              <Card className="h-full gap-3 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                    {b.source === "community" ? (
                      <CloudIcon className="size-4" aria-hidden />
                    ) : (
                      <ListIcon className="size-4" aria-hidden />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">
                      {b.label ?? b.name}
                    </div>
                    <div className="truncate font-mono text-xs text-muted-foreground">
                      {b.name}
                    </div>
                  </div>
                  <Switch
                    checked={b.enabled}
                    disabled={!onToggleSubscription}
                    aria-label={fillLabel(labels.subscribe, {
                      name: b.label ?? b.name,
                    })}
                    onCheckedChange={(on) => onToggleSubscription?.(b.id, on)}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <Badge variant="secondary">{labels.sources[b.source]}</Badge>
                  <DecisionTypeBadge
                    type={b.remediation}
                    labels={labels.types}
                  />
                  <Badge variant="outline">
                    {labels.scope}: {labels.scopes[b.scope]}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="tabular-nums">
                    {fillLabel(labels.entries, {
                      count: number.format(b.size),
                    })}
                  </span>
                  {b.updatedAt && (
                    <span title={formatDateTime(b.updatedAt, locale)}>
                      {fillLabel(labels.updated, {
                        ago: formatAgo(b.updatedAt, current, locale),
                      })}
                    </span>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </UnderlineTabsContent>
      <UnderlineTabsContent value="custom" className="flex flex-col gap-3">
        {list ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <NativeSelect
                aria-label={labels.list}
                value={list.id}
                onChange={(e) => setListId(e.target.value)}
              >
                {customLists.map((l) => (
                  <NativeSelectOption key={l.id} value={l.id}>
                    {l.name} ({number.format(l.entries.length)})
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <DecisionTypeBadge
                type={list.remediation}
                labels={labels.types}
              />
              {onAddEntries && (
                <Button
                  variant="outline"
                  className="ml-auto"
                  onClick={() => setImporting(true)}
                >
                  <UploadIcon />
                  {labels.import}
                </Button>
              )}
            </div>
            {onAddEntries && (
              <AddEntry
                existing={list.entries}
                labels={labels}
                onAdd={(entry) =>
                  onAddEntries(list.id, [{ ...entry, addedAt: current }])
                }
              />
            )}
            <EntryTable
              entries={list.entries}
              current={current}
              onRemove={
                onRemoveEntry ? (v) => onRemoveEntry(list.id, v) : undefined
              }
              locale={locale}
              labels={labels}
            />
            {onAddEntries && (
              <ImportDialog
                open={importing}
                onOpenChange={setImporting}
                existing={list.entries}
                labels={labels}
                onImport={(entries) =>
                  onAddEntries(
                    list.id,
                    entries.map((e) => ({ ...e, addedAt: current }))
                  )
                }
              />
            )}
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        )}
      </UnderlineTabsContent>
      <UnderlineTabsContent value="allow" className="flex flex-col gap-3">
        {allow ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheckIcon className="size-4 text-success" aria-hidden />
              <NativeSelect
                aria-label={labels.list}
                value={allow.id}
                onChange={(e) => setAllowId(e.target.value)}
              >
                {allowlists.map((l) => (
                  <NativeSelectOption key={l.id} value={l.id}>
                    {l.name} ({number.format(l.entries.length)})
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            {onAddAllow && (
              <AddEntry
                existing={allow.entries}
                withExpiry
                labels={labels}
                onAdd={(entry, expiresIn) =>
                  onAddAllow(
                    allow.id,
                    {
                      ...entry,
                      addedAt: current,
                      expiresAt: expiresIn ? current + expiresIn : undefined,
                    },
                    expiresIn
                  )
                }
              />
            )}
            <EntryTable
              entries={allow.entries}
              current={current}
              showExpiry
              onRemove={
                onRemoveAllow ? (v) => onRemoveAllow(allow.id, v) : undefined
              }
              locale={locale}
              labels={labels}
            />
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        )}
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}
