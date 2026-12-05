"use client"

import { ChevronsUpDownIcon, PlusIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** A Lucide icon (or any component taking `className`), or a ready node such as a flag. */
export type OptionIconType =
  | React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  | React.ReactElement

/** One choice of a select box or multi-select. */
export interface SelectOption {
  value: string
  label: string
  icon?: OptionIconType
  /** A second, muted line under the label. */
  description?: string
  disabled?: boolean
  /** Options with the same group are listed together under it as a heading. */
  group?: string
  /** More words the search matches besides the label and description. */
  keywords?: string[]
}

export interface SelectBoxLabels {
  placeholder: string
  search: string
  empty: string
  loading: string
  /** Shown when `onSearch` rejects. */
  error: string
  clear: string
  /** The create row of a creatable select; `{query}` is the typed text. */
  create: string
  /** Read by screen readers after a chosen option. */
  selected: string
  /** Announced when async results arrive; `{count}` is how many. */
  results?: string
}

export const SELECT_BOX_LABELS: SelectBoxLabels = {
  placeholder: "Select…",
  search: "Search…",
  empty: "No results.",
  loading: "Loading…",
  error: "Could not load the options.",
  clear: "Clear",
  create: "Create “{query}”",
  selected: "selected",
  results: "{count} results",
}

/** Heights and paddings shared by the input-like triggers of the forms items. */
export const FIELD_SIZES = {
  sm: "min-h-7 px-2 text-xs",
  default: "min-h-8 px-2.5 text-sm",
  lg: "min-h-9 px-3 text-sm",
} as const

/** The look of an input, for triggers that are buttons. */
export const FIELD_TRIGGER_CLASS =
  "flex w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-transparent text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-ring aria-disabled:cursor-not-allowed aria-disabled:bg-input/50 aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:aria-disabled:bg-input/80 dark:disabled:bg-input/80"

/**
 * A hit area of at least 32px around a small button (× in a chip or a trigger) without changing
 * its look: an invisible, larger `::after`.
 */
export const HIT_AREA_CLASS =
  "relative after:absolute after:-inset-1.5 after:content-['']"

/**
 * An invisible, always-invalid required input for a custom control whose value is empty, so
 * native form validation stops the submit. Its focus moves on to `focus` (the visible control).
 * Render it inside a `relative` element.
 */
export function RequiredMarker({
  focus,
}: {
  /** The visible control that takes the focus instead. */
  focus: () => void
}) {
  return (
    <input
      aria-hidden
      tabIndex={-1}
      required
      value=""
      onChange={() => {}}
      onFocus={focus}
      className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
    />
  )
}

/** Renders an option icon: a component gets the icon size, a node is used as it is. */
export function OptionIcon({
  icon,
  className,
}: {
  /** A component (sized `size-4`) or a ready node. */
  icon?: OptionIconType
  /** Classes of a component icon. */
  className?: string
}) {
  if (!icon) return null
  if (React.isValidElement(icon)) return icon
  const Icon = icon
  return (
    <Icon
      aria-hidden
      className={cn("size-4 shrink-0 text-muted-foreground", className)}
    />
  )
}

/** Substring search over the value and keywords: predictable for codes like “+44”. */
function matches(value: string, search: string, keywords?: string[]) {
  const needle = search.trim().toLowerCase()
  if (!needle) return 1
  const hay = [value, ...(keywords ?? [])].join(" ").toLowerCase()
  if (
    hay.startsWith(needle) ||
    (keywords?.[0] ?? "").toLowerCase().startsWith(needle)
  )
    return 1
  return hay.includes(needle) ? 0.5 : 0
}

/** Options grouped by their `group`, in the order the groups first appear. */
function grouped(options: SelectOption[]) {
  const groups = new Map<string, SelectOption[]>()
  for (const option of options) {
    const key = option.group ?? ""
    groups.set(key, [...(groups.get(key) ?? []), option])
  }
  return [...groups]
}

/**
 * The option source of a select: static options, or `onSearch` results fetched on open and on
 * typing (debounced in the handler, the latest request wins), plus options created or chosen
 * along the way so their labels stay known. No effect: everything starts in event handlers.
 */
export function useOptionSource({
  options = [],
  onSearch,
  debounce = 250,
}: {
  options?: SelectOption[]
  onSearch?: (query: string) => Promise<SelectOption[]>
  debounce?: number
}) {
  const [query, setQuery] = React.useState("")
  const [remote, setRemote] = React.useState<SelectOption[]>()
  const [loading, setLoading] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [known, setKnown] = React.useState<SelectOption[]>([])
  // Bookkeeping of the handlers (debounce timer, latest request), never read while rendering.
  const pending = React.useRef({
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
    request: 0,
  })

  async function run(text: string) {
    if (!onSearch) return
    const id = ++pending.current.request
    setLoading(true)
    setFailed(false)
    try {
      const result = await onSearch(text)
      if (id === pending.current.request) setRemote(result)
    } catch {
      if (id === pending.current.request) {
        setRemote([])
        setFailed(true)
      }
    } finally {
      if (id === pending.current.request) setLoading(false)
    }
  }

  /** Remembers options (a created one, a chosen search result) so their labels stay known. */
  function remember(list: SelectOption[]) {
    setKnown((prev) => {
      const seen = new Set(prev.map((o) => o.value))
      const add = list.filter((o) => !seen.has(o.value))
      return add.length ? [...prev, ...add] : prev
    })
  }

  const local = [
    ...options,
    ...known.filter((k) => !options.some((o) => o.value === k.value)),
  ]
  const list = onSearch ? (remote ?? []) : local

  return {
    query,
    list,
    loading,
    failed,
    async: !!onSearch,
    remember,
    /** The option of a value, wherever it was seen. */
    find(value: string) {
      return (
        local.find((o) => o.value === value) ??
        remote?.find((o) => o.value === value)
      )
    },
    search(text: string) {
      setQuery(text)
      if (!onSearch) return
      clearTimeout(pending.current.timer)
      setLoading(true)
      pending.current.timer = setTimeout(() => void run(text), debounce)
    },
    /** Call when the popup opens: resets the query and loads the first results. */
    open() {
      setQuery("")
      clearTimeout(pending.current.timer)
      if (onSearch) void run("")
    },
    /** Attach to an element that lives as long as the select: clears a pending search. */
    attach: React.useCallback(
      () => () => clearTimeout(pending.current.timer),
      []
    ),
  }
}

export type OptionSource = Omit<ReturnType<typeof useOptionSource>, "attach">

/**
 * The searchable, grouped option list of the select box and the multi-select (cmdk): search,
 * loading and error rows, "no results", a create row and option rendering.
 */
export function OptionList({
  source,
  searchable,
  creatable,
  isSelected,
  isDisabled,
  onPick,
  onCreate,
  renderOption,
  labels,
  defaultHighlighted,
  listRef,
  children,
}: {
  /** The options, query and loading state from `useOptionSource`. */
  source: OptionSource
  /** A search field above the options. */
  searchable: boolean
  /** A “Create …” row for a query without a match. */
  creatable: boolean
  /** Whether a value is chosen (check mark, “selected” for screen readers). */
  isSelected: (value: string) => boolean
  /** Disables options besides their own `disabled` (e.g. at a maximum). */
  isDisabled?: (option: SelectOption) => boolean
  /** Called with the option picked by click or Enter. */
  onPick: (option: SelectOption) => void
  /** Called with the typed label of the create row. */
  onCreate: (label: string) => void
  /** Renders one option instead of its icon, label and description. */
  renderOption?: (
    option: SelectOption,
    state: { selected: boolean }
  ) => React.ReactNode
  /** Texts; see `SELECT_BOX_LABELS`. */
  labels: SelectBoxLabels
  /** The value highlighted first. */
  defaultHighlighted?: string
  /** The command root, focused when there is no search field. */
  listRef?: React.Ref<HTMLDivElement>
  /** Rendered under the list, outside its key handling (the multi-select's footer). */
  children?: React.ReactNode
}) {
  const query = source.query.trim()
  const showCreate =
    creatable &&
    !!query &&
    !source.list.some((o) => o.label.toLowerCase() === query.toLowerCase())
  const withInput = searchable || source.async || creatable
  // cmdk only re-highlights when it filters itself; for search results the highlight falls
  // back to the first enabled result (or the create row) once the old one is gone.
  const [highlight, setHighlight] = React.useState(defaultHighlighted ?? "")
  const createValue = `\u0000create:${query}`
  const fallback =
    source.list.find((o) => !o.disabled && !isDisabled?.(o))?.value ??
    (showCreate ? createValue : "")
  const active =
    !source.async ||
    source.list.some((o) => o.value === highlight) ||
    (showCreate && highlight === createValue)
      ? highlight
      : fallback
  return (
    <>
      <Command
        ref={listRef}
        tabIndex={-1}
        shouldFilter={!source.async}
        filter={matches}
        value={active}
        onValueChange={setHighlight}
        className="rounded-lg! bg-transparent outline-none"
      >
        {withInput && (
          <CommandInput
            value={source.query}
            onValueChange={source.search}
            placeholder={labels.search}
          />
        )}
        <CommandList>
          {source.loading && (
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
              <Spinner className="size-3.5" />
              {labels.loading}
            </div>
          )}
          {!source.loading && !showCreate && (
            <CommandEmpty className="py-5 text-muted-foreground">
              {source.failed ? labels.error : labels.empty}
            </CommandEmpty>
          )}
          {grouped(source.list).map(([group, options]) => (
            <CommandGroup key={group || "-"} heading={group || undefined}>
              {options.map((option) => {
                const selected = isSelected(option.value)
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    keywords={[
                      option.label,
                      option.description ?? "",
                      ...(option.keywords ?? []),
                    ]}
                    disabled={
                      option.disabled || (!selected && isDisabled?.(option))
                    }
                    data-checked={selected}
                    onSelect={() => onPick(option)}
                  >
                    {renderOption ? (
                      renderOption(option, { selected })
                    ) : (
                      <>
                        <OptionIcon icon={option.icon} />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate">{option.label}</span>
                          {option.description && (
                            <span className="truncate text-xs text-muted-foreground">
                              {option.description}
                            </span>
                          )}
                        </span>
                      </>
                    )}
                    {selected && (
                      <span className="sr-only">, {labels.selected}</span>
                    )}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          ))}
          {showCreate && (
            <CommandGroup forceMount>
              <CommandItem
                forceMount
                value={createValue}
                onSelect={() => onCreate(query)}
              >
                <PlusIcon className="text-muted-foreground" />
                {labels.create.replace("{query}", query)}
              </CommandItem>
            </CommandGroup>
          )}
        </CommandList>
      </Command>
      {source.async && (
        // One polite region for async searches: “Loading…”, then the count or the error.
        <span role="status" className="sr-only">
          {source.loading
            ? labels.loading
            : source.failed
              ? labels.error
              : (labels.results ?? SELECT_BOX_LABELS.results ?? "").replace(
                  "{count}",
                  String(source.list.length)
                )}
        </span>
      )}
      {children}
    </>
  )
}

/** The value of a controlled or uncontrolled prop pair. */
function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
) {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  return [
    controlled ? value : inner,
    (next: T) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
  ] as const
}

export interface SelectBoxProps {
  /** The choices; ignored while `onSearch` loads them instead. */
  options?: SelectOption[]
  /** The chosen value; `null` for none. Leave undefined for an uncontrolled select. */
  value?: string | null
  /** The value of an uncontrolled select. */
  defaultValue?: string | null
  /** Called with the new value (`null` when cleared) and its option. */
  onValueChange?: (value: string | null, option?: SelectOption) => void
  /** Posts the value under this name inside a form. */
  name?: string
  /** The trigger's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Dims the trigger and keeps the popup closed. */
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
  /** `sm` (h-7), `default` (h-8) as the shadcn Input, or `lg` (h-9). */
  size?: keyof typeof FIELD_SIZES
  /** A search field above the options (cmdk filtering). */
  searchable?: boolean
  /** An × in the trigger resets the value to `null`. */
  clearable?: boolean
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
  /** The chosen option inside the trigger (default: icon and label). */
  renderValue?: (option: SelectOption) => React.ReactNode
  /** Texts; see `SELECT_BOX_LABELS`. */
  labels?: Partial<SelectBoxLabels>
  /** Classes of the wrapper, e.g. a width. */
  className?: string
  /** Classes of the popup, e.g. a width other than the trigger's. */
  contentClassName?: string
}

/**
 * A single select that looks like an input: options with icons, descriptions, groups and
 * disabled ones; optional search, clearing, async options (`onSearch`) and creating. Inside a
 * form the value is posted under `name`.
 */
export function SelectBox({
  options = [],
  value: valueProp,
  defaultValue = null,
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
  clearable = false,
  onSearch,
  searchDebounce = 250,
  creatable = false,
  onCreate,
  renderOption,
  renderValue,
  labels: custom,
  className,
  contentClassName,
}: SelectBoxProps) {
  const labels = { ...SELECT_BOX_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = useControlled<string | null>(
    valueProp,
    defaultValue,
    undefined
  )
  const { attach, ...source } = useOptionSource({
    options,
    onSearch,
    debounce: searchDebounce,
  })
  const listRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const current = value === null ? undefined : source.find(value)
  const withInput = searchable || !!onSearch || creatable

  function choose(next: string | null, option?: SelectOption) {
    setValue(next)
    onValueChange?.(next, option)
  }

  function pick(option: SelectOption) {
    source.remember([option])
    choose(option.value, option)
    setOpen(false)
  }

  async function create(label: string) {
    const made = (await onCreate?.(label)) ?? { value: label, label }
    pick(made)
  }

  return (
    <div
      ref={attach}
      data-slot="select-box"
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
          ref={triggerRef}
          id={id}
          role="combobox"
          aria-haspopup="listbox"
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy}
          aria-label={ariaLabel}
          className={cn(
            FIELD_TRIGGER_CLASS,
            FIELD_SIZES[size],
            "relative",
            clearable && current ? "pr-14" : "pr-8"
          )}
        >
          {current ? (
            renderValue ? (
              renderValue(current)
            ) : (
              <>
                <OptionIcon icon={current.icon} />
                <span className="truncate">{current.label}</span>
              </>
            )
          ) : (
            <span className="truncate text-muted-foreground">
              {labels.placeholder}
            </span>
          )}
          <ChevronsUpDownIcon
            aria-hidden
            className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          initialFocus={withInput ? true : listRef}
          className={cn(
            "w-(--anchor-width) min-w-56 gap-0 overflow-hidden p-0",
            contentClassName
          )}
        >
          <OptionList
            source={source}
            searchable={searchable}
            creatable={creatable}
            isSelected={(v) => v === value}
            onPick={pick}
            onCreate={(label) => void create(label)}
            renderOption={renderOption}
            labels={labels}
            defaultHighlighted={value ?? undefined}
            listRef={listRef}
          />
        </PopoverContent>
      </Popover>
      {clearable && current && !disabled && (
        <button
          type="button"
          aria-label={labels.clear}
          onClick={() => {
            choose(null)
            // The × disappears with the value; the focus stays in the field.
            triggerRef.current?.focus()
          }}
          className="absolute top-1/2 right-7 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground outline-none after:absolute after:-inset-1.5 after:content-[''] hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
      {required && !disabled && value === null && (
        <RequiredMarker focus={() => triggerRef.current?.focus()} />
      )}
    </div>
  )
}
