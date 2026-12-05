"use client"

import {
  CheckIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
  HistoryIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  byId,
  type CrmObjectType,
  type CrmUser,
  fill,
  formatDate,
  formatMoney,
  formatNumber,
  mergeLabels,
} from "@/components/opngw/crm"
import { RecordAvatar } from "@/components/opngw/crm-badges"
import { MultiSelect } from "@/components/opngw/multi-select"
import { NumberInput } from "@/components/opngw/number-input"
import { PhoneInput } from "@/components/opngw/phone-input"
import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The value types a property can have. */
export type PropertyType =
  | "text"
  | "textarea"
  | "email"
  | "phone"
  | "url"
  | "number"
  | "currency"
  | "date"
  | "select"
  | "multi-select"
  | "user"
  | "relation"
  | "checkbox"
  | "rating"

export const PROPERTY_TYPES: PropertyType[] = [
  "text",
  "textarea",
  "email",
  "phone",
  "url",
  "number",
  "currency",
  "date",
  "select",
  "multi-select",
  "user",
  "relation",
  "checkbox",
  "rating",
]

/** An option of a select or multi-select property; `tone` is a status token class. */
export interface PropertyOption {
  value: string
  label: string
  tone?: string
}

/** The definition of a property (a field of a record). */
export interface PropertyDef {
  key: string
  label: string
  type: PropertyType
  /** The id of its group. */
  group?: string
  description?: string
  options?: PropertyOption[]
  /** Relations: the kind of record it points to. */
  relationType?: CrmObjectType
  /** Ratings: the number of stars (default 5). */
  max?: number
  /** Hidden unless "show all" is on. */
  hidden?: boolean
  readOnly?: boolean
  /** Created by the user (shown with a marker). */
  custom?: boolean
}

/** A group of properties ("About", "Sales", "Custom"). */
export interface PropertyGroup {
  id: string
  label: string
  /** Starts collapsed. */
  collapsed?: boolean
}

/** A relation target to pick from. */
export interface RelationOption {
  id: string
  label: string
  type: CrmObjectType
  hint?: string
}

/** One past value of a property. */
export interface PropertyChange {
  value: unknown
  at: string
  /** The user who changed it; absent for imports, forms, workflows. */
  userId?: string
  /** "Import", "Form: Contact us", "Workflow", "API". */
  source?: string
}

/** The texts of the properties panel. */
export interface CrmPropertiesPanelLabels {
  title: string
  search: string
  empty: string
  noMatch: string
  /** `{label}` of the property. */
  edit: string
  save: string
  cancel: string
  history: string
  /** `{label}` of the property. */
  historyOf: string
  historyEmpty: string
  /** `{user}` or `{source}` and `{date}`. */
  changedBy: string
  showHidden: string
  /** `{count}` hidden properties. */
  showHiddenCount: string
  hideHidden: string
  hideEmpty: string
  showEmpty: string
  custom: string
  yes: string
  no: string
  /** `{value}` of `{max}` stars. */
  rating: string
  /** `{n}` stars. */
  setRating: string
  addProperty: string
  create: {
    title: string
    description: string
    label: string
    type: string
    group: string
    options: string
    optionsHint: string
    submit: string
    cancel: string
  }
  types: Record<PropertyType, string>
  select: string
}

export const CRM_PROPERTIES_PANEL_LABELS: CrmPropertiesPanelLabels = {
  title: "Properties",
  search: "Search properties",
  empty: "—",
  noMatch: "No property matches “{query}”.",
  edit: "Edit {label}",
  save: "Save",
  cancel: "Cancel",
  history: "History",
  historyOf: "History of {label}",
  historyEmpty: "No earlier values.",
  changedBy: "{who} · {date}",
  showHidden: "Show hidden properties",
  showHiddenCount: "Show {count} hidden",
  hideHidden: "Hide hidden properties",
  hideEmpty: "Hide empty",
  showEmpty: "Show empty",
  custom: "Custom",
  yes: "Yes",
  no: "No",
  rating: "{value} of {max}",
  setRating: "{n} stars",
  addProperty: "Create property",
  create: {
    title: "Create a property",
    description: "A custom property is added to every record of this type.",
    label: "Label",
    type: "Field type",
    group: "Group",
    options: "Options",
    optionsHint: "One per line.",
    submit: "Create property",
    cancel: "Cancel",
  },
  types: {
    text: "Single-line text",
    textarea: "Multi-line text",
    email: "Email",
    phone: "Phone number",
    url: "URL",
    number: "Number",
    currency: "Currency",
    date: "Date",
    select: "Dropdown select",
    "multi-select": "Multiple checkboxes",
    user: "User",
    relation: "Record",
    checkbox: "Single checkbox",
    rating: "Rating",
  },
  select: "Select…",
}

