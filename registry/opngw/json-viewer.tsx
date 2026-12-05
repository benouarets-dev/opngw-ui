"use client"

import { ChevronRightIcon } from "lucide-react"
import * as React from "react"

import { CopyButton } from "@/components/opngw/copy-button"
import { cn } from "@/lib/utils"

type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

/** A JavaScript path to a value: `data.items[0].name`. */
function pathOf(parent: string, key: string | number) {
  if (typeof key === "number") return `${parent}[${key}]`
  return /^[A-Za-z_$][\w$]*$/.test(key)
    ? parent
      ? `${parent}.${key}`
      : key
    : `${parent}[${JSON.stringify(key)}]`
}

function Value({ value }: { value: Json }) {
  if (value === null) return <span className="text-muted-foreground">null</span>
  if (typeof value === "string") {
    return (
      <span className="break-all text-emerald-700 dark:text-emerald-400">
        {JSON.stringify(value)}
      </span>
    )
  }
  if (typeof value === "number") {
    return <span className="text-sky-700 dark:text-sky-400">{value}</span>
  }
  return (
    <span className="text-violet-700 dark:text-violet-400">
      {String(value)}
    </span>
  )
}

function Node({
  name,
  value,
  path,
  depth,
  open: openDepth,
  last,
}: {
  name?: string | number
  value: Json
  path: string
  depth: number
  open: number
  last: boolean
}) {
  const container = typeof value === "object" && value !== null
  const [open, setOpen] = React.useState(depth < openDepth)
  const entries: [string | number, Json][] = container
    ? Array.isArray(value)
      ? value.map((v, i) => [i, v])
      : Object.entries(value)
    : []
  const brackets = Array.isArray(value) ? ["[", "]"] : ["{", "}"]
  const label =
    name === undefined ? null : (
      <>
        <span
          className={cn(
            typeof name === "number"
              ? "text-muted-foreground"
              : "text-foreground"
          )}
        >
          {typeof name === "number" ? name : JSON.stringify(name)}
        </span>
        <span className="text-muted-foreground">: </span>
      </>
    )
  const comma = last ? null : <span className="text-muted-foreground">,</span>
  if (!container) {
    return (
      <li className="group/json flex items-start pl-5" title={path}>
        <span className="min-w-0">
          {label}
          <Value value={value} />
          {comma}
        </span>
      </li>
    )
  }
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          // Arrows open and close like a tree; Enter and Space toggle as on any button.
          if (event.key === "ArrowRight" && !open) {
            event.preventDefault()
            setOpen(true)
          } else if (event.key === "ArrowLeft" && open) {
            event.preventDefault()
            setOpen(false)
          }
        }}
        title={path || undefined}
        className="group/json flex items-center gap-1 rounded-sm text-left outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <ChevronRightIcon
          aria-hidden
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-90"
          )}
        />
        <span>
          {label}
          <span className="text-muted-foreground">{brackets[0]}</span>
          {!open && (
            <>
              <span className="rounded-sm bg-muted px-1 text-[11px] text-muted-foreground">
                {entries.length}
              </span>
              <span className="text-muted-foreground">{brackets[1]}</span>
              {comma}
            </>
          )}
        </span>
      </button>
      {open && (
        <>
          <ul className="ml-2 border-l pl-2">
            {entries.map(([key, child], i) => (
              <Node
                key={key}
                name={key}
                value={child}
                path={pathOf(path, key)}
                depth={depth + 1}
                open={openDepth}
                last={i === entries.length - 1}
              />
            ))}
          </ul>
          <span className="pl-5 text-muted-foreground">
            {brackets[1]}
            {comma}
          </span>
        </>
      )}
    </li>
  )
}

/**
 * A collapsible JSON tree: keys, typed values in colour, item counts on closed nodes and the
 * path of a value as its tooltip. `defaultOpen` sets how many levels start open; the copy
 * button copies the formatted document. Takes a parsed value or a JSON string.
 */
export function JsonViewer({
  value,
  defaultOpen = 2,
  label = "JSON",
  copyLabel = "Copy JSON",
  className,
}: {
  /** A parsed value or a JSON string (shown as a string when it does not parse). */
  value: unknown
  /** How many levels start open. */
  defaultOpen?: number
  /** Accessible name of the document. */
  label?: string
  /** The copy button's accessible name. */
  copyLabel?: string
  className?: string
}) {
  let data: Json
  try {
    data = (typeof value === "string" ? JSON.parse(value) : value) as Json
  } catch {
    data = value as string
  }
  return (
    <div
      data-slot="json-viewer"
      className={cn(
        "relative overflow-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed",
        className
      )}
    >
      <div className="absolute top-2 right-2">
        <CopyButton value={JSON.stringify(data, null, 2)} label={copyLabel} />
      </div>
      <ul aria-label={label} className="pr-8">
        <Node value={data} path="" depth={0} open={defaultOpen} last />
      </ul>
    </div>
  )
}
