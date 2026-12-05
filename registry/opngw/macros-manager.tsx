"use client"

import {
  BracesIcon,
  CopyIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  UsersIcon,
  UserIcon,
  GlobeIcon,
  ZapIcon,
} from "lucide-react"
import * as React from "react"

import { makeIdFactory } from "@/components/opngw/commerce-format"
import {
  PriorityBadge,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  TicketStatusBadge,
  type TicketPriority,
  type TicketStatus,
} from "@/components/opngw/ticket-badges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** What a macro does to the ticket besides inserting text. */
export type MacroAction =
  | { type: "status"; value: TicketStatus }
  | { type: "priority"; value: TicketPriority }
  | { type: "addTags"; value: string[] }
  | { type: "removeTags"; value: string[] }
  | { type: "assignee"; value: string }
  | { type: "group"; value: string }

/** Who can use a macro. */
export type MacroScope = "personal" | "team" | "everyone"

/** A canned response: text with `{{variables}}` and actions. */
export interface Macro {
  id: string
  title: string
  /** A folder in the picker, e.g. "Billing". */
  category?: string
  /** The reply text; `{{requester.firstName}}` style placeholders. */
  body: string
  actions: MacroAction[]
  scope: MacroScope
  /** How often it was used in the last 30 days. */
  usage?: number
}

/** A placeholder offered in the editor, with a sample for previews. */
export interface MacroVariable {
  key: string
  label: string
  sample: string
}

/** The texts of the macros manager and picker. */
export interface MacrosManagerLabels {
  macros: string
  newMacro: string
  untitled: string
  search: string
  noMacros: string
  title: string
  category: string
  body: string
  bodyPlaceholder: string
  insertVariable: string
  actions: string
  addAction: string
  removeAction: string
  scope: string
  scopes: Record<MacroScope, string>
  actionTypes: Record<MacroAction["type"], string>
  usage: (count: number) => string
  duplicate: string
  delete: string
  save: string
  preview: string
  apply: string
  pickerButton: string
  pickerEmpty: string
  pickerHint: string
  noActions: string
  uncategorized: string
  status: Record<TicketStatus, string>
  priority: Record<TicketPriority, string>
  tagsPlaceholder: string
}

export const MACROS_MANAGER_LABELS: MacrosManagerLabels = {
  macros: "Macros",
  newMacro: "New macro",
  untitled: "Untitled macro",
  search: "Search macros…",
  noMacros: "No macros found.",
  title: "Title",
  category: "Folder",
  body: "Reply",
  bodyPlaceholder: "Hi {{requester.firstName}}, …",
  insertVariable: "Insert variable",
  actions: "Actions",
  addAction: "Add action",
  removeAction: "Remove action",
  scope: "Available to",
  scopes: { personal: "Only me", team: "My team", everyone: "All agents" },
  actionTypes: {
    status: "Set status",
    priority: "Set priority",
    addTags: "Add tags",
    removeTags: "Remove tags",
    assignee: "Assign to",
    group: "Move to group",
  },
  usage: (count) => `Used ${count}× in 30 days`,
  duplicate: "Duplicate",
  delete: "Delete",
  save: "Save macro",
  preview: "Preview",
  apply: "Apply macro",
  pickerButton: "Macros",
  pickerEmpty: "No macro matches.",
  pickerHint: "↑↓ to browse, Enter to apply",
  noActions: "Only inserts text",
  uncategorized: "Other",
  status: TICKET_STATUS_LABELS,
  priority: TICKET_PRIORITY_LABELS,
  tagsPlaceholder: "tag-one, tag-two",
}

/** Replaces `{{key}}` placeholders with values from `context`; unknown ones stay visible. */
export function renderMacro(body: string, context: Record<string, string>) {
  return body.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (all, key: string) =>
    key in context ? context[key] : all
  )
}