function isEmpty(value: unknown) {
  return (
    value === undefined ||
    value === null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  )
}

/** Formats a property value as text (for lists, exports and the history). */
export function formatPropertyValue(
  def: PropertyDef,
  value: unknown,
  {
    locale = "en-US",
    currency = "USD",
    users = [],
    relations = [],
    yes = "Yes",
    no = "No",
  }: {
    locale?: string
    currency?: string
    users?: CrmUser[]
    relations?: RelationOption[]
    yes?: string
    no?: string
  } = {}
): string {
  if (def.type === "checkbox") return value ? yes : no
  if (isEmpty(value)) return ""
  switch (def.type) {
    case "number":
      return formatNumber(Number(value), locale)
    case "currency":
      return formatMoney(Number(value), { locale, currency })
    case "date":
      return formatDate(String(value), locale)
    case "select":
      return def.options?.find((o) => o.value === value)?.label ?? String(value)
    case "multi-select":
      return (value as string[])
        .map((v) => def.options?.find((o) => o.value === v)?.label ?? v)
        .join(", ")
    case "user":
      return byId(users, String(value))?.name ?? String(value)
    case "relation":
      return byId(relations, String(value))?.label ?? String(value)
    case "rating":
      return "★".repeat(Number(value))
    default:
      return String(value)
  }
}

/**
 * The properties of a record (HubSpot's "About this contact", Attio's attribute list): typed
 * values edited inline, in collapsible groups, with hidden properties behind "show all", a search,
 * the history of each property and the creation of custom properties.
 *
 * Every type has its editor: text, multi-line text, email, phone (with country), URL, number,
 * currency, date, select, multi-select, user, relation, checkbox and star rating. Checkbox, rating
 * and the pickers save on change; text editors save with Enter (⌘Enter in multi-line) or the save
 * button and cancel with Escape. Each change goes to `onChange`; `values` is the source of truth.
 *
 * Variants: `layout` "stacked" (label above value, for narrow side panels) or "inline" (label
 * left, value right); `density`; `searchable`; `collapsible` groups.
 */
