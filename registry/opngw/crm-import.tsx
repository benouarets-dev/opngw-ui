"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleCheckIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  TriangleAlertIcon,
  UploadIcon,
  WandSparklesIcon,
} from "lucide-react"
import * as React from "react"

import { fill, formatNumber, mergeLabels } from "@/components/opngw/crm"
import type {
  PropertyDef,
  PropertyType,
} from "@/components/opngw/crm-properties-panel"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * CSV and detection
 * ---------------------------------------------------------------------------------------------- */

/** Parses CSV text (quotes, escaped quotes, CRLF); the delimiter is detected from , ; or tab. */
export function parseCsv(text: string): string[][] {
  const first = text.split(/\r?\n/, 1)[0] ?? ""
  const delimiter = [",", ";", "\t"].sort(
    (a, b) => first.split(b).length - first.split(a).length
  )[0]!
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === delimiter) {
      row.push(cell)
      cell = ""
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      if (row.some((x) => x.trim() !== "")) rows.push(row)
      row = []
      cell = ""
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x.trim() !== "")) rows.push(row)
  return rows
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i
const PHONE = /^\+?[\d\s().-]{6,}$/
const DATE = /^\d{4}-\d{2}-\d{2}$|^\d{1,2}[./]\d{1,2}[./]\d{2,4}$/
const NUMBER = /^-?[\d.,\s]+$/

/** Guesses the type of a column from its values. */
export function detectType(values: string[]): PropertyType {
  const sample = values
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 50)
  if (!sample.length) return "text"
  const all = (re: RegExp) => sample.every((v) => re.test(v))
  if (all(EMAIL)) return "email"
  if (all(DATE)) return "date"
  if (all(NUMBER) && sample.some((v) => /\d/.test(v))) return "number"
  if (all(PHONE)) return "phone"
  if (all(URL_RE)) return "url"
  if (sample.every((v) => /^(true|false|yes|no|ja|nein|0|1)$/i.test(v)))
    return "checkbox"
  return "text"
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")

/** Converts a CSV cell to a property value, or returns an error key. */
export function coerce(
  def: PropertyDef,
  raw: string
): { value?: unknown; error?: "email" | "number" | "date" | "url" | "option" } {
  const v = raw.trim()
  if (v === "") return { value: null }
  switch (def.type) {
    case "email":
      return EMAIL.test(v) ? { value: v.toLowerCase() } : { error: "email" }
    case "number":
    case "currency":
    case "rating": {
      const n = Number(
        v
          .replace(/\s/g, "")
          .replace(/,(\d{1,2})$/, ".$1")
          .replace(/[,]/g, "")
      )
      return Number.isFinite(n) ? { value: n } : { error: "number" }
    }
    case "date": {
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return { value: v }
      const m = /^(\d{1,2})[./](\d{1,2})[./](\d{2,4})$/.exec(v)
      if (!m) return { error: "date" }
      const year = m[3]!.length === 2 ? `20${m[3]}` : m[3]
      return {
        value: `${year}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`,
      }
    }
    case "url":
      return URL_RE.test(v)
        ? { value: v.startsWith("http") ? v : `https://${v}` }
        : { error: "url" }
    case "checkbox":
      return { value: /^(true|yes|ja|1)$/i.test(v) }
    case "select": {
      const o = def.options?.find(
        (x) => norm(x.value) === norm(v) || norm(x.label) === norm(v)
      )
      return o ? { value: o.value } : { error: "option" }
    }
    case "multi-select":
      return {
        value: v
          .split(/[;|]/)
          .map((x) => x.trim())
          .filter(Boolean),
      }
    default:
      return { value: v }
  }
}

/* ------------------------------------------------------------------------------------------------
 * Types and labels
 * ---------------------------------------------------------------------------------------------- */

/** How to treat a row that matches an existing record. */
export type DuplicateAction = "update" | "skip" | "create"

/** A property that identifies duplicates ("email", "domain"). */
export interface DedupeKey {
  key: string
  label: string
}

/** What `onImport` receives. */
export interface ImportRequest {
  fileName: string
  /** Column index → property key (unmapped columns are absent). */
  mapping: Record<number, string>
  /** Properties created during mapping. */
  newProperties: PropertyDef[]
  dedupeKey: string | null
  onDuplicate: DuplicateAction
  /** The rows as property values, without the skipped ones. */
  records: Record<string, unknown>[]
  /** Rows that match an existing record by the dedupe key. */
  duplicates: number
}

