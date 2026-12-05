"use client"

import { CodeIcon, TriangleAlertIcon, WorkflowIcon } from "lucide-react"
import * as React from "react"

import {
  MailFiltersBuilder,
  type MailFiltersBuilderLabels,
  type MailRule,
  type MailVacationSettings,
} from "@/components/opngw/mail-settings"
import { cn } from "@/lib/utils"

const q = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`

/**
 * Sieve (RFC 5228) for rules built in `MailFiltersBuilder`, with the `fileinto`, `imap4flags`,
 * `copy`, `regex`, `body` and (for `vacation`) `vacation` and `date` extensions as needed.
 * `folderName` maps folder ids to mailbox names.
 */
export function rulesToSieve(
  rules: MailRule[],
  {
    folderName = (id: string) => id,
    labelName = (id: string) => id,
    vacation,
    from,
  }: {
    folderName?: (id: string) => string
    labelName?: (id: string) => string
    vacation?: MailVacationSettings
    /** The address vacation answers come from. */
    from?: string
  } = {}
) {
  const req = new Set<string>()
  const blocks: string[] = []
  for (const rule of rules.filter((r) => r.enabled)) {
    const tests = rule.conditions.map((c) => {
      const match =
        c.operator === "matches"
          ? (req.add("regex"), ":regex")
          : c.operator === "is"
            ? ":is"
            : ":contains"
      let test: string
      switch (c.field) {
        case "from":
          test = `address ${match} "from" ${q(c.value)}`
          break
        case "to":
          test = `address ${match} ["to", "cc"] ${q(c.value)}`
          break
        case "subject":
          test = `header ${match} "subject" ${q(c.value)}`
          break
        case "body":
          req.add("body")
          test = `body :text ${match} ${q(c.value)}`
          break
        case "listId":
          test = `header ${match} "list-id" ${q(c.value)}`
          break
        case "hasAttachment":
          test = `header :contains "content-type" "multipart/mixed"`
          break
      }
      return c.operator === "notContains"
        ? `not ${test.replace(":contains", ":contains")}`
        : test
    })
    const test =
      tests.length === 1
        ? tests[0]
        : `${rule.match === "all" ? "allof" : "anyof"}(${tests.join(",\n      ")})`
    const actions = rule.actions.map((a) => {
      switch (a.kind) {
        case "move":
          req.add("fileinto")
          return `fileinto ${q(folderName(a.value ?? ""))};`
        case "label":
          req.add("fileinto")
          req.add("copy")
          return `fileinto :copy ${q(labelName(a.value ?? ""))};`
        case "forward":
          req.add("copy")
          return `redirect :copy ${q(a.value ?? "")};`
        case "markRead":
          req.add("imap4flags")
          return `addflag "\\\\Seen";`
        case "star":
          req.add("imap4flags")
          return `addflag "\\\\Flagged";`
        case "archive":
          req.add("fileinto")
          return `fileinto "Archive";`
        case "delete":
          return "discard;"
        case "neverSpam":
          return "keep;"
      }
    })
    if (rule.stop) actions.push("stop;")
    blocks.push(
      `# ${rule.name}\nif ${test} {\n    ${actions.join("\n    ")}\n}`
    )
  }
  if (vacation?.enabled) blocks.push(vacationToSieve(vacation, from, req))
  const head = req.size
    ? `require [${[...req].sort().map(q).join(", ")}];\n\n`
    : ""
  return `${head}${blocks.join("\n\n")}\n`
}

/** A vacation responder as Sieve (`vacation` extension, date range through `date`). */
export function vacationToSieve(
  v: MailVacationSettings,
  from?: string,
  req = new Set<string>()
) {
  req.add("vacation")
  const conds: string[] = []
  if (v.start) {
    req.add("date")
    req.add("relational")
    conds.push(`currentdate :value "ge" "date" ${q(v.start)}`)
  }
  if (v.end) {
    req.add("date")
    req.add("relational")
    conds.push(`currentdate :value "le" "date" ${q(v.end)}`)
  }
  const action = `vacation :days ${v.interval ?? 4} :subject ${q(v.subject)}${from ? ` :from ${q(from)}` : ""}\n        ${q(v.message)};`
  const body = conds.length
    ? `if allof(${conds.join(", ")}) {\n    ${action}\n}`
    : action
  return `# Vacation responder${v.contactsOnly ? " (the server limits it to contacts)" : ""}\n${body}`
}