export function CrmPropertiesPanel({
  properties,
  values,
  onChange,
  groups,
  users = [],
  relations = [],
  history,
  onCreateProperty,
  layout = "inline",
  density = "default",
  searchable = false,
  collapsible = true,
  defaultShowHidden = false,
  defaultHideEmpty = false,
  title,
  locale = "en-US",
  currency = "USD",
  defaultCountry = "DE",
  labels: custom,
  className,
}: {
  properties: PropertyDef[]
  values: Record<string, unknown>
  onChange?: (key: string, value: unknown) => void
  /** The groups in order; properties without a group come first. */
  groups?: PropertyGroup[]
  users?: CrmUser[]
  relations?: RelationOption[]
  /** Earlier values by property key, newest first. */
  history?: Record<string, PropertyChange[]>
  /** Shows "Create property"; called with the new definition. */
  onCreateProperty?: (def: PropertyDef) => void
  layout?: "stacked" | "inline"
  density?: "compact" | "default"
  searchable?: boolean
  collapsible?: boolean
  defaultShowHidden?: boolean
  defaultHideEmpty?: boolean
  /** A heading above the panel; defaults to none. */
  title?: React.ReactNode
  locale?: string
  currency?: string
  /** Phone properties: the country of numbers without a prefix. */
  defaultCountry?: string
  labels?: Partial<CrmPropertiesPanelLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_PROPERTIES_PANEL_LABELS, custom)
  const [query, setQuery] = React.useState("")
  const [showHidden, setShowHidden] = React.useState(defaultShowHidden)
  const [hideEmpty, setHideEmpty] = React.useState(defaultHideEmpty)
  const [editing, setEditing] = React.useState<string | null>(null)
  const [collapsed, setCollapsed] = React.useState<Set<string>>(
    () => new Set(groups?.filter((g) => g.collapsed).map((g) => g.id))
  )
  const [creating, setCreating] = React.useState(false)

  const q = query.trim().toLowerCase()
  const visible = properties.filter(
    (p) =>
      (showHidden || !p.hidden || !!q) &&
      (!hideEmpty || p.type === "checkbox" || !isEmpty(values[p.key])) &&
      (!q || p.label.toLowerCase().includes(q))
  )
  const hiddenCount = properties.filter((p) => p.hidden).length
  const sections: { group?: PropertyGroup; items: PropertyDef[] }[] = []
  const ungrouped = visible.filter(
    (p) => !p.group || !groups?.some((g) => g.id === p.group)
  )
  if (ungrouped.length) sections.push({ items: ungrouped })
  for (const g of groups ?? []) {
    const items = visible.filter((p) => p.group === g.id)
    if (items.length) sections.push({ group: g, items })
  }

  const fmt = {
    locale,
    currency,
    users,
    relations,
    yes: labels.yes,
    no: labels.no,
  }

  function toggleGroup(id: string) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section
      data-slot="crm-properties-panel"
      className={cn("flex flex-col gap-3", className)}
    >
      {(title || searchable) && (
        <div className="flex flex-col gap-2">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {searchable && (
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={labels.search}
                aria-label={labels.search}
                className="pl-8"
              />
            </div>
          )}
        </div>
      )}
      {sections.length === 0 && (
        <p className="py-4 text-center text-sm text-muted-foreground">
          {fill(labels.noMatch, { query })}
        </p>
      )}
      {sections.map(({ group, items }) => {
        const isCollapsed = !!group && collapsed.has(group.id) && !q
        return (
          <div key={group?.id ?? "_"} className="flex flex-col">
            {group &&
              (collapsible ? (
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleGroup(group.id)}
                  className="flex items-center gap-1 rounded-md py-1 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronRightIcon
                    className={cn(
                      "size-3.5 transition-transform",
                      !isCollapsed && "rotate-90"
                    )}
                  />
                  {group.label}
                  <span className="font-normal tabular-nums">
                    {items.length}
                  </span>
                </button>
              ) : (
                <h3 className="py-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group.label}
                </h3>
              ))}
            {!isCollapsed && (
              <dl
                className={cn(
                  "flex flex-col",
                  density === "compact" ? "gap-0" : "gap-0.5"
                )}
              >
                {items.map((def) => (
                  <PropertyRow
                    key={def.key}
                    def={def}
                    value={values[def.key]}
                    editing={editing === def.key}
                    onEdit={() => setEditing(def.key)}
                    onDone={() => setEditing(null)}
                    onChange={
                      onChange && !def.readOnly
                        ? (v) => onChange(def.key, v)
                        : undefined
                    }
                    history={history?.[def.key]}
                    users={users}
                    relations={relations}
                    layout={layout}
                    density={density}
                    fmt={fmt}
                    defaultCountry={defaultCountry}
                    labels={labels}
                  />
                ))}
              </dl>
            )}
          </div>
        )
      })}
      <div className="flex flex-wrap items-center gap-1 border-t pt-2">
        {hiddenCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={showHidden}
            onClick={() => setShowHidden((s) => !s)}
          >
            {showHidden ? <EyeOffIcon /> : <EyeIcon />}
            {showHidden
              ? labels.hideHidden
              : fill(labels.showHiddenCount, { count: hiddenCount })}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={hideEmpty}
          onClick={() => setHideEmpty((s) => !s)}
        >
          {hideEmpty ? labels.showEmpty : labels.hideEmpty}
        </Button>
        {onCreateProperty && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => setCreating(true)}
          >
            <PlusIcon />
            {labels.addProperty}
          </Button>
        )}
      </div>
      {onCreateProperty && (
        <CreatePropertyDialog
          open={creating}
          onOpenChange={setCreating}
          groups={groups}
          existing={properties}
          onCreate={(def) => {
            onCreateProperty(def)
            setCreating(false)
          }}
          labels={labels}
        />
      )}
    </section>
  )
}