/** What the import reports back for the summary. */
export interface ImportResult {
  created: number
  updated: number
  skipped: number
  errors: { row: number; message: string }[]
}

/** The texts of the import wizard. */
export interface CrmImportLabels {
  steps: {
    upload: string
    map: string
    dedupe: string
    preview: string
    summary: string
  }
  /** `{n}` of `{total}`. */
  stepOf: string
  back: string
  next: string
  import: string
  importing: string
  upload: {
    title: string
    description: string
    drop: string
    choose: string
    or: string
    paste: string
    pastePlaceholder: string
    usePaste: string
    sample: string
    /** `{rows}` rows, `{columns}` columns. */
    parsed: string
    header: string
    invalid: string
  }
  map: {
    title: string
    description: string
    column: string
    samples: string
    detected: string
    property: string
    skip: string
    create: string
    autoMatch: string
    /** `{count}` of `{total}`. */
    matched: string
    /** `{names}`. */
    required: string
    duplicate: string
  }
  types: Record<PropertyType, string>
  dedupe: {
    title: string
    description: string
    key: string
    none: string
    action: string
    actions: Record<DuplicateAction, string>
    /** `{count}` rows match existing records. */
    found: string
    /** `{count}` duplicates inside the file. */
    inFile: string
  }
  preview: {
    title: string
    description: string
    valid: string
    errors: string
    duplicates: string
    skipErrors: string
    row: string
    /** `{count}` more rows. */
    more: string
    messages: Record<
      "email" | "number" | "date" | "url" | "option" | "required",
      string
    >
  }
  summary: {
    title: string
    created: string
    updated: string
    skipped: string
    errors: string
    download: string
    again: string
    /** `{row}`. */
    row: string
  }
}

export const CRM_IMPORT_LABELS: CrmImportLabels = {
  steps: {
    upload: "Upload",
    map: "Map columns",
    dedupe: "Duplicates",
    preview: "Preview",
    summary: "Done",
  },
  stepOf: "Step {n} of {total}",
  back: "Back",
  next: "Next",
  import: "Import",
  importing: "Importing…",
  upload: {
    title: "Upload a CSV file",
    description:
      "The first row holds the column names. Comma, semicolon and tab separated files work.",
    drop: "Drop a CSV file here",
    choose: "Choose file",
    or: "or",
    paste: "Paste CSV",
    pastePlaceholder:
      "first_name,last_name,email\nMaya,Lindqvist,maya@northwind.example",
    usePaste: "Use pasted text",
    sample: "Use a sample file",
    parsed: "{rows} rows · {columns} columns",
    header: "The first row is the header",
    invalid: "This file has no rows.",
  },
  map: {
    title: "Map columns to properties",
    description:
      "Columns are matched by name and their values' type; check and adjust.",
    column: "Column in file",
    samples: "Sample values",
    detected: "Detected",
    property: "Property",
    skip: "Don't import",
    create: "Create property “{name}”",
    autoMatch: "Auto-match again",
    matched: "{count} of {total} columns mapped",
    required: "Required properties are not mapped: {names}",
    duplicate: "Mapped twice",
  },
  types: {
    text: "Text",
    textarea: "Long text",
    email: "Email",
    phone: "Phone",
    url: "URL",
    number: "Number",
    currency: "Currency",
    date: "Date",
    select: "Select",
    "multi-select": "Multi-select",
    user: "User",
    relation: "Record",
    checkbox: "Yes / no",
    rating: "Rating",
  },
  dedupe: {
    title: "Handle duplicates",
    description: "Rows are matched to existing records by a unique property.",
    key: "Match on",
    none: "Don't check for duplicates",
    action: "When a record exists",
    actions: {
      update: "Update the existing record",
      skip: "Skip the row",
      create: "Create a duplicate",
    },
    found: "{count} rows match existing records",
    inFile: "{count} duplicates inside the file",
  },
  preview: {
    title: "Preview",
    description:
      "Cells with errors are marked. Fix the file or skip those rows.",
    valid: "Ready",
    errors: "With errors",
    duplicates: "Duplicates",
    skipErrors: "Skip rows with errors",
    row: "Row",
    more: "{count} more rows",
    messages: {
      email: "Not an email address",
      number: "Not a number",
      date: "Not a date",
      url: "Not a URL",
      option: "Not one of the options",
      required: "Required",
    },
  },
  summary: {
    title: "Import finished",
    created: "Created",
    updated: "Updated",
    skipped: "Skipped",
    errors: "Errors",
    download: "Download error report",
    again: "Import another file",
    row: "Row {row}",
  },
}

