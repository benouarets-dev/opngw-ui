"use client"

import {
  ArrowRightIcon,
  DownloadIcon,
  FileUpIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react"
import * as React from "react"

import { cmsId, formatDateTime } from "@/components/opngw/cms-shared"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

/** A redirect rule. */
export interface RedirectRule {
  id: string
  /** The source path: exact, with `*` wildcards, or a regular expression. */
  from: string
  /** The target; `$1`… (regex) or `*` (wildcard) insert captured parts. */
  to: string
  status: 301 | 302 | 307 | 308
  match: "exact" | "wildcard" | "regex"
  enabled: boolean
  hits: number
  /** ISO date-time of the last hit. */
  lastHit?: string
  note?: string
}

/** A 404 seen on the site. */
export interface BrokenLink {
  url: string
  /** The page that links to it, if known. */
  referrer?: string
  hits: number
  lastSeen: string
}

/** The texts of the redirects manager. */
export interface RedirectsManagerLabels {
  rules: string
  broken: string
  import: string
  search: string
  add: string
  edit: string
  from: string
  to: string
  status: string
  match: string
  matches: Record<RedirectRule["match"], string>
  hits: string
  lastHit: string
  enabled: string
  note: string
  never: string
  remove: string
  save: string
  cancel: string
  newRule: string
  editRule: string
  ruleHint: string
  test: string
  testPlaceholder: string
  testResult: string
  testNone: string
  invalidRegex: string
  exportCsv: string
  csvHint: string
  csvPlaceholder: string
  chooseFile: string
  preview: string
  importRows: string
  rowError: string
  referrer: string
  lastSeen: string
  createRedirect: string
  noBroken: string
  empty: string
  duplicate: string
  statusNames: Record<RedirectRule["status"], string>
}

export const REDIRECTS_MANAGER_LABELS: RedirectsManagerLabels = {
  rules: "Redirects",
  broken: "Broken links",
  import: "CSV import",
  search: "Search source or target…",
  add: "Add redirect",
  edit: "Edit {from}",
  from: "From",
  to: "To",
  status: "Type",
  match: "Match",
  matches: { exact: "Exact", wildcard: "Wildcard", regex: "Regex" },
  hits: "Hits",
  lastHit: "Last hit",
  enabled: "Enabled",
  note: "Note",
  never: "Never",
  remove: "Remove {from}",
  save: "Save",
  cancel: "Cancel",
  newRule: "New redirect",
  editRule: "Edit redirect",
  ruleHint:
    "Wildcards: /blog/* → /journal/*. Regex: ^/p/(\\d+)$ → /products/$1. 301 and 308 are permanent.",
  test: "Test a URL",
  testPlaceholder: "/old/path",
  testResult: "{status} → {to} (rule {from})",
  testNone: "No rule matches; the path is served as is.",
  invalidRegex: "Invalid regular expression",
  exportCsv: "Export CSV",
  csvHint:
    "One rule per line: from,to,status[,match]. A header row is skipped. Status defaults to 301, match to exact (or wildcard when the source has *).",
  csvPlaceholder: "from,to,status\n/old,/new,301",
  chooseFile: "Choose CSV file",
  preview: "{n} rules ready, {e} lines with errors",
  importRows: "Import {n} rules",
  rowError: "Line {n}: {error}",
  referrer: "Linked from",
  lastSeen: "Last seen",
  createRedirect: "Create redirect",
  noBroken: "No broken links reported.",
  empty: "No redirects yet.",
  duplicate: "A rule for this source exists already",
  statusNames: {
    301: "301 Moved permanently",
    302: "302 Found (temporary)",
    307: "307 Temporary redirect",
    308: "308 Permanent redirect",
  },
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const escapeRe = (s: string) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")

/** The target of a path for a rule, or null when it does not match. */
export function applyRedirect(rule: RedirectRule, path: string): string | null {
  if (!rule.enabled) return null
  if (rule.match === "exact")
    return rule.from.replace(/\/$/, "") === path.replace(/\/$/, "")
      ? rule.to
      : null
  if (rule.match === "wildcard") {
    const re = new RegExp(`^${escapeRe(rule.from).replace(/\*/g, "(.*)")}$`)
    const m = re.exec(path)
    if (!m) return null
    let i = 1
    return rule.to.replace(/\*/g, () => m[i++] ?? "")
  }
  try {
    const re = new RegExp(rule.from)
    return re.test(path) ? path.replace(re, rule.to) : null
  } catch {
    return null
  }
}

/** Parses CSV text into rules and line errors. */
export function parseRedirectCsv(
  text: string,
  labels: Pick<
    RedirectsManagerLabels,
    "invalidRegex"
  > = REDIRECTS_MANAGER_LABELS
): { rules: RedirectRule[]; errors: { line: number; error: string }[] } {
  const rules: RedirectRule[] = []
  const errors: { line: number; error: string }[] = []
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim()
    if (!line || (i === 0 && /^from\s*[,;]/i.test(line))) return
    const [from, to, status = "301", match] = line
      .split(/[,;\t]/)
      .map((c) => c.trim().replace(/^"|"$/g, ""))
    if (!from || !to) {
      errors.push({ line: i + 1, error: "from and to are required" })
      return
    }
    const code = Number(status)
    if (![301, 302, 307, 308].includes(code)) {
      errors.push({
        line: i + 1,
        error: `status ${status} is not 301, 302, 307 or 308`,
      })
      return
    }
    const kind = (match ||
      (from.includes("*")
        ? "wildcard"
        : from.startsWith("^")
          ? "regex"
          : "exact")) as RedirectRule["match"]
    if (kind === "regex") {
      try {
        new RegExp(from)
      } catch {
        errors.push({ line: i + 1, error: labels.invalidRegex })
        return
      }
    }
    rules.push({
      id: cmsId("r"),
      from,
      to,
      status: code as RedirectRule["status"],
      match: kind,
      enabled: true,
      hits: 0,
    })
  })
  return { rules, errors }
}