interface Fmt {
  locale: string
  currency: string
  users: CrmUser[]
  relations: RelationOption[]
  yes: string
  no: string
}

function PropertyRow({
  def,
  value,
  editing,
  onEdit,
  onDone,
  onChange,
  history,
  users,
  relations,
  layout,
  density,
  fmt,
  defaultCountry,
  labels,
}: {
  def: PropertyDef
  value: unknown
  editing: boolean
  onEdit: () => void
  onDone: () => void
  onChange?: (value: unknown) => void
  history?: PropertyChange[]
  users: CrmUser[]
  relations: RelationOption[]
  layout: "stacked" | "inline"
  density: "compact" | "default"
  fmt: Fmt
  defaultCountry: string
  labels: CrmPropertiesPanelLabels
}) {
  const labelId = React.useId()
  const immediate =
    def.type === "checkbox" ||
    def.type === "rating" ||
    def.type === "select" ||
    def.type === "multi-select" ||
    def.type === "user" ||
    def.type === "relation"

  let content: React.ReactNode
  if (def.type === "checkbox") {
    content = (
      <label className="inline-flex items-center gap-2 py-1 text-sm">
        <Checkbox
          checked={!!value}
          disabled={!onChange}
          aria-labelledby={labelId}
          onCheckedChange={(checked) => onChange?.(checked)}
        />
        {value ? fmt.yes : fmt.no}
      </label>
    )
  } else if (def.type === "rating") {
    content = (
      <Rating
        value={Number(value ?? 0)}
        max={def.max ?? 5}
        onChange={onChange}
        labelId={labelId}
        labels={labels}
      />
    )
  } else if (immediate && onChange) {
    content = (
      <PickerEditor
        def={def}
        value={value}
        onChange={onChange}
        users={users}
        relations={relations}
        labelId={labelId}
        labels={labels}
      />
    )
  } else if (editing && onChange) {
    content = (
      <TextEditor
        def={def}
        value={value}
        labelId={labelId}
        defaultCountry={defaultCountry}
        locale={fmt.locale}
        currency={fmt.currency}
        labels={labels}
        onSave={(v) => {
          onChange(v)
          onDone()
        }}
        onCancel={onDone}
      />
    )
  } else {
    content = (
      <DisplayValue
        def={def}
        value={value}
        fmt={fmt}
        users={users}
        relations={relations}
        labels={labels}
        onEdit={onChange ? onEdit : undefined}
      />
    )
  }

  return (
    <div
      data-property={def.key}
      className={cn(
        "group/property rounded-md px-1.5",
        layout === "inline"
          ? "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-2"
          : "flex flex-col",
        density === "compact" ? "py-0.5" : "py-1",
        editing && "bg-muted/50"
      )}
    >
      <dt
        id={labelId}
        title={def.description}
        className={cn(
          "flex min-w-0 items-center gap-1 text-muted-foreground",
          layout === "inline" ? "text-sm" : "text-xs"
        )}
      >
        <span className="truncate">{def.label}</span>
        {def.custom && (
          <span className="rounded border px-1 text-[0.6rem] leading-4 uppercase">
            {labels.custom}
          </span>
        )}
      </dt>
      <dd
        className={cn(
          "min-w-0",
          layout === "stacked" && "flex items-start gap-1"
        )}
      >
        <div className="min-w-0 flex-1">{content}</div>
        {layout === "stacked" && history && (
          <HistoryButton
            def={def}
            history={history}
            fmt={fmt}
            labels={labels}
          />
        )}
      </dd>
      {layout === "inline" && (
        <div className="flex w-7 justify-end">
          {history && (
            <HistoryButton
              def={def}
              history={history}
              fmt={fmt}
              labels={labels}
            />
          )}
        </div>
      )}
    </div>
  )
}