/** A one-line description of an action, e.g. "Set status: Pending". */
export function describeAction(
  action: MacroAction,
  labels: MacrosManagerLabels = MACROS_MANAGER_LABELS
) {
  const value =
    action.type === "status"
      ? labels.status[action.value]
      : action.type === "priority"
        ? labels.priority[action.value]
        : Array.isArray(action.value)
          ? action.value.join(", ")
          : action.value
  return `${labels.actionTypes[action.type]}: ${value}`
}

function ActionChips({
  actions,
  labels,
}: {
  actions: MacroAction[]
  labels: MacrosManagerLabels
}) {
  if (actions.length === 0)
    return <p className="text-xs text-muted-foreground">{labels.noActions}</p>
  return (
    <ul className="flex flex-wrap gap-1.5">
      {actions.map((a, i) => (
        <li key={i}>
          {a.type === "status" ? (
            <TicketStatusBadge status={a.value} labels={labels.status} />
          ) : a.type === "priority" ? (
            <PriorityBadge priority={a.value} labels={labels.priority} />
          ) : (
            <Badge variant="outline" className="gap-1 font-normal">
              <ZapIcon aria-hidden className="size-3" />
              {describeAction(a, labels)}
            </Badge>
          )}
        </li>
      ))}
    </ul>
  )
}

function groupMacros(macros: Macro[], other: string) {
  const groups = new Map<string, Macro[]>()
  for (const m of macros) {
    const key = m.category ?? other
    groups.set(key, [...(groups.get(key) ?? []), m])
  }
  return [...groups.entries()]
}

/**
 * Picks a macro while answering a ticket: a popover with a search over titles, folders and text,
 * grouped by folder (most used first) and a live preview of the rendered reply and its actions.
 * `onApply` gets the macro, the rendered text and the actions; the composer inserts the text and
 * the ticket applies the actions.
 */
