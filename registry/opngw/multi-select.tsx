"use client"

import { ChevronsUpDownIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  FIELD_SIZES,
  FIELD_TRIGGER_CLASS,
  OptionIcon,
  OptionList,
  SELECT_BOX_LABELS,
  type SelectBoxLabels,
  type SelectOption,
  useOptionSource,
} from "@/components/opngw/select-box"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface MultiSelectLabels extends SelectBoxLabels {
  selectAll: string
  clearAll: string
  /** The × of a chip; `{label}` is the option. */
  remove: string
  /** The chip for hidden values; `{count}` is how many. */
  more: string
  /** The footer count; `{count}` and `{max}` (when there is a maximum). */
  count: string
  countMax: string
}

export const MULTI_SELECT_LABELS: MultiSelectLabels = {
  ...SELECT_BOX_LABELS,
  selectAll: "Select all",
  clearAll: "Clear",
  remove: "Remove {label}",
  more: "+{count}",
  count: "{count} selected",
  countMax: "{count} of {max} selected",
}

export interface MultiSelectProps {
  options?: SelectOption[]
  /** The chosen values. Leave undefined for an uncontrolled select. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Posts every value under this name inside a form. */
  name?: string
  id?: string
  disabled?: boolean
  required?: boolean
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-labelledby"?: string
  "aria-label"?: string
  size?: keyof typeof FIELD_SIZES
  searchable?: boolean
  /** Chips shown in the trigger before the rest collapses into “+n”. */
  maxVisible?: number
  /** The most values that can be chosen. */
  maxSelected?: number
  /** “Select all” and “Clear” under the list. */
  showActions?: boolean
  onSearch?: (query: string) => Promise<SelectOption[]>
  searchDebounce?: number
  creatable?: boolean
  onCreate?: (
    label: string
  ) => SelectOption | void | Promise<SelectOption | void>
  renderOption?: (
    option: SelectOption,
    state: { selected: boolean }
  ) => React.ReactNode
  labels?: Partial<MultiSelectLabels>
  className?: string
  contentClassName?: string
}

/**
 * A select for several values: chips in the trigger that collapse to “+n”, search, groups and
 * icons, select all and clear, a maximum, async options and creating. Backspace on the trigger
 * removes the last value; inside a form every value is posted under `name`.
 */
export function MultiSelect({
  options = [],
  value: valueProp,
  defaultValue = [],
  onValueChange,
  name,
  id,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  searchable = false,
  maxVisible = 3,
  maxSelected,
  showActions = true,
  onSearch,
  searchDebounce = 250,
  creatable = false,
  onCreate,
  renderOption,
  labels: custom,
  className,
  contentClassName,
}: MultiSelectProps) {
  const labels = { ...MULTI_SELECT_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [inner, setInner] = React.useState(defaultValue)
  const values = valueProp ?? inner
  const { attach, ...source } = useOptionSource({
    options,
    onSearch,
    debounce: searchDebounce,
  })
  const listRef = React.useRef<HTMLDivElement>(null)
  const full = maxSelected !== undefined && values.length >= maxSelected
  const withInput = searchable || !!onSearch || creatable

  function change(next: string[]) {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  function toggle(option: SelectOption) {
    source.remember([option])
    if (values.includes(option.value)) {
      change(values.filter((v) => v !== option.value))
    } else if (!full) {
      change([...values, option.value])
    }
  }

  async function create(label: string) {
    const made = (await onCreate?.(label)) ?? { value: label, label }
    source.remember([made])
    if (!values.includes(made.value) && !full) change([...values, made.value])
    source.search("")
  }

  function selectAll() {
    const rest = source.list
      .filter((o) => !o.disabled && !values.includes(o.value))
      .map((o) => o.value)
    const room =
      maxSelected === undefined ? rest.length : maxSelected - values.length
    source.remember(source.list)
    change([...values, ...rest.slice(0, Math.max(0, room))])
  }

  const shown = values.slice(0, maxVisible)
  const hidden = values.length - shown.length

  return (
    <div
      ref={attach}
      data-slot="multi-select"
      className={cn("relative w-full", className)}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) source.open()
          setOpen(next)
        }}
      >
        <PopoverTrigger
          nativeButton={false}
          render={<div />}
          id={id}
          role="combobox"
          aria-haspopup="listbox"
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy}
          aria-label={ariaLabel}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && values.length && !disabled) {
              event.preventDefault()
              change(values.slice(0, -1))
            }
          }}
          className={cn(
            FIELD_TRIGGER_CLASS,
            FIELD_SIZES[size],
            "relative flex-wrap gap-1 py-0.5 pr-8",
            values.length > 0 && "pl-1"
          )}
        >
          {values.length === 0 && (
            <span className="truncate text-muted-foreground">
              {labels.placeholder}
            </span>
          )}
          {shown.map((value) => {
            const option = source.find(value)
            const label = option?.label ?? value
            return (
              <span
                key={value}
                className="inline-flex h-6 max-w-40 items-center gap-1 rounded-md bg-secondary pr-0.5 pl-1.5 text-xs font-medium text-secondary-foreground"
              >
                <OptionIcon icon={option?.icon} className="size-3.5" />
                <span className="truncate">{label}</span>
                {!disabled && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={labels.remove.replace("{label}", label)}
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation()
                      change(values.filter((v) => v !== value))
                    }}
                    className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-background hover:text-foreground"
                  >
                    <XIcon className="size-3" />
                  </button>
                )}
              </span>
            )
          })}
          {hidden > 0 && (
            <span className="inline-flex h-6 items-center rounded-md border px-1.5 text-xs font-medium text-muted-foreground tabular-nums">
              {labels.more.replace("{count}", String(hidden))}
            </span>
          )}
          <ChevronsUpDownIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          initialFocus={withInput ? true : listRef}
          className={cn(
            "w-(--anchor-width) min-w-60 gap-0 overflow-hidden p-0",
            contentClassName
          )}
        >
          <OptionList
            source={source}
            searchable={searchable}
            creatable={creatable && !full}
            isSelected={(v) => values.includes(v)}
            isDisabled={() => full}
            onPick={toggle}
            onCreate={(label) => void create(label)}
            renderOption={renderOption}
            labels={labels}
            listRef={listRef}
          >
            {showActions && (
              <div className="flex items-center gap-1 border-t p-1">
                <span
                  aria-live="polite"
                  className="px-2 text-xs text-muted-foreground tabular-nums"
                >
                  {(maxSelected === undefined ? labels.count : labels.countMax)
                    .replace("{count}", String(values.length))
                    .replace("{max}", String(maxSelected))}
                </span>
                <button
                  type="button"
                  onClick={selectAll}
                  disabled={full || source.list.length === 0}
                  className="ml-auto rounded-md px-2 py-1 text-xs font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                >
                  {labels.selectAll}
                </button>
                <button
                  type="button"
                  onClick={() => change([])}
                  disabled={values.length === 0}
                  className="rounded-md px-2 py-1 text-xs font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                >
                  {labels.clearAll}
                </button>
              </div>
            )}
          </OptionList>
        </PopoverContent>
      </Popover>
      {name &&
        values.map((value) => (
          <input
            key={value}
            type="hidden"
            name={name}
            value={value}
            disabled={disabled}
          />
        ))}
    </div>
  )
}