function DisplayValue({
  def,
  value,
  fmt,
  users,
  relations,
  labels,
  onEdit,
}: {
  def: PropertyDef
  value: unknown
  fmt: Fmt
  users: CrmUser[]
  relations: RelationOption[]
  labels: CrmPropertiesPanelLabels
  onEdit?: () => void
}) {
  let shown: React.ReactNode = formatPropertyValue(def, value, fmt) || (
    <span className="text-muted-foreground">{labels.empty}</span>
  )
  if (!isEmpty(value)) {
    if (def.type === "email")
      shown = (
        <a
          href={`mailto:${String(value)}`}
          className="text-primary hover:underline"
        >
          {String(value)}
        </a>
      )
    if (def.type === "url")
      shown = (
        <a
          href={String(value)}
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          {String(value).replace(/^https?:\/\//, "")}
        </a>
      )
    if (def.type === "phone")
      shown = (
        <a
          href={`tel:${String(value).replace(/\s/g, "")}`}
          className="hover:underline"
        >
          {String(value)}
        </a>
      )
    if (def.type === "user") {
      const u = byId(users, String(value))
      if (u)
        shown = (
          <span className="inline-flex items-center gap-1.5">
            <UserAvatar
              name={u.name}
              email={u.email}
              className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
            />
            {u.name}
          </span>
        )
    }
    if (def.type === "relation") {
      const r = byId(relations, String(value))
      if (r)
        shown = (
          <span className="inline-flex items-center gap-1.5">
            <RecordAvatar type={r.type} name={r.label} size="xs" />
            {r.label}
          </span>
        )
    }
  }
  if (!onEdit)
    return (
      <div
        className={cn(
          "py-1 text-sm break-words",
          def.type === "textarea" && "whitespace-pre-wrap"
        )}
      >
        {shown}
      </div>
    )
  return (
    <div className="flex min-w-0 items-center gap-1">
      <div
        className={cn(
          "min-w-0 flex-1 py-1 text-sm break-words",
          def.type === "textarea" && "whitespace-pre-wrap"
        )}
        onDoubleClick={onEdit}
      >
        {shown}
      </div>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={fill(labels.edit, { label: def.label })}
        onClick={onEdit}
        className="opacity-0 group-hover/property:opacity-100 focus-visible:opacity-100"
      >
        <PencilIcon />
      </Button>
    </div>
  )
}

/** Focuses the first field of an editor when it mounts. */
function focusFirst(el: HTMLElement | null) {
  el?.querySelector<HTMLElement>("input, textarea, button")?.focus()
}

function TextEditor({
  def,
  value,
  labelId,
  defaultCountry,
  locale,
  currency,
  labels,
  onSave,
  onCancel,
}: {
  def: PropertyDef
  value: unknown
  labelId: string
  defaultCountry: string
  locale: string
  currency: string
  labels: CrmPropertiesPanelLabels
  onSave: (value: unknown) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState<unknown>(value ?? "")
  const save = () =>
    onSave(typeof draft === "string" && draft.trim() === "" ? null : draft)
  let field: React.ReactNode
  if (def.type === "textarea") {
    field = (
      <Textarea
        aria-labelledby={labelId}
        value={String(draft ?? "")}
        rows={3}
        onChange={(e) => setDraft(e.target.value)}
      />
    )
  } else if (def.type === "phone") {
    field = (
      <PhoneInput
        aria-labelledby={labelId}
        value={String(draft ?? "")}
        defaultCountry={defaultCountry}
        size="sm"
        onValueChange={(v) => setDraft(v)}
      />
    )
  } else if (def.type === "number" || def.type === "currency") {
    field = (
      <NumberInput
        aria-labelledby={labelId}
        value={typeof draft === "number" ? draft : null}
        locale={locale}
        size="sm"
        format={
          def.type === "currency"
            ? { style: "currency", currency, maximumFractionDigits: 0 }
            : undefined
        }
        onValueChange={(v) => setDraft(v)}
      />
    )
  } else {
    field = (
      <Input
        aria-labelledby={labelId}
        type={
          def.type === "email"
            ? "email"
            : def.type === "url"
              ? "url"
              : def.type === "date"
                ? "date"
                : "text"
        }
        value={String(draft ?? "")}
        onChange={(e) => setDraft(e.target.value)}
        className="h-7"
      />
    )
  }
  return (
    <div
      ref={focusFirst}
      className="flex flex-col gap-1.5 py-1"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault()
          e.stopPropagation()
          onCancel()
        }
        if (
          e.key === "Enter" &&
          (def.type !== "textarea" || e.metaKey || e.ctrlKey) &&
          !(e.target instanceof HTMLButtonElement)
        ) {
          e.preventDefault()
          save()
        }
      }}
    >
      {field}
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={onCancel}>
          <XIcon />
          {labels.cancel}
        </Button>
        <Button size="xs" onClick={save}>
          <CheckIcon />
          {labels.save}
        </Button>
      </div>
    </div>
  )
}