/** A few structural checks: balanced braces and quotes, statements ending with `;`. */
export function lintSieve(script: string): { line: number; message: string }[] {
  const issues: { line: number; message: string }[] = []
  let depth = 0
  let inString = false
  let line = 1
  for (let i = 0; i < script.length; i++) {
    const ch = script[i]
    if (ch === "\n") line++
    if (inString) {
      if (ch === "\\") i++
      else if (ch === '"') inString = false
      continue
    }
    if (ch === "#") {
      while (i < script.length && script[i] !== "\n") i++
      line++
      continue
    }
    if (ch === '"') inString = true
    else if (ch === "{") depth++
    else if (ch === "}") {
      depth--
      if (depth < 0) {
        issues.push({ line, message: "Unexpected }" })
        depth = 0
      }
    }
  }
  if (inString) issues.push({ line, message: "Unterminated string" })
  if (depth > 0) issues.push({ line, message: `${depth} unclosed {` })
  return issues
}

const KEYWORDS =
  /\b(require|if|elsif|else|stop|keep|discard|fileinto|redirect|addflag|setflag|removeflag|vacation|reject|allof|anyof|not|header|address|envelope|exists|size|body|currentdate|true|false)\b/
const TOKEN =
  /("(?:[^"\\]|\\.)*"?)|(#[^\n]*)|(:[a-z]+)|(\b\d+[KMG]?\b)|([A-Za-z_]+)|([\s\S])/g

function highlight(script: string) {
  const out: React.ReactNode[] = []
  let i = 0
  for (const m of script.matchAll(TOKEN)) {
    const [text, str, comment, tag, num, word] = m
    const cls = str
      ? "text-emerald-600 dark:text-emerald-400"
      : comment
        ? "text-muted-foreground italic"
        : tag
          ? "text-sky-600 dark:text-sky-400"
          : num
            ? "text-amber-600 dark:text-amber-400"
            : word && KEYWORDS.test(word)
              ? "font-semibold text-violet-600 dark:text-violet-400"
              : undefined
    out.push(
      cls ? (
        <span key={i++} className={cls}>
          {text}
        </span>
      ) : (
        text
      )
    )
  }
  return out
}

/** A Sieve code area: line numbers, light syntax colours, Tab inserts spaces. */
export function SieveCodeArea({
  value,
  onChange,
  readOnly,
  label,
  className,
}: {
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  label: string
  className?: string
}) {
  const lines = value.split("\n").length
  const issues = lintSieve(value)
  const bad = new Set(issues.map((i) => i.line))
  const text = "font-mono text-[13px] leading-5 whitespace-pre"
  return (
    <div
      className={cn(
        "flex min-h-0 overflow-auto rounded-lg border bg-muted/30",
        className
      )}
    >
      <div
        aria-hidden
        className={cn(
          text,
          "sticky left-0 z-10 shrink-0 border-r bg-muted/60 px-2 py-2 text-right text-muted-foreground select-none"
        )}
      >
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={cn(bad.has(i + 1) && "text-destructive")}>
            {i + 1}
          </div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        <pre
          aria-hidden
          className={cn(text, "pointer-events-none m-0 min-h-full px-3 py-2")}
        >
          {highlight(value)}
          {"\n"}
        </pre>
        <textarea
          aria-label={label}
          spellCheck={false}
          readOnly={readOnly}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Tab" || readOnly) return
            e.preventDefault()
            const el = e.currentTarget
            const s = el.selectionStart
            const next = `${value.slice(0, s)}    ${value.slice(el.selectionEnd)}`
            onChange?.(next)
            requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4))
          }}
          className={cn(
            text,
            "absolute inset-0 resize-none overflow-hidden bg-transparent px-3 py-2 text-transparent caret-foreground outline-none selection:bg-primary/25"
          )}
        />
      </div>
    </div>
  )
}

