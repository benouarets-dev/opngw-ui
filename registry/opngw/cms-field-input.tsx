"use client"

import {
  ChevronDownIcon,
  CopyIcon,
  GlobeIcon,
  GripVerticalIcon,
  ImageIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type CmsField,
  type CmsFolder,
  type CmsMedia,
  emptyValue,
  moveItem,
  slugify,
  useReorder,
  validateField,
  type CmsValidationLabels,
  CMS_VALIDATION_LABELS,
} from "@/components/opngw/cms-shared"
import { ColorPicker } from "@/components/opngw/color-picker"
import { DatePicker } from "@/components/opngw/date-picker"
import { MarkdownEditor } from "@/components/opngw/markdown-editor"
import { MediaPickerDialog } from "@/components/opngw/media-library"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the generated field inputs. */
export interface CmsFieldInputLabels {
  localized: string
  shared: string
  add: string
  addItem: string
  addBlock: string
  remove: string
  duplicate: string
  reorder: string
  collapse: string
  expand: string
  item: string
  empty: string
  chooseMedia: string
  removeMedia: string
  choose: string
  generate: string
  invalidJson: string
  time: string
  yes: string
  no: string
  validation: CmsValidationLabels
}

export const CMS_FIELD_INPUT_LABELS: CmsFieldInputLabels = {
  localized: "Localised: this locale only",
  shared: "Shared across locales",
  add: "Add",
  addItem: "Add {field}",
  addBlock: "Add block",
  remove: "Remove {item}",
  duplicate: "Duplicate {item}",
  reorder: "Reorder {item}: drag, or use the arrow keys",
  collapse: "Collapse {item}",
  expand: "Expand {item}",
  item: "Item {n}",
  empty: "Nothing added yet.",
  chooseMedia: "Choose…",
  removeMedia: "Remove {name}",
  choose: "Choose…",
  generate: "Generate from {field}",
  invalidJson: "Not valid JSON",
  time: "Time",
  yes: "Yes",
  no: "No",
  validation: CMS_VALIDATION_LABELS,
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

/** What the generated inputs need besides the value: options for relations and media. */
export interface CmsFieldContext {
  /** Entries that relation fields can point to, by content type id. */
  relations?: Record<string, { id: string; title: string }[]>
  media?: CmsMedia[]
  folders?: CmsFolder[]
  onUpload?: React.ComponentProps<typeof MediaPickerDialog>["onUpload"]
  locale?: string
  /** Show errors of empty required fields (after a first publish attempt). */
  showErrors?: boolean
  labels: CmsFieldInputLabels
}

/** The text of a block or repeater item for its header. */
function itemTitle(
  value: Record<string, unknown>,
  fields: CmsField[],
  fallback: string
) {
  for (const f of fields) {
    const v = value[f.name]
    if (typeof v === "string" && v.trim() && f.type !== "media")
      return v.length > 60 ? `${v.slice(0, 60)}…` : v
  }
  return fallback
}

/**
 * The fields of a schema as a form: one input per field type, with repeaters and dynamic zones
 * nested. `value` is the entry data; `onChange` receives the whole updated object.
 */
export function CmsFieldsForm({
  fields,
  value,
  onChange,
  context,
  scope = "root",
  className,
}: {
  fields: CmsField[]
  value: Record<string, unknown>
  onChange: (value: Record<string, unknown>) => void
  context: CmsFieldContext
  scope?: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {fields.map((field) => (
        <CmsFieldInput
          key={field.id}
          field={field}
          value={value[field.name]}
          siblings={value}
          scope={`${scope}.${field.name}`}
          context={context}
          onChange={(v) => onChange({ ...value, [field.name]: v })}
        />
      ))}
    </div>
  )
}

/** One generated input with its label, help, localisation hint and validation message. */
export function CmsFieldInput({
  field,
  value,
  onChange,
  siblings = {},
  context,
  scope,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  /** The values of the sibling fields (e.g. the source of a slug). */
  siblings?: Record<string, unknown>
  context: CmsFieldContext
  scope: string
}) {
  const { labels } = context
  const id = React.useId()
  const [touched, setTouched] = React.useState(false)
  const error =
    touched || context.showErrors
      ? validateField(field, value, labels.validation)
      : null
  const describedBy = [
    field.help ? `${id}-help` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ")
  const common = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
    "aria-required": field.required || undefined,
    onBlur: () => setTouched(true),
  }
  const isGroup = field.type === "group" || field.type === "blocks"
  const Wrapper = isGroup ? "fieldset" : "div"
  const length =
    (field.type === "text" || field.type === "slug") && field.max
      ? String(value ?? "").length
      : null

  return (
    <Wrapper className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center gap-2">
        {isGroup ? (
          <legend className="text-sm font-medium">
            {field.label}
            {field.required ? (
              <span aria-hidden className="ml-0.5 text-destructive">
                *
              </span>
            ) : null}
          </legend>
        ) : (
          <label htmlFor={id} className="text-sm font-medium">
            {field.label}
            {field.required ? (
              <span aria-hidden className="ml-0.5 text-destructive">
                *
              </span>
            ) : null}
          </label>
        )}
        {field.localized ? (
          <span
            title={labels.localized}
            className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
          >
            <GlobeIcon className="size-3" aria-hidden />
            <span className="sr-only">{labels.localized}</span>
            {context.locale}
          </span>
        ) : null}
        {length !== null ? (
          <span
            className={cn(
              "ml-auto text-xs text-muted-foreground tabular-nums",
              field.max && length > field.max && "text-destructive"
            )}
          >
            {length}/{field.max}
          </span>
        ) : null}
      </div>
      <FieldControl
        field={field}
        value={value}
        onChange={(v) => {
          onChange(v)
        }}
        siblings={siblings}
        context={context}
        scope={scope}
        common={common}
      />
      {field.help ? (
        <p id={`${id}-help`} className="text-xs text-muted-foreground">
          {field.help}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </Wrapper>
  )
}

type Common = {
  id: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-required"?: boolean
  onBlur: () => void
}

function FieldControl({
  field,
  value,
  onChange,
  siblings,
  context,
  scope,
  common,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  siblings: Record<string, unknown>
  context: CmsFieldContext
  scope: string
  common: Common
}) {
  const { labels } = context
  switch (field.type) {
    case "text":
      return field.multiline ? (
        <Textarea
          {...common}
          rows={3}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input
          {...common}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    case "richtext":
      return (
        <MarkdownEditor
          label={field.label}
          value={String(value ?? "")}
          onValueChange={onChange}
          rows={8}
          defaultView="write"
        />
      )
    case "number":
      return (
        <Input
          {...common}
          type="number"
          inputMode={field.integer ? "numeric" : "decimal"}
          step={field.integer ? 1 : "any"}
          min={field.min}
          max={field.max}
          className="max-w-48"
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      )
    case "boolean":
      return (
        <span className="flex items-center gap-2">
          <Switch
            id={common.id}
            aria-describedby={common["aria-describedby"]}
            checked={Boolean(value)}
            onCheckedChange={(v) => onChange(v)}
          />
          <span className="text-sm text-muted-foreground">
            {value ? labels.yes : labels.no}
          </span>
        </span>
      )
    case "date": {
      const text = String(value ?? "")
      const [date, time] = text.split("T")
      return (
        <span className="flex flex-wrap items-center gap-2">
          <DatePicker
            label={field.label}
            value={date || null}
            locale={context.locale}
            onValueChange={(d) =>
              onChange(
                d ? (field.withTime ? `${d}T${time || "09:00"}` : d) : ""
              )
            }
            className="w-48"
          />
          {field.withTime ? (
            <Input
              type="time"
              aria-label={`${field.label}: ${labels.time}`}
              value={time ?? ""}
              disabled={!date}
              className="w-32"
              onChange={(e) => onChange(`${date}T${e.target.value}`)}
            />
          ) : null}
        </span>
      )
    }
    case "select": {
      const options = field.options ?? []
      if (field.multiple) {
        const list = Array.isArray(value) ? (value as string[]) : []
        return (
          <div
            role="group"
            aria-labelledby={common.id}
            className="flex flex-wrap gap-2"
          >
            {options.map((o) => (
              <label
                key={o}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm has-checked:border-primary has-checked:bg-primary/10"
              >
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={list.includes(o)}
                  onChange={(e) =>
                    onChange(
                      e.target.checked
                        ? [...list, o]
                        : list.filter((x) => x !== o)
                    )
                  }
                />
                {o}
              </label>
            ))}
          </div>
        )
      }
      return (
        <NativeSelect
          {...common}
          value={String(value ?? "")}
          className="max-w-72"
          onChange={(e) => onChange(e.target.value)}
        >
          <NativeSelectOption value="">—</NativeSelectOption>
          {options.map((o) => (
            <NativeSelectOption key={o} value={o}>
              {o}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )
    }
    case "relation":
      return (
        <RelationInput
          field={field}
          value={value}
          onChange={onChange}
          context={context}
          common={common}
        />
      )
    case "media":
      return (
        <MediaInput
          field={field}
          value={value}
          onChange={onChange}
          context={context}
          common={common}
        />
      )
    case "slug": {
      const source = field.slugFrom ? siblings[field.slugFrom] : undefined
      return (
        <span className="flex gap-2">
          <Input
            {...common}
            value={String(value ?? "")}
            className="font-mono"
            onChange={(e) => onChange(e.target.value)}
          />
          {field.slugFrom ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={fmt(labels.generate, { field: field.slugFrom })}
              title={fmt(labels.generate, { field: field.slugFrom })}
              onClick={() => onChange(slugify(String(source ?? "")))}
            >
              <RefreshCwIcon />
            </Button>
          ) : null}
        </span>
      )
    }
    case "json":
      return (
        <JsonInput
          value={value}
          onChange={onChange}
          common={common}
          labels={labels}
        />
      )
    case "color":
      return (
        <ColorPicker
          id={common.id}
          aria-label={field.label}
          value={typeof value === "string" && value ? value : null}
          onValueChange={(v) => onChange(v)}
          className="max-w-56"
        />
      )
    case "group":
      return field.repeatable ? (
        <Repeater
          field={field}
          value={value}
          onChange={onChange}
          context={context}
          scope={scope}
        />
      ) : (
        <div className="rounded-lg border bg-muted/20 p-4">
          <CmsFieldsForm
            fields={field.fields ?? []}
            value={(value as Record<string, unknown>) ?? {}}
            onChange={onChange}
            context={context}
            scope={scope}
          />
        </div>
      )
    case "blocks":
      return (
        <DynamicZone
          field={field}
          value={value}
          onChange={onChange}
          context={context}
          scope={scope}
        />
      )
  }
}

function JsonInput({
  value,
  onChange,
  common,
  labels,
}: {
  value: unknown
  onChange: (value: unknown) => void
  common: Common
  labels: CmsFieldInputLabels
}) {
  const [text, setText] = React.useState(() =>
    typeof value === "string" ? value : JSON.stringify(value ?? null, null, 2)
  )
  const [invalid, setInvalid] = React.useState(false)
  return (
    <>
      <Textarea
        {...common}
        aria-invalid={invalid || common["aria-invalid"]}
        rows={5}
        spellCheck={false}
        className="font-mono text-xs"
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          try {
            onChange(JSON.parse(e.target.value || "null"))
            setInvalid(false)
          } catch {
            setInvalid(true)
          }
        }}
      />
      {invalid ? (
        <span className="text-xs text-destructive">{labels.invalidJson}</span>
      ) : null}
    </>
  )
}

function RelationInput({
  field,
  value,
  onChange,
  context,
  common,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  context: CmsFieldContext
  common: Common
}) {
  const options = context.relations?.[field.relationTo ?? ""] ?? []
  const title = (id: string) => options.find((o) => o.id === id)?.title ?? id
  if (!field.multiple)
    return (
      <NativeSelect
        {...common}
        value={String(value ?? "")}
        className="max-w-80"
        onChange={(e) => onChange(e.target.value)}
      >
        <NativeSelectOption value="">—</NativeSelectOption>
        {options.map((o) => (
          <NativeSelectOption key={o.id} value={o.id}>
            {o.title}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    )
  const list = Array.isArray(value) ? (value as string[]) : []
  return (
    <div className="flex flex-wrap items-center gap-2">
      {list.map((id) => (
        <span
          key={id}
          className="inline-flex items-center gap-1 rounded-full border bg-muted/50 py-0.5 pr-1 pl-2.5 text-sm"
        >
          {title(id)}
          <button
            type="button"
            aria-label={fmt(context.labels.remove, { item: title(id) })}
            onClick={() => onChange(list.filter((x) => x !== id))}
            className="rounded-full p-0.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      <NativeSelect
        {...common}
        value=""
        className="w-48"
        onChange={(e) => e.target.value && onChange([...list, e.target.value])}
      >
        <NativeSelectOption value="">
          {context.labels.choose}
        </NativeSelectOption>
        {options
          .filter((o) => !list.includes(o.id))
          .map((o) => (
            <NativeSelectOption key={o.id} value={o.id}>
              {o.title}
            </NativeSelectOption>
          ))}
      </NativeSelect>
    </div>
  )
}

function MediaInput({
  field,
  value,
  onChange,
  context,
  common,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  context: CmsFieldContext
  common: Common
}) {
  const [open, setOpen] = React.useState(false)
  const ids = Array.isArray(value)
    ? (value as string[])
    : value
      ? [String(value)]
      : []
  const items = ids
    .map((id) => context.media?.find((m) => m.id === id))
    .filter((m): m is CmsMedia => Boolean(m))
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((m) => (
        <span
          key={m.id}
          className="group relative size-24 overflow-hidden rounded-lg border bg-muted"
        >
          {m.kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={m.url}
              alt={m.alt ?? ""}
              className="size-full object-cover"
              style={{
                objectPosition: m.focal
                  ? `${m.focal.x * 100}% ${m.focal.y * 100}%`
                  : undefined,
              }}
            />
          ) : (
            <span className="flex size-full items-center justify-center p-1 text-center text-[11px] break-all">
              {m.name}
            </span>
          )}
          <button
            type="button"
            aria-label={fmt(context.labels.removeMedia, { name: m.name })}
            onClick={() =>
              onChange(field.multiple ? ids.filter((x) => x !== m.id) : "")
            }
            className="absolute top-1 right-1 rounded-full bg-background/90 p-1 opacity-0 shadow outline-none group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      <Button
        type="button"
        variant="outline"
        id={common.id}
        aria-describedby={common["aria-describedby"]}
        className="h-24 w-24 flex-col"
        onClick={() => setOpen(true)}
      >
        <ImageIcon />
        <span className="text-xs">{context.labels.chooseMedia}</span>
      </Button>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        media={context.media ?? []}
        folders={context.folders}
        multiple={field.multiple}
        defaultSelected={ids}
        onUpload={context.onUpload}
        onConfirm={(chosen) =>
          onChange(field.multiple ? chosen : (chosen[0] ?? ""))
        }
      />
    </div>
  )
}

/** A collapsible, reorderable list of items (repeater rows or dynamic-zone blocks). */
function SortableItems({
  items,
  onChange,
  scope,
  title,
  renderBody,
  labels,
}: {
  items: Record<string, unknown>[]
  onChange: (items: Record<string, unknown>[]) => void
  scope: string
  title: (item: Record<string, unknown>, index: number) => React.ReactNode
  renderBody: (
    item: Record<string, unknown>,
    index: number,
    onItem: (item: Record<string, unknown>) => void
  ) => React.ReactNode
  labels: CmsFieldInputLabels
}) {
  const [collapsed, setCollapsed] = React.useState<string[]>([])
  const reorder = useReorder(
    items.length,
    (from, to) => onChange(moveItem(items, from, to)),
    scope
  )
  const keyOf = (item: Record<string, unknown>, index: number) =>
    String(item._key ?? index)
  if (!items.length)
    return (
      <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        {labels.empty}
      </p>
    )
  return (
    <ol className="flex flex-col gap-2">
      {items.map((item, index) => {
        const key = keyOf(item, index)
        const isCollapsed = collapsed.includes(key)
        const name = fmt(labels.item, { n: index + 1 })
        return (
          <li
            key={key}
            data-reorder-row
            {...reorder.item(index)}
            className="rounded-lg border bg-background data-dragging:opacity-50 data-over:border-primary data-over:ring-2 data-over:ring-primary/30"
          >
            <div
              className="flex items-center gap-1 border-b px-2 py-1.5 data-[collapsed=true]:border-b-0"
              data-collapsed={isCollapsed}
            >
              <button
                type="button"
                {...reorder.handle(index)}
                aria-label={fmt(labels.reorder, { item: name })}
                className="cursor-grab rounded p-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <GripVerticalIcon className="size-4" />
              </button>
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-label={fmt(isCollapsed ? labels.expand : labels.collapse, {
                  item: name,
                })}
                onClick={() =>
                  setCollapsed((c) =>
                    isCollapsed ? c.filter((x) => x !== key) : [...c, key]
                  )
                }
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded px-1 py-0.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform",
                    isCollapsed && "-rotate-90"
                  )}
                />
                <span className="min-w-0 truncate">{title(item, index)}</span>
              </button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={fmt(labels.duplicate, { item: name })}
                onClick={() => {
                  const next = items.slice()
                  next.splice(index + 1, 0, {
                    ...structuredClone(item),
                    _key: `k${Math.random().toString(36).slice(2, 8)}`,
                  })
                  onChange(next)
                }}
              >
                <CopyIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={fmt(labels.remove, { item: name })}
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2Icon />
              </Button>
            </div>
            {isCollapsed ? null : (
              <div className="p-3">
                {renderBody(item, index, (next) =>
                  onChange(items.map((x, i) => (i === index ? next : x)))
                )}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const newKey = () => `k${Math.random().toString(36).slice(2, 8)}`

function Repeater({
  field,
  value,
  onChange,
  context,
  scope,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  context: CmsFieldContext
  scope: string
}) {
  const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
  const fields = field.fields ?? []
  const atMax = field.max != null && items.length >= field.max
  return (
    <div className="flex flex-col gap-2">
      <SortableItems
        items={items}
        onChange={onChange}
        scope={scope}
        labels={context.labels}
        title={(item, i) =>
          itemTitle(item, fields, fmt(context.labels.item, { n: i + 1 }))
        }
        renderBody={(item, i, onItem) => (
          <CmsFieldsForm
            fields={fields}
            value={item}
            onChange={onItem}
            context={context}
            scope={`${scope}.${i}`}
          />
        )}
      />
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={atMax}
          onClick={() =>
            onChange([
              ...items,
              Object.fromEntries([
                ["_key", newKey()],
                ...fields.map((f) => [f.name, emptyValue(f)]),
              ]),
            ])
          }
        >
          <PlusIcon /> {fmt(context.labels.addItem, { field: field.label })}
        </Button>
      </div>
    </div>
  )
}

function DynamicZone({
  field,
  value,
  onChange,
  context,
  scope,
}: {
  field: CmsField
  value: unknown
  onChange: (value: unknown) => void
  context: CmsFieldContext
  scope: string
}) {
  const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
  const blocks = field.blocks ?? []
  const atMax = field.max != null && items.length >= field.max
  return (
    <div className="flex flex-col gap-2">
      <SortableItems
        items={items}
        onChange={onChange}
        scope={scope}
        labels={context.labels}
        title={(item, i) => {
          const block = blocks.find((b) => b.name === item._type)
          return (
            <>
              <span className="mr-2 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                {block?.label ?? String(item._type)}
              </span>
              <span className="text-muted-foreground">
                {itemTitle(
                  item,
                  block?.fields ?? [],
                  fmt(context.labels.item, { n: i + 1 })
                )}
              </span>
            </>
          )
        }}
        renderBody={(item, i, onItem) => {
          const block = blocks.find((b) => b.name === item._type)
          return block ? (
            <CmsFieldsForm
              fields={block.fields}
              value={item}
              onChange={onItem}
              context={context}
              scope={`${scope}.${i}`}
            />
          ) : (
            <pre className="overflow-auto text-xs">
              {JSON.stringify(item, null, 2)}
            </pre>
          )
        }}
      />
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={atMax}
            render={<Button type="button" variant="outline" size="sm" />}
          >
            <PlusIcon /> {context.labels.addBlock}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-48">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{field.label}</DropdownMenuLabel>
              {blocks.map((b) => (
                <DropdownMenuItem
                  key={b.id}
                  onClick={() =>
                    onChange([
                      ...items,
                      Object.fromEntries([
                        ["_type", b.name],
                        ["_key", newKey()],
                        ...b.fields.map((f) => [f.name, emptyValue(f)]),
                      ]),
                    ])
                  }
                >
                  {b.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

/** All validation errors of entry data against a schema, by dotted path. */
export function validateEntry(
  fields: CmsField[],
  data: Record<string, unknown>,
  labels: CmsValidationLabels = CMS_VALIDATION_LABELS,
  path = ""
): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const v = data[f.name]
    const key = path ? `${path}.${f.name}` : f.name
    const error = validateField(f, v, labels)
    if (error) errors[key] = error
    if (f.type === "group" && f.fields) {
      const rows = f.repeatable ? (Array.isArray(v) ? v : []) : [v ?? {}]
      rows.forEach((row, i) =>
        Object.assign(
          errors,
          validateEntry(
            f.fields!,
            (row as Record<string, unknown>) ?? {},
            labels,
            f.repeatable ? `${key}.${i}` : key
          )
        )
      )
    }
    if (f.type === "blocks" && Array.isArray(v))
      v.forEach((block, i) => {
        const type = f.blocks?.find(
          (b) => b.name === (block as Record<string, unknown>)._type
        )
        if (type)
          Object.assign(
            errors,
            validateEntry(
              type.fields,
              block as Record<string, unknown>,
              labels,
              `${key}.${i}`
            )
          )
      })
  }
  return errors
}
