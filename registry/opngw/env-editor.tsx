"use client"

import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** One variable; `secret` values are masked and never shown again once saved. */
export interface EnvVariable {
  key: string
  value: string
  secret?: boolean
}

/** The texts of the environment editor. */
export interface EnvEditorLabels {
  key: string
  value: string
  secret: string
  reveal: string
  hide: string
  remove: string
  add: string
  paste: string
  pasteHint: string
  import: string
  cancel: string
  duplicate: string
  invalid: string
  empty: string
}

export const ENV_EDITOR_LABELS: EnvEditorLabels = {
  key: "Key",
  value: "Value",
  secret: "Secret",
  reveal: "Show value",
  hide: "Hide value",
  remove: "Remove",
  add: "Add variable",
  paste: "Paste .env",
  pasteHint: "KEY=value per line; # comments and quotes are allowed.",
  import: "Add variables",
  cancel: "Cancel",
  duplicate: "Duplicate key",
  invalid: "Letters, digits and _ only; must not start with a digit",
  empty: "No variables yet.",
}

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/

/** Reads `.env` text: `KEY=value`, optional `export`, quotes and comments. */
export function parseDotenv(text: string): EnvVariable[] {
  const result: EnvVariable[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    const match = /^(?:export\s+)?([^=\s]+)\s*=\s*(.*)$/.exec(line)
    if (!match) continue
    let value = match[2]
    const quote = value[0]
    if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
      value = value.slice(1, -1)
      if (quote === '"') value = value.replace(/\\n/g, "\n")
    } else {
      value = value.replace(/\s+#.*$/, "")
    }
    result.push({ key: match[1], value })
  }
  return result
}

type Row = EnvVariable & { id: number; saved?: boolean }

/**
 * An editor for environment variables: key and value rows, a secret toggle that masks the
 * value, a reveal button for values that are not secret yet, and "Paste .env" to add many at
 * once (existing keys are overwritten). Keys are checked for format and duplicates. Inside a
 * form, every row is posted as `name[i].key`, `name[i].value` and `name[i].secret`; `onChange`
 * gets the whole list on each edit. Saved secrets (`secret` in `defaultValue`) show no value:
 * leaving them empty keeps them.
 */
