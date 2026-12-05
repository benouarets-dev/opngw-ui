"use client"

import { ChevronsUpDownIcon } from "lucide-react"
import * as React from "react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface ColorPickerLabels {
  placeholder: string
  swatches: string
  recent: string
  hex: string
  custom: string
  invalid: string
}

export const COLOR_PICKER_LABELS: ColorPickerLabels = {
  placeholder: "Pick a colour",
  swatches: "Swatches",
  recent: "Recent",
  hex: "Hex",
  custom: "Custom colour",
  invalid: "A hex colour such as #3b82f6",
}

/** A balanced default palette; pass your brand colours through `swatches`. */
export const COLOR_SWATCHES = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#78716c",
  "#64748b",
  "#171717",
]

const SIZES = {
  sm: "min-h-7 px-2 text-xs",
  default: "min-h-8 px-2.5 text-sm",
  lg: "min-h-9 px-3 text-sm",
} as const

/** `#rgb` or `#rrggbb` (with or without #) as lower-case `#rrggbb`, else `undefined`. */
export function normalizeHex(input: string) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())
  if (!match) return undefined
  const hex = match[1].toLowerCase()
  return `#${hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex}`
}

// Recent colours live in localStorage; every picker with the same key sees changes at once.
const listeners = new Set<() => void>()

function readRecent(key: string) {
  try {
    return window.localStorage.getItem(key) ?? "[]"
  } catch {
    return "[]"
  }
}

function pushRecent(key: string, color: string, max: number) {
  let list: string[] = []
  try {
    list = JSON.parse(readRecent(key)) as string[]
  } catch {}
  const next = [color, ...list.filter((c) => c !== color)].slice(0, max)
  try {
    window.localStorage.setItem(key, JSON.stringify(next))
  } catch {}
  for (const listener of listeners) listener()
}

function useRecent(key: string) {
  const subscribe = React.useCallback((listener: () => void) => {
    listeners.add(listener)
    window.addEventListener("storage", listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener("storage", listener)
    }
  }, [])
  const raw = React.useSyncExternalStore(
    subscribe,
    () => readRecent(key),
    () => "[]"
  )
  return React.useMemo(() => {
    try {
      const list = JSON.parse(raw) as unknown
      return Array.isArray(list)
        ? list.filter((c): c is string => typeof c === "string")
        : []
    } catch {
      return []
    }
  }, [raw])
}

/** Arrow keys move between the swatch buttons of a grid. */
function moveInGrid(
  event: React.KeyboardEvent<HTMLDivElement>,
  columns: number
) {
  const step = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: columns,
    ArrowUp: -columns,
  }[event.key]
  if (!step) return
  const buttons = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
  ]
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  const next = buttons[index + step]
  if (index < 0 || !next) return
  event.preventDefault()
  next.focus()
}

/**
 * A colour field: swatches, recently used colours (kept in localStorage), a hex input and the
 * browser's colour dialog. The value is a lower-case `#rrggbb`, posted under `name`.
 */