type Step = "upload" | "map" | "dedupe" | "preview" | "summary"
const STEPS: Step[] = ["upload", "map", "dedupe", "preview", "summary"]

/* ------------------------------------------------------------------------------------------------
 * Wizard
 * ---------------------------------------------------------------------------------------------- */

/**
 * A CSV import wizard (HubSpot / Attio import): upload (file, drop or paste), column → property
 * mapping with auto-match by name and type detection (email, phone, number, date, URL, yes / no),
 * "create property" for unknown columns, duplicate rules (match on email or domain; update, skip
 * or create), a preview with per-cell validation, and a summary with an error report download.
 *
 * Nothing is uploaded: `onImport` receives the mapped records and returns the result (or a
 * promise of it). Variants: `layout` "steps" (stepper on top) or "sidebar"; `sample` offers a
 * sample file; `previewRows`.
 */
export function CrmImport({
  properties,
  dedupeKeys = [],
  existing = [],
  onImport,
  sample,
  objectName = "contacts",
  layout = "steps",
  previewRows = 8,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The properties of the target object; `required` ones are those in `requiredKeys`. */
  properties: (PropertyDef & { required?: boolean; aliases?: string[] })[]
  /** Unique properties to dedupe on, e.g. email for people, domain for companies. */
  dedupeKeys?: DedupeKey[]
  /** Existing records' values, to count duplicates. */
  existing?: Record<string, unknown>[]
  onImport: (request: ImportRequest) => ImportResult | Promise<ImportResult>
  /** A sample file the user can load with one click. */
  sample?: { name: string; text: string }
  /** For the texts: "contacts", "companies". */
  objectName?: string
  layout?: "steps" | "sidebar"
  previewRows?: number
  locale?: string
  labels?: Partial<CrmImportLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_IMPORT_LABELS, custom)
  const [step, setStep] = React.useState<Step>("upload")
  const [fileName, setFileName] = React.useState("")
  const [table, setTable] = React.useState<string[][]>([])
  const [mapping, setMapping] = React.useState<Record<number, string>>({})
  const [created, setCreated] = React.useState<PropertyDef[]>([])
  const [dedupeKey, setDedupeKey] = React.useState<string | null>(
    dedupeKeys[0]?.key ?? null
  )
  const [onDuplicate, setOnDuplicate] =
    React.useState<DuplicateAction>("update")
  const [skipErrors, setSkipErrors] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const [result, setResult] = React.useState<ImportResult | null>(null)

  const allProps = [...properties, ...created]
  const header = table[0] ?? []
  const body = table.slice(1)
  const columnTypes = header.map((_, i) =>
    detectType(body.map((r) => r[i] ?? ""))
  )
  const index = STEPS.indexOf(step)

  function autoMatch(head: string[], rows: string[][]) {
    const used = new Set<string>()
    const next: Record<number, string> = {}
    head.forEach((h, i) => {
      const n = norm(h)
      const type = detectType(rows.map((r) => r[i] ?? ""))
      const match =
        properties.find(
          (p) =>
            !used.has(p.key) &&
            (norm(p.key) === n ||
              norm(p.label) === n ||
              p.aliases?.some((a) => norm(a) === n))
        ) ??
        (type === "email"
          ? properties.find((p) => !used.has(p.key) && p.type === "email")
          : undefined)
      if (match) {
        next[i] = match.key
        used.add(match.key)
      }
    })
    return next
  }

  function load(name: string, text: string) {
    const rows = parseCsv(text)
    setFileName(name)
    setTable(rows)
    setMapping(autoMatch(rows[0] ?? [], rows.slice(1)))
    setCreated([])
  }

  async function readFile(file: File | undefined) {
    if (!file) return
    load(file.name, await file.text())
  }

  // Records, validation and duplicates.
  const required = properties.filter((p) => p.required)
  const mappedKeys = Object.values(mapping)
  const missing = required.filter((p) => !mappedKeys.includes(p.key))
  const twice = new Set(
    mappedKeys.filter((k, i) => mappedKeys.indexOf(k) !== i)
  )
  const parsed = body.map((row, r) => {
    const values: Record<string, unknown> = {}
    const errors: Record<string, string> = {}
    for (const [col, key] of Object.entries(mapping)) {
      const def = allProps.find((p) => p.key === key)
      if (!def) continue
      const { value, error } = coerce(def, row[Number(col)] ?? "")
      if (error) errors[key] = labels.preview.messages[error]
      else values[key] = value
    }
    for (const p of required) {
      if (
        mappedKeys.includes(p.key) &&
        (values[p.key] === null || values[p.key] === undefined) &&
        !errors[p.key]
      )
        errors[p.key] = labels.preview.messages.required
    }
    return { row: r + 2, values, errors }
  })
  const existingKeys = new Set(
    dedupeKey
      ? existing
          .map((e) => String(e[dedupeKey] ?? "").toLowerCase())
          .filter(Boolean)
      : []
  )
  const seen = new Map<string, number>()
  let inFile = 0
  const withDup = parsed.map((p) => {
    const k = dedupeKey ? String(p.values[dedupeKey] ?? "").toLowerCase() : ""
    const existingMatch = !!k && existingKeys.has(k)
    const fileDup = !!k && seen.has(k)
    if (fileDup) inFile++
    if (k) seen.set(k, (seen.get(k) ?? 0) + 1)
    return { ...p, duplicate: existingMatch, fileDup }
  })
  const errorRows = withDup.filter((p) => Object.keys(p.errors).length)
  const dupRows = withDup.filter((p) => p.duplicate)

  async function runImport() {
    setBusy(true)
    const keep = withDup.filter(
      (p) =>
        !(skipErrors && Object.keys(p.errors).length) &&
        !(p.duplicate && onDuplicate === "skip")
    )
    try {
      const r = await onImport({
        fileName,
        mapping,
        newProperties: created,
        dedupeKey,
        onDuplicate,
        records: keep.map((p) => p.values),
        duplicates: dupRows.length,
      })
      setResult({
        ...r,
        errors: [
          ...(skipErrors
            ? errorRows.map((p) => ({
                row: p.row,
                message: Object.entries(p.errors)
                  .map(
                    ([k, m]) =>
                      `${allProps.find((x) => x.key === k)?.label ?? k}: ${m}`
                  )
                  .join("; "),
              }))
            : []),
          ...r.errors,
        ],
      })
      setStep("summary")
    } finally {
      setBusy(false)
    }
  }

  function downloadErrors() {
    if (!result) return
    const csv = [
      "row,error",
      ...result.errors.map(
        (e) => `${e.row},"${e.message.replace(/"/g, '""')}"`
      ),
    ].join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `${fileName.replace(/\.csv$/i, "") || "import"}-errors.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const canNext =
    (step === "upload" && body.length > 0) ||
    (step === "map" &&
      missing.length === 0 &&
      twice.size === 0 &&
      mappedKeys.length > 0) ||
    step === "dedupe"

  const stepper = (
    <ol
      aria-label={fill(labels.stepOf, { n: index + 1, total: STEPS.length })}
      className={cn(
        layout === "sidebar"
          ? "flex flex-col gap-1"
          : "flex flex-wrap items-center gap-2"
      )}
    >
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            aria-current={s === step ? "step" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm",
              s === step
                ? "bg-primary/10 font-medium text-primary"
                : i < index
                  ? "text-foreground"
                  : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                i < index
                  ? "bg-success text-white"
                  : s === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
              )}
            >
              {i < index ? <CheckIcon className="size-3.5" /> : i + 1}
            </span>
            {labels.steps[s]}
          </span>
          {layout === "steps" && i < STEPS.length - 1 && (
            <span aria-hidden className="h-px w-6 bg-border" />
          )}
        </li>
      ))}
    </ol>
  )

  return (
    <section
      data-slot="crm-import"
      className={cn(
        "rounded-2xl border bg-card",
        layout === "sidebar"
          ? "grid md:grid-cols-[13rem_1fr]"
          : "flex flex-col",
        className
      )}
    >
      <div
        className={cn(
          "p-4",
          layout === "sidebar"
            ? "border-b md:border-r md:border-b-0"
            : "border-b"
        )}
      >
        {stepper}
      </div>
      <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        {step === "upload" && (
          <UploadStep
            labels={labels}
            sample={sample}
            fileName={fileName}
            rows={body.length}
            columns={header.length}
            onFile={readFile}
            onText={(text, name) => load(name ?? "pasted.csv", text)}
          />
        )}
        {step === "map" && (
          <div className="flex flex-col gap-3">
            <header className="flex flex-wrap items-start gap-2">
              <div className="flex-1">
                <h2 className="text-base font-semibold">{labels.map.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {labels.map.description}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMapping(autoMatch(header, body))}
              >
                <WandSparklesIcon />
                {labels.map.autoMatch}
              </Button>
            </header>
            <p className="text-sm" aria-live="polite">
              {fill(labels.map.matched, {
                count: mappedKeys.length,
                total: header.length,
              })}
            </p>
            {missing.length > 0 && (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning"
              >
                <TriangleAlertIcon className="size-4" />
                {fill(labels.map.required, {
                  names: missing.map((m) => m.label).join(", "),
                })}
              </p>
            )}
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-2 text-left font-medium">
                      {labels.map.column}
                    </th>
                    <th scope="col" className="px-3 py-2 text-left font-medium">
                      {labels.map.samples}
                    </th>
                    <th scope="col" className="px-3 py-2 text-left font-medium">
                      {labels.map.detected}
                    </th>
                    <th scope="col" className="px-3 py-2 text-left font-medium">
                      {labels.map.property}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {header.map((h, i) => {
                    const key = mapping[i]
                    return (
                      <tr key={i} data-mapped={key ? "" : undefined}>
                        <th
                          scope="row"
                          className="px-3 py-2 text-left font-medium"
                        >
                          <span className="flex items-center gap-1.5">
                            {key ? (
                              <CircleCheckIcon className="size-4 text-success" />
                            ) : (
                              <span className="size-4 rounded-full border-2 border-dashed" />
                            )}
                            {h || `#${i + 1}`}
                          </span>
                        </th>
                        <td className="max-w-56 truncate px-3 py-2 text-muted-foreground">
                          {body
                            .slice(0, 3)
                            .map((r) => r[i])
                            .filter(Boolean)
                            .join(", ")}
                        </td>
                        <td className="px-3 py-2">
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs">
                            {labels.types[columnTypes[i]!]}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <NativeSelect
                            size="sm"
                            aria-label={`${labels.map.property}: ${h}`}
                            aria-invalid={
                              key && twice.has(key) ? true : undefined
                            }
                            value={key ?? ""}
                            onChange={(e) => {
                              const v = e.target.value
                              if (v === "__create") {
                                const def: PropertyDef = {
                                  key: norm(h) || `column_${i}`,
                                  label: h || `Column ${i + 1}`,
                                  type: columnTypes[i]!,
                                  custom: true,
                                }
                                setCreated((c) => [
                                  ...c.filter((x) => x.key !== def.key),
                                  def,
                                ])
                                setMapping((m) => ({ ...m, [i]: def.key }))
                                return
                              }
                              setMapping((m) => {
                                const next = { ...m }
                                if (v) next[i] = v
                                else delete next[i]
                                return next
                              })
                            }}
                            className="min-w-48"
                          >
                            <NativeSelectOption value="">
                              {labels.map.skip}
                            </NativeSelectOption>
                            {allProps.map((p) => (
                              <NativeSelectOption key={p.key} value={p.key}>
                                {p.label}
                                {"required" in p && p.required ? " *" : ""}
                              </NativeSelectOption>
                            ))}
                            {!allProps.some((p) => p.key === norm(h)) && (
                              <NativeSelectOption value="__create">
                                {fill(labels.map.create, { name: h })}
                              </NativeSelectOption>
                            )}
                          </NativeSelect>
                          {key && twice.has(key) && (
                            <p className="mt-1 text-xs text-destructive">
                              {labels.map.duplicate}
                            </p>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {step === "dedupe" && (
          <div className="flex flex-col gap-4">
            <header>
              <h2 className="text-base font-semibold">{labels.dedupe.title}</h2>
              <p className="text-sm text-muted-foreground">
                {labels.dedupe.description}
              </p>
            </header>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">
                {labels.dedupe.key}
              </legend>
              {[
                ...dedupeKeys.filter((k) => mappedKeys.includes(k.key)),
                { key: "", label: labels.dedupe.none },
              ].map((k) => (
                <label
                  key={k.key || "none"}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
                >
                  <input
                    type="radio"
                    name="dedupe-key"
                    className="accent-primary"
                    checked={(dedupeKey ?? "") === k.key}
                    onChange={() => setDedupeKey(k.key || null)}
                  />
                  {k.label}
                </label>
              ))}
            </fieldset>
            {dedupeKey && (
              <>
                <p className="text-sm" role="status">
                  <span className="font-medium">
                    {fill(labels.dedupe.found, { count: dupRows.length })}
                  </span>
                  {inFile > 0 && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {fill(labels.dedupe.inFile, { count: inFile })}
                    </span>
                  )}
                </p>
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium">
                    {labels.dedupe.action}
                  </legend>
                  {(["update", "skip", "create"] as const).map((a) => (
                    <label
                      key={a}
                      className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
                    >
                      <input
                        type="radio"
                        name="dedupe-action"
                        className="accent-primary"
                        checked={onDuplicate === a}
                        onChange={() => setOnDuplicate(a)}
                      />
                      {labels.dedupe.actions[a]}
                    </label>
                  ))}
                </fieldset>
              </>
            )}
          </div>
        )}
        {step === "preview" && (
          <div className="flex flex-col gap-3">
            <header>
              <h2 className="text-base font-semibold">
                {labels.preview.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {labels.preview.description}
              </p>
            </header>
            <dl className="grid grid-cols-3 gap-3">
              <Count
                label={labels.preview.valid}
                value={withDup.length - errorRows.length}
                tone="text-success"
                locale={locale}
              />
              <Count
                label={labels.preview.errors}
                value={errorRows.length}
                tone={errorRows.length ? "text-destructive" : undefined}
                locale={locale}
              />
              <Count
                label={labels.preview.duplicates}
                value={dupRows.length}
                tone={dupRows.length ? "text-warning" : undefined}
                locale={locale}
              />
            </dl>
            {errorRows.length > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={skipErrors}
                  onCheckedChange={setSkipErrors}
                />
                {labels.preview.skipErrors}
              </label>
            )}
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-2 py-2 text-left font-medium">
                      {labels.preview.row}
                    </th>
                    {Object.values(mapping).map((k) => (
                      <th
                        key={k}
                        scope="col"
                        className="px-2 py-2 text-left font-medium whitespace-nowrap"
                      >
                        {allProps.find((p) => p.key === k)?.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[
                    ...errorRows,
                    ...withDup.filter((p) => !Object.keys(p.errors).length),
                  ]
                    .slice(0, previewRows)
                    .map((p) => (
                      <tr
                        key={p.row}
                        className={cn(
                          Object.keys(p.errors).length > 0 && "bg-destructive/5"
                        )}
                      >
                        <td className="px-2 py-1.5 text-muted-foreground tabular-nums">
                          {p.row}
                          {p.duplicate && (
                            <span className="ml-1 rounded bg-warning/10 px-1 text-[0.65rem] text-warning">
                              {labels.preview.duplicates}
                            </span>
                          )}
                        </td>
                        {Object.entries(mapping).map(([col, k]) => {
                          const err = p.errors[k]
                          return (
                            <td
                              key={k}
                              className={cn(
                                "max-w-48 truncate px-2 py-1.5",
                                err && "text-destructive"
                              )}
                              title={err}
                            >
                              {err ? (
                                <span className="inline-flex items-center gap-1">
                                  <TriangleAlertIcon
                                    className="size-3.5 shrink-0"
                                    aria-label={err}
                                  />
                                  {body[p.row - 2]?.[Number(col)] || "—"}
                                </span>
                              ) : (
                                String(
                                  Array.isArray(p.values[k])
                                    ? (p.values[k] as string[]).join(", ")
                                    : (p.values[k] ?? "")
                                )
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {withDup.length > previewRows && (
              <p className="text-xs text-muted-foreground">
                {fill(labels.preview.more, {
                  count: withDup.length - previewRows,
                })}
              </p>
            )}
          </div>
        )}
        {step === "summary" && result && (
          <div className="flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-success/10 text-success">
                <CircleCheckIcon className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  {labels.summary.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {fileName} · {objectName}
                </p>
              </div>
            </div>
            <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
              <Count
                label={labels.summary.created}
                value={result.created}
                tone="text-success"
                locale={locale}
              />
              <Count
                label={labels.summary.updated}
                value={result.updated}
                tone="text-info"
                locale={locale}
              />
              <Count
                label={labels.summary.skipped}
                value={result.skipped}
                locale={locale}
              />
              <Count
                label={labels.summary.errors}
                value={result.errors.length}
                tone={result.errors.length ? "text-destructive" : undefined}
                locale={locale}
              />
            </dl>
            {result.errors.length > 0 && (
              <>
                <ul className="max-h-40 w-full overflow-y-auto rounded-lg border text-sm">
                  {result.errors.slice(0, 50).map((e, i) => (
                    <li
                      key={i}
                      className="flex gap-3 border-b px-3 py-1.5 last:border-0"
                    >
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {fill(labels.summary.row, { row: e.row })}
                      </span>
                      <span className="text-destructive">{e.message}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" size="sm" onClick={downloadErrors}>
                  <DownloadIcon />
                  {labels.summary.download}
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTable([])
                setFileName("")
                setResult(null)
                setStep("upload")
              }}
            >
              <UploadIcon />
              {labels.summary.again}
            </Button>
          </div>
        )}
        {step !== "summary" && (
          <footer className="mt-auto flex items-center gap-2 border-t pt-4">
            <span className="text-xs text-muted-foreground">
              {fill(labels.stepOf, { n: index + 1, total: STEPS.length })}
            </span>
            {index > 0 && (
              <Button
                variant="outline"
                className="ml-auto"
                onClick={() => setStep(STEPS[index - 1]!)}
              >
                <ArrowLeftIcon />
                {labels.back}
              </Button>
            )}
            {step === "preview" ? (
              <Button
                onClick={runImport}
                disabled={busy}
                className={cn(index === 0 && "ml-auto")}
              >
                <UploadIcon />
                {busy
                  ? labels.importing
                  : `${labels.import} (${formatNumber(withDup.length - (skipErrors ? errorRows.length : 0) - (onDuplicate === "skip" ? dupRows.length : 0), locale)})`}
              </Button>
            ) : (
              <Button
                onClick={() => setStep(STEPS[index + 1]!)}
                disabled={!canNext}
                className={cn(index === 0 && "ml-auto")}
              >
                {labels.next}
                <ArrowRightIcon />
              </Button>
            )}
          </footer>
        )}
      </div>
    </section>
  )
}

function Count({
  label,
  value,
  tone,
  locale,
}: {
  label: string
  value: number
  tone?: string
  locale: string
}) {
  return (
    <div className="rounded-lg border px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("text-xl font-semibold tabular-nums", tone)}>
        {formatNumber(value, locale)}
      </dd>
    </div>
  )
}

function UploadStep({
  labels,
  sample,
  fileName,
  rows,
  columns,
  onFile,
  onText,
}: {
  labels: CrmImportLabels
  sample?: { name: string; text: string }
  fileName: string
  rows: number
  columns: number
  onFile: (file: File | undefined) => void
  onText: (text: string, name?: string) => void
}) {
  const [over, setOver] = React.useState(false)
  const [paste, setPaste] = React.useState("")
  const inputId = React.useId()
  const u = labels.upload
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h2 className="text-base font-semibold">{u.title}</h2>
        <p className="text-sm text-muted-foreground">{u.description}</p>
      </header>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          onFile(e.dataTransfer.files[0])
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center",
          over && "border-primary bg-primary/5"
        )}
      >
        <FileSpreadsheetIcon className="size-8 text-muted-foreground" />
        <p className="text-sm font-medium">{u.drop}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<label htmlFor={inputId} />}
            nativeButton={false}
          >
            <UploadIcon />
            {u.choose}
          </Button>
          <input
            id={inputId}
            type="file"
            accept=".csv,text/csv,text/plain"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          {sample && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onText(sample.text, sample.name)}
            >
              <FileSpreadsheetIcon />
              {u.sample}
            </Button>
          )}
        </div>
        {fileName && (
          <p className="text-sm" role="status">
            <span className="font-medium">{fileName}</span> ·{" "}
            {rows > 0 ? (
              fill(u.parsed, { rows, columns })
            ) : (
              <span className="text-destructive">{u.invalid}</span>
            )}
          </p>
        )}
      </div>
      <details className="rounded-xl border px-3 py-2">
        <summary className="cursor-pointer text-sm font-medium">
          {u.paste}
        </summary>
        <div className="mt-2 flex flex-col gap-2">
          <Textarea
            aria-label={u.paste}
            rows={5}
            value={paste}
            placeholder={u.pastePlaceholder}
            onChange={(e) => setPaste(e.target.value)}
            className="font-mono text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            className="w-fit"
            disabled={!paste.trim()}
            onClick={() => onText(paste)}
          >
            {u.usePaste}
          </Button>
        </div>
      </details>
    </div>
  )
}