export interface SieveEditorLabels {
  title: string
  visual: string
  code: string
  modes: string
  script: string
  generated: string
  diverged: string
  issues: string
  builder?: Partial<MailFiltersBuilderLabels>
}

export const SIEVE_EDITOR_LABELS: SieveEditorLabels = {
  title: "Sieve filters",
  visual: "Rule builder",
  code: "Sieve code",
  modes: "Editor mode",
  script: "Sieve script",
  generated: "Generated from the rules; edit to take over in code.",
  diverged: "This script was edited by hand. Changing rules replaces it.",
  issues: "Problems",
}

/**
 * Server-side filters as Sieve, in two modes: the visual rule builder (generating the script
 * with `rulesToSieve`, vacation included) and the raw script with line numbers, colours and
 * structural checks. Hand edits are kept until the rules change again.
 */
export function SieveEditor({
  rules,
  onRulesChange,
  script,
  onScriptChange,
  vacation,
  from,
  folders = [],
  mailLabels = [],
  labels: custom,
  className,
}: {
  rules: MailRule[]
  onRulesChange: (rules: MailRule[]) => void
  /** The active script; generated from `rules` while it is undefined. */
  script?: string
  onScriptChange: (script: string) => void
  vacation?: MailVacationSettings
  from?: string
  folders?: { id: string; name: string }[]
  mailLabels?: { id: string; name: string }[]
  labels?: Partial<SieveEditorLabels>
  className?: string
}) {
  const labels = { ...SIEVE_EDITOR_LABELS, ...custom }
  const [mode, setMode] = React.useState<"visual" | "code">("visual")
  const generate = (r: MailRule[]) =>
    rulesToSieve(r, {
      folderName: (id) => folders.find((f) => f.id === id)?.name ?? id,
      labelName: (id) => mailLabels.find((l) => l.id === id)?.name ?? id,
      vacation,
      from,
    })
  const generated = generate(rules)
  const value = script ?? generated
  const diverged = script !== undefined && script !== generated
  const issues = lintSieve(value)
  return (
    <section
      aria-label={labels.title}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex-1 font-medium">{labels.title}</h3>
        <div
          role="group"
          aria-label={labels.modes}
          className="flex rounded-lg border p-0.5"
        >
          {(
            [
              [
                "visual",
                labels.visual,
                <WorkflowIcon key="v" className="size-3.5" />,
              ],
              ["code", labels.code, <CodeIcon key="c" className="size-3.5" />],
            ] as const
          ).map(([m, text, icon]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium",
                mode === m
                  ? "bg-muted"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {icon} {text}
            </button>
          ))}
        </div>
      </div>
      {diverged ? (
        <p className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          <TriangleAlertIcon className="size-3.5" /> {labels.diverged}
        </p>
      ) : null}
      {mode === "visual" ? (
        <div className="grid gap-4 xl:grid-cols-[1fr_24rem]">
          <MailFiltersBuilder
            rules={rules}
            onChange={(r) => {
              onRulesChange(r)
              onScriptChange(generate(r))
            }}
            folders={folders}
            mailLabels={mailLabels}
            labels={labels.builder}
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="text-xs text-muted-foreground">{labels.generated}</p>
            <SieveCodeArea
              value={value}
              readOnly
              label={labels.script}
              className="max-h-[32rem]"
            />
          </div>
        </div>
      ) : (
        <>
          <SieveCodeArea
            value={value}
            onChange={onScriptChange}
            label={labels.script}
            className="h-[28rem]"
          />
          {issues.length ? (
            <ul
              aria-label={labels.issues}
              className="flex flex-col gap-1 text-xs text-destructive"
            >
              {issues.map((i, k) => (
                <li key={k}>
                  {i.line}: {i.message}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </section>
  )
}
