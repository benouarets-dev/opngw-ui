"use client"

import { ChevronsUpDownIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  FIELD_SIZES,
  FIELD_TRIGGER_CLASS,
  HIT_AREA_CLASS,
  OptionIcon,
  OptionList,
  RequiredMarker,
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
  /** The choices; ignored while `onSearch` loads them instead. */
  options?: SelectOption[]
  /** The chosen values. Leave undefined for an uncontrolled select. */
  value?: string[]
  /** The values of an uncontrolled select. */
  defaultValue?: string[]
  /** Called with the whole list after each change. */
  onValueChange?: (value: string[]) => void
  /** Posts every value under this name inside a form. */
  name?: string
  /** The trigger's id; a `<Label htmlFor>` with it names the field and focuses it on click. */
  id?: string
  /** Dims the trigger, hides the chips' × and keeps the popup closed. */
  disabled?: boolean
  /** Stops a form submit while nothing is chosen (native validation) and sets `aria-required`. */
  required?: boolean
  /** Shows the destructive border and ring, like the shadcn Input. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** `sm` (h-7), `default` (h-8) as the shadcn Input, or `lg` (h-9); grows with the chips. */
  size?: keyof typeof FIELD_SIZES
  /** A search field above the options (cmdk filtering). */
  searchable?: boolean
  /** Chips shown in the trigger before the rest collapses into “+n”. */
  maxVisible?: number
  /** The most values that can be chosen. */
  maxSelected?: number
  /** “Select all” and “Clear” under the list. */
  showActions?: boolean
  /** Loads options per query instead of `options`; debounced, with a loading row. */
  onSearch?: (query: string) => Promise<SelectOption[]>
  /** Milliseconds between the last keystroke and `onSearch`. */
  searchDebounce?: number
  /** Offers “Create …” for a query that matches no option. */
  creatable?: boolean
  /** Turns a typed label into an option (default: value = label). May be async. */
  onCreate?: (
    label: string
  ) => SelectOption | void | Promise<SelectOption | void>
  /** Renders one option of the list instead of its icon, label and description. */
  renderOption?: (
    option: SelectOption,
    state: { selected: boolean }
  ) => React.ReactNode
  /** Texts; see `MULTI_SELECT_LABELS`. */
  labels?: Partial<MultiSelectLabels>
  /** Classes of the wrapper, e.g. a width. */
  className?: string
  /** Classes of the popup, e.g. a width other than the trigger's. */
  contentClassName?: string
}

/**
 * Ties a `<label for={id}>` to a trigger that is not a labelable element (a `div` with
 * `role="combobox"`): a click on the label focuses the trigger, and unless the trigger is named
 * otherwise (`named`), the label names it through `aria-labelledby`. Returns a ref callback.
 */
function useLabelFor(id: string | undefined, named: boolean) {
  return React.useCallback(
    (trigger: HTMLElement | null) => {
      if (!trigger || !id) return
      const label = trigger.ownerDocument.querySelector<HTMLLabelElement>(
        `label[for="${CSS.escape(id)}"]`
      )
      if (!label) return
      if (!named) {
        if (!label.id) label.id = `${id}-label`
        trigger.setAttribute("aria-labelledby", label.id)
      }
      const focus = () => trigger.focus()
      label.addEventListener("click", focus)
      return () => {
        label.removeEventListener("click", focus)
        if (!named) trigger.removeAttribute("aria-labelledby")
      }
    },
    [id, named]
  )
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
  const triggerRef = React.useRef<HTMLElement>(null)
  const labelFor = useLabelFor(id, !!labelledBy || !!ariaLabel)
  const attachTrigger = React.useCallback(
    (node: HTMLElement | null) => {
      triggerRef.current = node
      return labelFor(node)
    },
    [labelFor]
  )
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
          ref={attachTrigger}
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
                    className={cn(
                      HIT_AREA_CLASS,
                      "flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-background hover:text-foreground"
                    )}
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
      {required && !disabled && values.length === 0 && (
        <RequiredMarker focus={() => triggerRef.current?.focus()} />
      )}
    </div>
  )
}