function PickerEditor({
  def,
  value,
  onChange,
  users,
  relations,
  labelId,
  labels,
}: {
  def: PropertyDef
  value: unknown
  onChange: (value: unknown) => void
  users: CrmUser[]
  relations: RelationOption[]
  labelId: string
  labels: CrmPropertiesPanelLabels
}) {
  if (def.type === "multi-select") {
    return (
      <MultiSelect
        aria-labelledby={labelId}
        size="sm"
        options={(def.options ?? []).map((o) => ({
          value: o.value,
          label: o.label,
        }))}
        value={(value as string[] | undefined) ?? []}
        onValueChange={onChange}
        labels={{ placeholder: labels.select }}
        className="w-full border-transparent shadow-none hover:border-input"
      />
    )
  }
  let options: SelectOption[] = []
  if (def.type === "select")
    options = (def.options ?? []).map((o) => ({
      value: o.value,
      label: o.label,
    }))
  if (def.type === "user")
    options = users.map((u) => ({
      value: u.id,
      label: u.name,
      description: u.email,
    }))
  if (def.type === "relation")
    options = relations
      .filter((r) => !def.relationType || r.type === def.relationType)
      .map((r) => ({ value: r.id, label: r.label, description: r.hint }))
  const tone =
    def.type === "select"
      ? def.options?.find((o) => o.value === value)?.tone
      : undefined
  return (
    <SelectBox
      aria-labelledby={labelId}
      size="sm"
      searchable={options.length > 7}
      clearable
      options={options}
      value={(value as string | null | undefined) ?? null}
      onValueChange={(v) => onChange(v)}
      labels={{ placeholder: labels.select }}
      renderValue={
        tone
          ? (option) => (
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
                  tone
                )}
              >
                {option.label}
              </span>
            )
          : undefined
      }
      className="w-full border-transparent shadow-none hover:border-input"
    />
  )
}