export function ColorPicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  swatches = COLOR_SWATCHES,
  recentKey = "opngw.recent-colors",
  maxRecent = 10,
  name,
  id,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  labels: custom,
  className,
}: {
  /** `#rrggbb`, or `null` for none. Leave undefined for an uncontrolled picker. */
  value?: string | null
  /** The value of an uncontrolled field. */
  defaultValue?: string | null
  /** Called with the new value on every change. */
  onValueChange?: (value: string) => void
  /** The colours of the palette; see `COLOR_SWATCHES`. */
  swatches?: string[]
  /** The localStorage key of the recent colours; `null` turns them off. */
  recentKey?: string | null
  /** How many recent colours are kept. */
  maxRecent?: number
  /** Posts the value under this name inside a form. */
  name?: string
  /** The control's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Marks the field required; an empty value stops a form submit (native validation). */
  required?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** `sm` (h-7), `default` (h-8) as the shadcn Input, or `lg` (h-9). */
  size?: keyof typeof SIZES
  /** Texts; see `COLOR_PICKER_LABELS`. */
  labels?: Partial<ColorPickerLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...COLOR_PICKER_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp === undefined ? inner : valueProp
  const [draft, setDraft] = React.useState<string>()
  const [opened, setOpened] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const recent = useRecent(recentKey ?? "")
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const hexId = React.useId()
  const errorId = React.useId()
  const draftInvalid = draft !== undefined && !normalizeHex(draft)

  function choose(color: string) {
    const hex = normalizeHex(color)
    if (!hex) return
    if (valueProp === undefined) setInner(hex)
    onValueChange?.(hex)
  }

  const swatch = (color: string) => (
    <button
      key={color}
      type="button"
      aria-label={color}
      aria-pressed={value === color}
      title={color}
      onClick={() => choose(color)}
      className="size-6 rounded-md border border-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2 aria-pressed:ring-offset-popover"
      style={{ backgroundColor: color }}
    />
  )

  return (
    <div data-slot="color-picker" className={cn("relative w-full", className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) setOpened(value)
          else {
            setDraft(undefined)
            if (recentKey && value && value !== opened)
              pushRecent(recentKey, value, maxRecent)
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger
          ref={triggerRef}
          id={id}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy}
          aria-label={ariaLabel}
          className={cn(
            "relative flex w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-transparent pr-8 text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-popup-open:border-ring dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
            SIZES[size]
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-4 shrink-0 rounded-sm border border-foreground/15",
              !value &&
                "bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-size-[8px_8px]"
            )}
            style={value ? { backgroundColor: value } : undefined}
          />
          <span
            className={cn(
              "truncate font-mono uppercase",
              !value && "font-sans text-muted-foreground normal-case"
            )}
          >
            {value ?? labels.placeholder}
          </span>
          <ChevronsUpDownIcon
            aria-hidden
            className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
          />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 gap-3 p-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {labels.swatches}
            </span>
            <div
              role="group"
              aria-label={labels.swatches}
              className="grid grid-cols-8 gap-1.5"
              onKeyDown={(event) => moveInGrid(event, 8)}
            >
              {swatches.map((c) => swatch(c))}
            </div>
          </div>
          {recentKey && recent.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {labels.recent}
              </span>
              <div
                role="group"
                aria-label={labels.recent}
                className="grid grid-cols-8 gap-1.5"
                onKeyDown={(event) => moveInGrid(event, 8)}
              >
                {recent.map((c) => swatch(c))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={labels.custom}
              value={value ?? "#000000"}
              onChange={(event) => {
                setDraft(undefined)
                choose(event.target.value)
              }}
              className="size-8 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5 [&::-moz-color-swatch]:rounded-sm [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
            />
            <label htmlFor={hexId} className="sr-only">
              {labels.hex}
            </label>
            <input
              id={hexId}
              value={draft ?? value ?? ""}
              placeholder="#000000"
              spellCheck={false}
              autoComplete="off"
              aria-invalid={draftInvalid || undefined}
              aria-describedby={draftInvalid ? errorId : undefined}
              onChange={(event) => {
                setDraft(event.target.value)
                const hex = normalizeHex(event.target.value)
                if (hex && event.target.value.replace("#", "").length === 6)
                  choose(hex)
              }}
              onBlur={() => {
                if (draft !== undefined && normalizeHex(draft)) {
                  choose(draft)
                  setDraft(undefined)
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && draft !== undefined) {
                  event.preventDefault()
                  if (normalizeHex(draft)) {
                    choose(draft)
                    setDraft(undefined)
                  }
                }
              }}
              className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 font-mono text-sm uppercase outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
            />
          </div>
          {draftInvalid && (
            <p id={errorId} className="-mt-1 text-xs text-destructive">
              {labels.invalid}
            </p>
          )}
        </PopoverContent>
      </Popover>
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
      {required && !disabled && !value && (
        // Invalid while empty, so native validation stops the submit; its focus goes to the trigger.
        <input
          aria-hidden
          tabIndex={-1}
          required
          value=""
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
          className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
        />
      )}
    </div>
  )
}