/** The rules as CSV. */
export function redirectsToCsv(rules: RedirectRule[]) {
  return [
    "from,to,status,match,enabled,hits",
    ...rules.map(
      (r) => `${r.from},${r.to},${r.status},${r.match},${r.enabled},${r.hits}`
    ),
  ].join("\n")
}

/**
 * Redirect management for a site: 301 / 302 / 307 / 308 rules with exact, wildcard or regex
 * matching, hit counts and last hits, a URL tester, CSV import with a preview of errors and CSV
 * export, and a report of broken links (404s) that turns into redirects in one click.
 */
export function RedirectsManager({
  rules: rulesProp,
  defaultRules = [],
  onChange,
  brokenLinks = [],
  locale = "en-US",
  labels: custom,
  className,
}: {
  rules?: RedirectRule[]
  defaultRules?: RedirectRule[]
  onChange?: (rules: RedirectRule[]) => void
  brokenLinks?: BrokenLink[]
  locale?: string
  labels?: Partial<RedirectsManagerLabels>
  className?: string
}) {
  const labels = {
    ...REDIRECTS_MANAGER_LABELS,
    ...custom,
    matches: { ...REDIRECTS_MANAGER_LABELS.matches, ...custom?.matches },
  }
  const [own, setOwn] = React.useState(defaultRules)
  const rules = rulesProp ?? own
  const setRules = (next: RedirectRule[]) => {
    if (rulesProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [tab, setTab] = React.useState("rules")
  const [query, setQuery] = React.useState("")
  const [editing, setEditing] = React.useState<RedirectRule | null>(null)
  const [test, setTest] = React.useState("")
  const [csv, setCsv] = React.useState("")
  const [fixed, setFixed] = React.useState<string[]>([])
  const id = React.useId()
  const q = query.trim().toLowerCase()
  const shown = rules.filter(
    (r) =>
      !q || r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q)
  )
  const hit = test
    ? rules
        .map((r) => ({ rule: r, to: applyRedirect(r, test) }))
        .find((x) => x.to !== null)
    : undefined
  const parsed = csv.trim() ? parseRedirectCsv(csv, labels) : null
  const maxHits = Math.max(1, ...rules.map((r) => r.hits))

  const exportCsv = () => {
    const blob = new Blob([redirectsToCsv(rules)], { type: "text/csv" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "redirects.csv"
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <UnderlineTabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <UnderlineTabsList className="w-auto">
            <UnderlineTabsTrigger value="rules" count={rules.length}>
              {labels.rules}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger
              value="broken"
              count={brokenLinks.filter((b) => !fixed.includes(b.url)).length}
            >
              {labels.broken}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="import">
              {labels.import}
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
          <span className="flex-1" />
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <DownloadIcon /> {labels.exportCsv}
          </Button>
          <Button
            size="sm"
            onClick={() =>
              setEditing({
                id: "",
                from: "/",
                to: "/",
                status: 301,
                match: "exact",
                enabled: true,
                hits: 0,
              })
            }
          >
            <PlusIcon /> {labels.add}
          </Button>
        </div>
        <UnderlineTabsContent value="rules" className="flex flex-col gap-3">
          <div className="grid gap-2 @2xl:grid-cols-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label={labels.search}
                placeholder={labels.search}
                value={query}
                className="pl-8"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Label htmlFor={`${id}-test`} className="shrink-0">
                  {labels.test}
                </Label>
                <Input
                  id={`${id}-test`}
                  value={test}
                  placeholder={labels.testPlaceholder}
                  className="font-mono"
                  aria-describedby={`${id}-test-result`}
                  onChange={(e) => setTest(e.target.value)}
                />
              </div>
              <p
                id={`${id}-test-result`}
                role="status"
                className={cn(
                  "min-h-4 text-xs",
                  hit ? "text-success" : "text-muted-foreground"
                )}
              >
                {test
                  ? hit
                    ? fmt(labels.testResult, {
                        status: hit.rule.status,
                        to: hit.to ?? "",
                        from: hit.rule.from,
                      })
                    : labels.testNone
                  : ""}
              </p>
            </div>
          </div>
          {shown.length ? (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{labels.from}</TableHead>
                    <TableHead>{labels.to}</TableHead>
                    <TableHead>{labels.status}</TableHead>
                    <TableHead>{labels.match}</TableHead>
                    <TableHead className="text-right">{labels.hits}</TableHead>
                    <TableHead>{labels.lastHit}</TableHead>
                    <TableHead>{labels.enabled}</TableHead>
                    <TableHead className="w-20" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((r) => (
                    <TableRow
                      key={r.id}
                      className={cn(
                        !r.enabled && "text-muted-foreground",
                        hit?.rule.id === r.id && "bg-success/10"
                      )}
                    >
                      <TableCell className="max-w-56 truncate font-mono text-xs">
                        {r.from}
                      </TableCell>
                      <TableCell className="max-w-56 truncate font-mono text-xs">
                        <span className="inline-flex items-center gap-1">
                          <ArrowRightIcon className="size-3 text-muted-foreground" />
                          {r.to}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            r.status === 301 || r.status === 308
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {r.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{labels.matches[r.match]}</TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden
                            className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted @lg:block"
                          >
                            <span
                              className="block h-full rounded-full bg-[var(--chart-1)]"
                              style={{ width: `${(r.hits / maxHits) * 100}%` }}
                            />
                          </span>
                          <span className="tabular-nums">
                            {new Intl.NumberFormat(locale ?? "en-US").format(
                              r.hits
                            )}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap">
                        {r.lastHit
                          ? formatDateTime(r.lastHit, locale)
                          : labels.never}
                      </TableCell>
                      <TableCell>
                        <Switch
                          aria-label={`${labels.enabled}: ${r.from}`}
                          checked={r.enabled}
                          onCheckedChange={(v) =>
                            setRules(
                              rules.map((x) =>
                                x.id === r.id ? { ...x, enabled: v } : x
                              )
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <span className="flex justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={fmt(labels.edit, { from: r.from })}
                            onClick={() => setEditing(r)}
                          >
                            <PencilIcon />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={fmt(labels.remove, { from: r.from })}
                            onClick={() =>
                              setRules(rules.filter((x) => x.id !== r.id))
                            }
                          >
                            <Trash2Icon />
                          </Button>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              {labels.empty}
            </p>
          )}
        </UnderlineTabsContent>
        <UnderlineTabsContent value="broken">
          {brokenLinks.length ? (
            <ul className="flex flex-col divide-y rounded-lg border">
              {brokenLinks.map((b) => {
                const done = fixed.includes(b.url)
                return (
                  <li
                    key={b.url}
                    className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm"
                  >
                    <Badge variant="destructive">404</Badge>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span
                        className={cn(
                          "truncate font-mono text-xs",
                          done && "line-through"
                        )}
                      >
                        {b.url}
                      </span>
                      {b.referrer ? (
                        <span className="truncate text-xs text-muted-foreground">
                          {labels.referrer}: {b.referrer}
                        </span>
                      ) : null}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {b.hits} {labels.hits.toLowerCase()} · {labels.lastSeen}{" "}
                      {formatDateTime(b.lastSeen, locale)}
                    </span>
                    {done ? (
                      <Undo2Icon className="size-4 text-success" aria-hidden />
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setEditing({
                            id: "",
                            from: b.url,
                            to: "/",
                            status: 301,
                            match: "exact",
                            enabled: true,
                            hits: 0,
                            note: b.referrer
                              ? `${labels.referrer}: ${b.referrer}`
                              : undefined,
                          })
                        }
                      >
                        {labels.createRedirect}
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{labels.noBroken}</p>
          )}
        </UnderlineTabsContent>
        <UnderlineTabsContent value="import" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{labels.csvHint}</p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id={`${id}-file`}
              type="file"
              accept=".csv,text/csv,text/plain"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) file.text().then(setCsv)
                e.target.value = ""
              }}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById(`${id}-file`)?.click()}
            >
              <FileUpIcon /> {labels.chooseFile}
            </Button>
          </div>
          <Label htmlFor={`${id}-csv`} className="sr-only">
            {labels.import}
          </Label>
          <Textarea
            id={`${id}-csv`}
            rows={6}
            value={csv}
            placeholder={labels.csvPlaceholder}
            spellCheck={false}
            className="font-mono text-xs"
            onChange={(e) => setCsv(e.target.value)}
          />
          {parsed ? (
            <div className="flex flex-col gap-2" role="status">
              <p className="text-sm">
                {fmt(labels.preview, {
                  n: parsed.rules.length,
                  e: parsed.errors.length,
                })}
              </p>
              {parsed.errors.length ? (
                <ul className="flex flex-col gap-1 text-xs text-destructive">
                  {parsed.errors.map((e) => (
                    <li key={e.line}>
                      {fmt(labels.rowError, { n: e.line, error: e.error })}
                    </li>
                  ))}
                </ul>
              ) : null}
              <Button
                className="self-start"
                disabled={!parsed.rules.length}
                onClick={() => {
                  setRules([...rules, ...parsed.rules])
                  setCsv("")
                  setTab("rules")
                }}
              >
                {fmt(labels.importRows, { n: parsed.rules.length })}
              </Button>
            </div>
          ) : null}
        </UnderlineTabsContent>
      </UnderlineTabs>
      <RuleDialog
        rule={editing}
        labels={labels}
        taken={rules.filter((r) => r.id !== editing?.id).map((r) => r.from)}
        onClose={() => setEditing(null)}
        onSave={(rule) => {
          if (rule.id) setRules(rules.map((r) => (r.id === rule.id ? rule : r)))
          else {
            setRules([{ ...rule, id: cmsId("r") }, ...rules])
            const broken = brokenLinks.find((b) => b.url === rule.from)
            if (broken) setFixed((f) => [...f, broken.url])
          }
          setEditing(null)
        }}
      />
    </div>
  )
}

function RuleDialog({
  rule,
  labels,
  taken,
  onClose,
  onSave,
}: {
  rule: RedirectRule | null
  labels: RedirectsManagerLabels
  taken: string[]
  onClose: () => void
  onSave: (rule: RedirectRule) => void
}) {
  return (
    <Dialog open={!!rule} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {rule ? (
          <RuleForm
            key={rule.id || rule.from}
            rule={rule}
            labels={labels}
            taken={taken}
            onCancel={onClose}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function RuleForm({
  rule: initial,
  labels,
  taken,
  onCancel,
  onSave,
}: {
  rule: RedirectRule
  labels: RedirectsManagerLabels
  taken: string[]
  onCancel: () => void
  onSave: (rule: RedirectRule) => void
}) {
  const [rule, setRule] = React.useState(initial)
  const id = React.useId()
  let error: string | null = null
  if (rule.match === "regex") {
    try {
      new RegExp(rule.from)
    } catch {
      error = labels.invalidRegex
    }
  }
  if (taken.includes(rule.from)) error = labels.duplicate
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!error) onSave(rule)
      }}
    >
      <DialogHeader>
        <DialogTitle>{rule.id ? labels.editRule : labels.newRule}</DialogTitle>
        <DialogDescription>{labels.ruleHint}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-from`}>{labels.from}</Label>
        <Input
          id={`${id}-from`}
          required
          value={rule.from}
          className="font-mono"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => setRule({ ...rule, from: e.target.value })}
        />
        {error ? (
          <p id={`${id}-err`} className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-to`}>{labels.to}</Label>
        <Input
          id={`${id}-to`}
          required
          value={rule.to}
          className="font-mono"
          onChange={(e) => setRule({ ...rule, to: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-status`}>{labels.status}</Label>
          <NativeSelect
            id={`${id}-status`}
            value={rule.status}
            onChange={(e) =>
              setRule({
                ...rule,
                status: Number(e.target.value) as RedirectRule["status"],
              })
            }
          >
            {([301, 302, 307, 308] as const).map((code) => (
              <NativeSelectOption key={code} value={code}>
                {labels.statusNames[code]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-match`}>{labels.match}</Label>
          <NativeSelect
            id={`${id}-match`}
            value={rule.match}
            onChange={(e) =>
              setRule({
                ...rule,
                match: e.target.value as RedirectRule["match"],
              })
            }
          >
            {(["exact", "wildcard", "regex"] as const).map((m) => (
              <NativeSelectOption key={m} value={m}>
                {labels.matches[m]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-note`}>{labels.note}</Label>
        <Input
          id={`${id}-note`}
          value={rule.note ?? ""}
          onChange={(e) => setRule({ ...rule, note: e.target.value })}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" disabled={!!error}>
          {labels.save}
        </Button>
      </DialogFooter>
    </form>
  )
}