export function MacroPicker({
  macros,
  context = {},
  onApply,
  trigger,
  align = "start",
  labels: custom,
}: {
  macros: Macro[]
  /** Values of the placeholders for this ticket. */
  context?: Record<string, string>
  onApply: (result: {
    macro: Macro
    text: string
    actions: MacroAction[]
  }) => void
  /** The trigger button; defaults to a small "Macros" button. */
  trigger?: React.ReactElement
  align?: "start" | "center" | "end"
  labels?: Partial<MacrosManagerLabels>
}) {
  const labels = { ...MACROS_MANAGER_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const sorted = [...macros].sort((a, b) => (b.usage ?? 0) - (a.usage ?? 0))
  const [active, setActive] = React.useState(sorted[0]?.id ?? "")
  const current = macros.find((m) => m.id === active) ?? sorted[0]
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          trigger ?? (
            <Button type="button" variant="ghost" size="sm">
              <ZapIcon /> {labels.pickerButton}
            </Button>
          )
        }
      />
      <PopoverContent
        align={align}
        side="top"
        className="w-[min(40rem,calc(100vw-2rem))] p-0"
      >
        <div className="grid sm:grid-cols-[16rem_1fr]">
          <Command
            value={active}
            onValueChange={setActive}
            className="rounded-none border-b sm:border-r sm:border-b-0"
            filter={(value, search) => {
              const m = macros.find((x) => x.id === value)
              if (!m) return 0
              const hay =
                `${m.title} ${m.category ?? ""} ${m.body}`.toLowerCase()
              return search
                .toLowerCase()
                .split(/\s+/)
                .every((w) => hay.includes(w))
                ? 1
                : 0
            }}
          >
            <CommandInput placeholder={labels.search} />
            <CommandList className="max-h-72">
              <CommandEmpty>{labels.pickerEmpty}</CommandEmpty>
              {groupMacros(sorted, labels.uncategorized).map(
                ([group, list]) => (
                  <CommandGroup key={group} heading={group}>
                    {list.map((m) => (
                      <CommandItem
                        key={m.id}
                        value={m.id}
                        onSelect={() => {
                          setOpen(false)
                          onApply({
                            macro: m,
                            text: renderMacro(m.body, context),
                            actions: m.actions,
                          })
                        }}
                      >
                        <span className="truncate">{m.title}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )
              )}
            </CommandList>
          </Command>
          <div
            aria-live="polite"
            className="hidden max-h-80 flex-col gap-3 overflow-y-auto p-3 sm:flex"
          >
            {current && (
              <>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  {labels.preview}
                </p>
                <p className="font-medium">{current.title}</p>
                <p className="text-sm whitespace-pre-wrap">
                  {renderMacro(current.body, context)}
                </p>
                <ActionChips actions={current.actions} labels={labels} />
              </>
            )}
            <p className="mt-auto text-xs text-muted-foreground">
              {labels.pickerHint}
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const SCOPE_ICON: Record<MacroScope, React.ElementType> = {
  personal: UserIcon,
  team: UsersIcon,
  everyone: GlobeIcon,
}

const nextId = makeIdFactory("macro-new")

function ActionRow({
  action,
  onChange,
  onRemove,
  agents,
  groups,
  labels,
}: {
  action: MacroAction
  onChange: (a: MacroAction) => void
  onRemove: () => void
  agents: string[]
  groups: string[]
  labels: MacrosManagerLabels
}) {
  const id = React.useId()
  const blank = (type: MacroAction["type"]): MacroAction =>
    type === "status"
      ? { type, value: "pending" }
      : type === "priority"
        ? { type, value: "normal" }
        : type === "addTags" || type === "removeTags"
          ? { type, value: [] }
          : type === "assignee"
            ? { type, value: agents[0] ?? "" }
            : { type, value: groups[0] ?? "" }
  let input: React.ReactNode
  if (action.type === "status")
    input = (
      <NativeSelect
        aria-label={labels.actionTypes.status}
        value={action.value}
        onChange={(e) =>
          onChange({ type: "status", value: e.target.value as TicketStatus })
        }
      >
        {(Object.keys(labels.status) as TicketStatus[]).map((s) => (
          <NativeSelectOption key={s} value={s}>
            {labels.status[s]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    )
  else if (action.type === "priority")
    input = (
      <NativeSelect
        aria-label={labels.actionTypes.priority}
        value={action.value}
        onChange={(e) =>
          onChange({
            type: "priority",
            value: e.target.value as TicketPriority,
          })
        }
      >
        {(Object.keys(labels.priority) as TicketPriority[]).map((s) => (
          <NativeSelectOption key={s} value={s}>
            {labels.priority[s]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    )
  else if (action.type === "addTags" || action.type === "removeTags")
    input = (
      <Input
        aria-label={labels.actionTypes[action.type]}
        placeholder={labels.tagsPlaceholder}
        defaultValue={action.value.join(", ")}
        onBlur={(e) =>
          onChange({
            type: action.type,
            value: e.target.value
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          } as MacroAction)
        }
      />
    )
  else {
    const list = action.type === "assignee" ? agents : groups
    input = (
      <NativeSelect
        aria-label={labels.actionTypes[action.type]}
        value={action.value}
        onChange={(e) =>
          onChange({ type: action.type, value: e.target.value } as MacroAction)
        }
      >
        {list.map((s) => (
          <NativeSelectOption key={s} value={s}>
            {s}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    )
  }
  return (
    <li className="flex flex-wrap items-center gap-2">
      <NativeSelect
        id={id}
        aria-label={labels.actions}
        value={action.type}
        onChange={(e) => onChange(blank(e.target.value as MacroAction["type"]))}
      >
        {(Object.keys(labels.actionTypes) as MacroAction["type"][]).map((t) => (
          <NativeSelectOption key={t} value={t}>
            {labels.actionTypes[t]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <div className="min-w-40 flex-1">{input}</div>
      <Button variant="ghost" size="icon-sm" onClick={onRemove}>
        <Trash2Icon />
        <span className="sr-only">{labels.removeAction}</span>
      </Button>
    </li>
  )
}

/**
 * Manages canned responses: a searchable list by folder with scope and usage, and an editor with
 * title, folder, scope, the reply text with a variable inserter (at the cursor), the actions
 * (status, priority, tags, assignee, group) and a live preview with sample values. `onSave` gets
 * the edited macro, `onDelete` its id; `onChange` the whole list.
 */
export function MacrosManager({
  defaultMacros,
  variables = [],
  agents = [],
  groups = [],
  onChange,
  onSave,
  onDelete,
  labels: custom,
  className,
}: {
  defaultMacros: Macro[]
  variables?: MacroVariable[]
  agents?: string[]
  groups?: string[]
  onChange?: (macros: Macro[]) => void
  onSave?: (macro: Macro) => void
  onDelete?: (id: string) => void
  labels?: Partial<MacrosManagerLabels>
  className?: string
}) {
  const labels = { ...MACROS_MANAGER_LABELS, ...custom }
  const id = React.useId()
  const [macros, setMacros] = React.useState(defaultMacros)
  const [selected, setSelected] = React.useState(defaultMacros[0]?.id ?? "")
  const [query, setQuery] = React.useState("")
  const bodyRef = React.useRef<HTMLTextAreaElement>(null)
  const commit = (next: Macro[]) => {
    setMacros(next)
    onChange?.(next)
  }
  const macro = macros.find((m) => m.id === selected)
  const update = (patch: Partial<Macro>) =>
    commit(macros.map((m) => (m.id === selected ? { ...m, ...patch } : m)))
  const filtered = macros.filter((m) =>
    `${m.title} ${m.category ?? ""} ${m.body}`
      .toLowerCase()
      .includes(query.toLowerCase())
  )
  const sample = Object.fromEntries(variables.map((v) => [v.key, v.sample]))
  const insertVariable = (key: string) => {
    if (!macro) return
    const el = bodyRef.current
    const token = `{{${key}}}`
    const start = el?.selectionStart ?? macro.body.length
    const end = el?.selectionEnd ?? macro.body.length
    update({ body: macro.body.slice(0, start) + token + macro.body.slice(end) })
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + token.length, start + token.length)
    })
  }
  const add = (copy?: Macro) => {
    const m: Macro = copy
      ? { ...copy, id: nextId(), title: `${copy.title} (copy)`, usage: 0 }
      : {
          id: nextId(),
          title: labels.untitled,
          body: "",
          actions: [],
          scope: "personal",
        }
    commit([m, ...macros])
    setSelected(m.id)
  }
  return (
    <div
      data-slot="macros-manager"
      className={cn(
        "grid overflow-hidden rounded-xl border md:grid-cols-[18rem_1fr]",
        className
      )}
    >
      <div className="flex flex-col border-b md:border-r md:border-b-0">
        <div className="flex items-center gap-2 border-b p-2">
          <div className="relative flex-1">
            <SearchIcon
              aria-hidden
              className="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label={labels.search}
              placeholder={labels.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Button size="icon" onClick={() => add()}>
            <PlusIcon />
            <span className="sr-only">{labels.newMacro}</span>
          </Button>
        </div>
        <ul
          aria-label={labels.macros}
          className="flex max-h-[28rem] flex-col overflow-y-auto p-1"
        >
          {filtered.length === 0 && (
            <li className="p-4 text-center text-sm text-muted-foreground">
              {labels.noMacros}
            </li>
          )}
          {groupMacros(filtered, labels.uncategorized).map(([group, list]) => (
            <li key={group}>
              <p className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                {group}
              </p>
              <ul>
                {list.map((m) => {
                  const Icon = SCOPE_ICON[m.scope]
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        aria-current={m.id === selected || undefined}
                        onClick={() => setSelected(m.id)}
                        className={cn(
                          "flex w-full flex-col gap-0.5 rounded-md px-2 py-1.5 text-left hover:bg-muted",
                          m.id === selected && "bg-muted"
                        )}
                      >
                        <span className="flex items-center gap-1.5 text-sm font-medium">
                          <Icon
                            aria-label={labels.scopes[m.scope]}
                            className="size-3.5 shrink-0 text-muted-foreground"
                          />
                          <span className="truncate">{m.title}</span>
                        </span>
                        {m.usage !== undefined && (
                          <span className="text-xs text-muted-foreground">
                            {labels.usage(m.usage)}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      {macro ? (
        <form
          className="@container flex min-w-0 flex-col gap-4 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSave?.(macro)
          }}
        >
          <div className="grid gap-3 @xl:grid-cols-[1fr_10rem_10rem]">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-title`}>{labels.title}</Label>
              <Input
                id={`${id}-title`}
                value={macro.title}
                required
                onChange={(e) => update({ title: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-cat`}>{labels.category}</Label>
              <Input
                id={`${id}-cat`}
                value={macro.category ?? ""}
                onChange={(e) =>
                  update({ category: e.target.value || undefined })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-scope`}>{labels.scope}</Label>
              <NativeSelect
                id={`${id}-scope`}
                value={macro.scope}
                onChange={(e) =>
                  update({ scope: e.target.value as MacroScope })
                }
                className="w-full"
              >
                {(Object.keys(labels.scopes) as MacroScope[]).map((s) => (
                  <NativeSelectOption key={s} value={s}>
                    {labels.scopes[s]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={`${id}-body`}>{labels.body}</Label>
              {variables.length > 0 && (
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button type="button" variant="ghost" size="sm">
                        <BracesIcon /> {labels.insertVariable}
                      </Button>
                    }
                  />
                  <PopoverContent align="end" className="w-64 p-1">
                    <ul>
                      {variables.map((v) => (
                        <li key={v.key}>
                          <button
                            type="button"
                            onClick={() => insertVariable(v.key)}
                            className="flex w-full flex-col rounded-md px-2 py-1.5 text-left hover:bg-muted"
                          >
                            <span className="text-sm">{v.label}</span>
                            <code className="text-xs text-muted-foreground">
                              {`{{${v.key}}}`}
                            </code>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <Textarea
              id={`${id}-body`}
              ref={bodyRef}
              rows={6}
              value={macro.body}
              placeholder={labels.bodyPlaceholder}
              onChange={(e) => update({ body: e.target.value })}
              className="font-mono text-sm"
            />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">
              {labels.actions}
            </legend>
            <ul className="flex flex-col gap-2">
              {macro.actions.map((a, i) => (
                <ActionRow
                  key={`${i}-${a.type}`}
                  action={a}
                  agents={agents}
                  groups={groups}
                  labels={labels}
                  onChange={(next) =>
                    update({
                      actions: macro.actions.map((x, j) =>
                        j === i ? next : x
                      ),
                    })
                  }
                  onRemove={() =>
                    update({
                      actions: macro.actions.filter((_, j) => j !== i),
                    })
                  }
                />
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() =>
                update({
                  actions: [
                    ...macro.actions,
                    { type: "status", value: "pending" },
                  ],
                })
              }
            >
              <PlusIcon /> {labels.addAction}
            </Button>
          </fieldset>
          <section className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground uppercase">
              {labels.preview}
            </p>
            <p className="text-sm whitespace-pre-wrap">
              {renderMacro(macro.body, sample) || "—"}
            </p>
            <ActionChips actions={macro.actions} labels={labels} />
          </section>
          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => add(macro)}
              >
                <CopyIcon /> {labels.duplicate}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                onClick={() => {
                  const rest = macros.filter((m) => m.id !== macro.id)
                  commit(rest)
                  setSelected(rest[0]?.id ?? "")
                  onDelete?.(macro.id)
                }}
              >
                <Trash2Icon /> {labels.delete}
              </Button>
            </div>
            <Button type="submit">{labels.save}</Button>
          </div>
        </form>
      ) : (
        <p className="p-8 text-center text-sm text-muted-foreground">
          {labels.noMacros}
        </p>
      )}
    </div>
  )
}