function Rating({
  value,
  max,
  onChange,
  labelId,
  labels,
}: {
  value: number
  max: number
  onChange?: (value: unknown) => void
  labelId: string
  labels: CrmPropertiesPanelLabels
}) {
  const stars = Array.from({ length: max }, (_, i) => i + 1)
  if (!onChange) {
    return (
      <span
        role="img"
        aria-label={fill(labels.rating, { value, max })}
        className="flex py-1"
      >
        {stars.map((n) => (
          <StarIcon
            key={n}
            className={cn(
              "size-4",
              n <= value
                ? "fill-warning text-warning"
                : "text-muted-foreground/40"
            )}
          />
        ))}
      </span>
    )
  }
  return (
    <div role="radiogroup" aria-labelledby={labelId} className="flex py-0.5">
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={fill(labels.setRating, { n })}
          tabIndex={n === (value || 1) ? 0 : -1}
          onClick={() => onChange(n === value ? 0 : n)}
          onKeyDown={(e) => {
            const delta =
              e.key === "ArrowRight" || e.key === "ArrowUp"
                ? 1
                : e.key === "ArrowLeft" || e.key === "ArrowDown"
                  ? -1
                  : 0
            if (!delta) return
            e.preventDefault()
            const next = Math.min(max, Math.max(1, (value || 0) + delta))
            onChange(next)
            ;(
              e.currentTarget.parentElement?.children[next - 1] as
                HTMLElement | undefined
            )?.focus()
          }}
          className="rounded p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <StarIcon
            className={cn(
              "size-4",
              n <= value
                ? "fill-warning text-warning"
                : "text-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  )
}

function HistoryButton({
  def,
  history,
  fmt,
  labels,
}: {
  def: PropertyDef
  history: PropertyChange[]
  fmt: Fmt
  labels: CrmPropertiesPanelLabels
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={fill(labels.historyOf, { label: def.label })}
            title={labels.history}
            className="text-muted-foreground opacity-0 group-hover/property:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
          />
        }
      >
        <HistoryIcon />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="text-xs font-semibold">
          {fill(labels.historyOf, { label: def.label })}
        </p>
        {history.length === 0 ? (
          <p className="text-xs text-muted-foreground">{labels.historyEmpty}</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {history.map((h, i) => {
              const who = byId(fmt.users, h.userId)?.name ?? h.source ?? ""
              return (
                <li key={i} className="flex flex-col border-l-2 pl-2">
                  <span className="text-sm break-words">
                    {formatPropertyValue(def, h.value, fmt) || labels.empty}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {fill(labels.changedBy, {
                      who,
                      date: formatDate(h.at, fmt.locale, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                    })}
                  </span>
                </li>
              )
            })}
          </ol>
        )}
      </PopoverContent>
    </Popover>
  )
}

function CreatePropertyDialog({
  open,
  onOpenChange,
  groups,
  existing,
  onCreate,
  labels,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups?: PropertyGroup[]
  existing: PropertyDef[]
  onCreate: (def: PropertyDef) => void
  labels: CrmPropertiesPanelLabels
}) {
  const [label, setLabel] = React.useState("")
  const [type, setType] = React.useState<PropertyType>("text")
  const [group, setGroup] = React.useState<string>(groups?.at(-1)?.id ?? "")
  const [options, setOptions] = React.useState("")
  const withOptions = type === "select" || type === "multi-select"

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const name = label.trim()
    if (!name) return
    let key = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
    while (existing.some((p) => p.key === key)) key += "_"
    onCreate({
      key,
      label: name,
      type,
      group: group || undefined,
      custom: true,
      options: withOptions
        ? options
            .split("\n")
            .map((o) => o.trim())
            .filter(Boolean)
            .map((o) => ({
              value: o.toLowerCase().replace(/\s+/g, "-"),
              label: o,
            }))
        : undefined,
    })
    setLabel("")
    setOptions("")
    setType("text")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{labels.create.title}</DialogTitle>
            <DialogDescription>{labels.create.description}</DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {labels.create.label}
            <Input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <div className="flex flex-col gap-1.5 text-sm font-medium">
            <span id="crm-create-type">{labels.create.type}</span>
            <SelectBox
              aria-labelledby="crm-create-type"
              options={PROPERTY_TYPES.map((t) => ({
                value: t,
                label: labels.types[t],
              }))}
              value={type}
              onValueChange={(v) => v && setType(v as PropertyType)}
            />
          </div>
          {groups && groups.length > 0 && (
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <span id="crm-create-group">{labels.create.group}</span>
              <SelectBox
                aria-labelledby="crm-create-group"
                options={groups.map((g) => ({ value: g.id, label: g.label }))}
                value={group}
                onValueChange={(v) => setGroup(v ?? "")}
              />
            </div>
          )}
          {withOptions && (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {labels.create.options}
              <Textarea
                rows={4}
                value={options}
                onChange={(e) => setOptions(e.target.value)}
              />
              <span className="text-xs font-normal text-muted-foreground">
                {labels.create.optionsHint}
              </span>
            </label>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {labels.create.cancel}
            </Button>
            <Button type="submit">{labels.create.submit}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