export function EnvEditor({
  defaultValue = [],
  onChange,
  name = "env",
  labels: custom,
  className,
}: {
  /** The initial variables; saved secrets come with `secret` and no value. */
  defaultValue?: EnvVariable[]
  /** Called with the whole list after each edit. */
  onChange?: (variables: EnvVariable[]) => void
  /** The prefix of the posted fields (`env[0].key`). */
  name?: string
  /** Texts; see `ENV_EDITOR_LABELS`. */
  labels?: Partial<EnvEditorLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...ENV_EDITOR_LABELS, ...custom }
  const uid = React.useId()
  const next = React.useRef(defaultValue.length)
  // The row whose key field takes the focus once it mounts (after "Add variable").
  const focusRow = React.useRef<number | null>(null)
  const addButton = React.useRef<HTMLButtonElement>(null)
  const [rows, setRows] = React.useState<Row[]>(() =>
    defaultValue.map((v, id) => ({
      ...v,
      id,
      saved: v.secret,
      value: v.secret ? "" : v.value,
    }))
  )
  const [revealed, setRevealed] = React.useState<Set<number>>(new Set())
  const [pasting, setPasting] = React.useState(false)
  const [draft, setDraft] = React.useState("")

  function update(nextRows: Row[]) {
    setRows(nextRows)
    onChange?.(
      nextRows.map(({ key, value, secret }) => ({ key, value, secret }))
    )
  }

  function patch(id: number, change: Partial<Row>) {
    update(rows.map((row) => (row.id === id ? { ...row, ...change } : row)))
  }

  function add(variables: EnvVariable[], base: Row[] = rows) {
    const byKey = new Map(base.map((row) => [row.key, row]))
    const merged = base.map((row) => {
      const incoming = variables.find((v) => v.key === row.key)
      return incoming ? { ...row, value: incoming.value, saved: false } : row
    })
    for (const v of variables) {
      if (!byKey.has(v.key)) merged.push({ ...v, id: next.current++ })
    }
    update(merged)
  }

  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.key, (counts.get(row.key) ?? 0) + 1)

  return (
    <div
      data-slot="env-editor"
      className={cn("@container/env flex flex-col gap-3", className)}
    >
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <div
            aria-hidden
            className="hidden grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-2 px-1 text-xs font-medium text-muted-foreground @lg/env:grid"
          >
            <span>{labels.key}</span>
            <span>{labels.value}</span>
            <span className="w-24" />
          </div>
          {rows.map((row, index) => {
            const error = !row.key
              ? undefined
              : !KEY.test(row.key)
                ? labels.invalid
                : (counts.get(row.key) ?? 0) > 1
                  ? labels.duplicate
                  : undefined
            const masked = row.secret && !revealed.has(row.id)
            return (
              <div
                key={row.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 @lg/env:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
              >
                <div className="col-span-2 flex flex-col gap-1 @lg/env:col-span-1">
                  <Input
                    ref={(element) => {
                      if (element && focusRow.current === row.id) {
                        focusRow.current = null
                        element.focus()
                      }
                    }}
                    name={`${name}[${index}].key`}
                    value={row.key}
                    aria-label={labels.key}
                    aria-invalid={!!error || undefined}
                    aria-describedby={
                      error ? `${uid}-${row.id}-error` : undefined
                    }
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="API_URL"
                    className="font-mono text-xs"
                    onChange={(event) =>
                      patch(row.id, { key: event.target.value.trim() })
                    }
                    onPaste={(event) => {
                      const text = event.clipboardData.getData("text")
                      if (!text.includes("=")) return
                      event.preventDefault()
                      // The pasted lines replace this (empty) row.
                      add(
                        parseDotenv(text),
                        rows.filter((r) => r.id !== row.id || r.key)
                      )
                    }}
                  />
                  {error && (
                    <span
                      id={`${uid}-${row.id}-error`}
                      className="text-xs text-destructive"
                    >
                      {error}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Input
                    name={`${name}[${index}].value`}
                    value={row.value}
                    type={masked ? "password" : "text"}
                    aria-label={`${labels.value} ${row.key}`}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={row.saved ? "••••••••" : undefined}
                    className="pr-8 font-mono text-xs"
                    onChange={(event) =>
                      patch(row.id, { value: event.target.value })
                    }
                  />
                  {row.secret && !row.saved && (
                    <button
                      type="button"
                      aria-label={
                        revealed.has(row.id) ? labels.hide : labels.reveal
                      }
                      className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        const set = new Set(revealed)
                        if (set.has(row.id)) set.delete(row.id)
                        else set.add(row.id)
                        setRevealed(set)
                      }}
                    >
                      {revealed.has(row.id) ? (
                        <EyeOffIcon className="size-3.5" />
                      ) : (
                        <EyeIcon className="size-3.5" />
                      )}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="hidden"
                    name={`${name}[${index}].secret`}
                    value={row.secret ? "true" : "false"}
                  />
                  <Button
                    type="button"
                    variant={row.secret ? "secondary" : "ghost"}
                    size="icon-sm"
                    aria-label={labels.secret}
                    aria-pressed={!!row.secret}
                    title={labels.secret}
                    disabled={row.saved}
                    onClick={() => patch(row.id, { secret: !row.secret })}
                  >
                    <LockIcon />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${labels.remove} ${row.key}`}
                    title={labels.remove}
                    onClick={() => {
                      update(rows.filter((r) => r.id !== row.id))
                      // The button disappears with its row; keep the focus in the editor.
                      addButton.current?.focus()
                    }}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
      {pasting ? (
        <div className="flex flex-col gap-2 rounded-lg border p-3">
          <Textarea
            value={draft}
            rows={5}
            aria-label={labels.paste}
            placeholder={"DATABASE_URL=postgres://…\nLOG_LEVEL=info"}
            className="font-mono text-xs"
            onChange={(event) => setDraft(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">{labels.pasteHint}</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              disabled={parseDotenv(draft).length === 0}
              onClick={() => {
                add(parseDotenv(draft))
                setDraft("")
                setPasting(false)
              }}
            >
              {labels.import}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setPasting(false)}
            >
              {labels.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            ref={addButton}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const id = next.current++
              focusRow.current = id
              update([...rows, { id, key: "", value: "" }])
            }}
          >
            <PlusIcon /> {labels.add}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPasting(true)}
          >
            <UploadIcon /> {labels.paste}
          </Button>
        </div>
      )}
    </div>
  )
}
