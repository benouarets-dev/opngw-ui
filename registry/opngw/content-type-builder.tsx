"use client"

import {
  BracesIcon,
  CalendarIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  CopyIcon,
  FileTextIcon,
  GripVerticalIcon,
  HashIcon,
  ImageIcon,
  LanguagesIcon,
  LayersIcon,
  Link2Icon,
  ListIcon,
  type LucideIcon,
  PaletteIcon,
  PencilIcon,
  PlusIcon,
  RepeatIcon,
  SquareStackIcon,
  TextCursorInputIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react"
import * as React from "react"

import {
  apiKey,
  CMS_FIELD_TYPE_LABELS,
  type CmsBlockType,
  type CmsContentType,
  type CmsField,
  type CmsFieldType,
  cmsId,
  moveItem,
  useReorder,
} from "@/components/opngw/cms-shared"
import { JsonViewer } from "@/components/opngw/json-viewer"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the content type builder. */
export interface ContentTypeBuilderLabels {
  title: string
  collections: string
  singletons: string
  newType: string
  newTypeDescription: string
  typeLabel: string
  typeApiId: string
  kind: string
  collection: string
  singleton: string
  create: string
  cancel: string
  fields: string
  schema: string
  addField: string
  addFieldTitle: string
  addFieldDescription: string
  noFields: string
  edit: string
  remove: string
  duplicate: string
  reorder: string
  moved: string
  fieldSettings: string
  basic: string
  validation: string
  advanced: string
  label: string
  apiName: string
  help: string
  required: string
  unique: string
  localized: string
  localizedHint: string
  min: string
  max: string
  pattern: string
  patternHint: string
  multiline: string
  integer: string
  withTime: string
  options: string
  optionsHint: string
  multiple: string
  relationTo: string
  slugFrom: string
  repeatable: string
  nestedFields: string
  blockTypes: string
  addBlockType: string
  blockName: string
  defaultValue: string
  save: string
  done: string
  draftAndPublish: string
  typeLocalized: string
  titleField: string
  description: string
  saveSchema: string
  deleteType: string
  fieldTypeHints: Record<CmsFieldType, string>
}

export const CONTENT_TYPE_BUILDER_LABELS: ContentTypeBuilderLabels = {
  title: "Content model",
  collections: "Collections",
  singletons: "Singletons",
  newType: "New content type",
  newTypeDescription:
    "A collection holds many entries (posts, products); a singleton exactly one (settings, home).",
  typeLabel: "Display name",
  typeApiId: "API ID",
  kind: "Kind",
  collection: "Collection",
  singleton: "Singleton",
  create: "Create",
  cancel: "Cancel",
  fields: "Fields",
  schema: "Schema JSON",
  addField: "Add field",
  addFieldTitle: "Add a field",
  addFieldDescription: "Choose the type of the new field.",
  noFields: "No fields yet. Add the first one.",
  edit: "Edit {field}",
  remove: "Remove {field}",
  duplicate: "Duplicate {field}",
  reorder: "Reorder {field}: drag, or use the arrow keys",
  moved: "{field} moved to position {n}",
  fieldSettings: "Field settings",
  basic: "Basic",
  validation: "Validation",
  advanced: "Advanced",
  label: "Label",
  apiName: "API name",
  help: "Help text",
  required: "Required",
  unique: "Unique",
  localized: "Localised",
  localizedHint: "Each locale gets its own value.",
  min: "Minimum",
  max: "Maximum",
  pattern: "Pattern (regular expression)",
  patternHint: "E.g. ^[A-Z]{2}-\\d+$",
  multiline: "Multi-line",
  integer: "Integer only",
  withTime: "With time of day",
  options: "Options",
  optionsHint: "One option per line.",
  multiple: "Allow several",
  relationTo: "Related content type",
  slugFrom: "Generate from",
  repeatable: "Repeatable (repeater)",
  nestedFields: "Nested fields",
  blockTypes: "Block types",
  addBlockType: "Add block type",
  blockName: "Block name",
  defaultValue: "Default value",
  save: "Save field",
  done: "Done",
  draftAndPublish: "Draft & publish",
  typeLocalized: "Localisation",
  titleField: "Title field",
  description: "Description",
  saveSchema: "Save schema",
  deleteType: "Delete type",
  fieldTypeHints: {
    text: "Titles, names, short or long plain text",
    richtext: "Formatted text with headings, lists and links",
    number: "Integers and decimals",
    boolean: "Yes or no",
    date: "A date, optionally with time",
    select: "One or several fixed options",
    relation: "Links to entries of another type",
    media: "Images, videos and files",
    slug: "A URL-safe identifier",
    json: "Any structured data",
    color: "A hex colour",
    group: "Nested fields, once or repeated",
    blocks: "A dynamic zone of mixed blocks",
  },
}

/** The icon of each field type. */
export const CMS_FIELD_ICONS: Record<CmsFieldType, LucideIcon> = {
  text: TypeIcon,
  richtext: FileTextIcon,
  number: HashIcon,
  boolean: CheckSquareIcon,
  date: CalendarIcon,
  select: ListIcon,
  relation: Link2Icon,
  media: ImageIcon,
  slug: TextCursorInputIcon,
  json: BracesIcon,
  color: PaletteIcon,
  group: RepeatIcon,
  blocks: SquareStackIcon,
}

const FIELD_TYPES = Object.keys(CMS_FIELD_TYPE_LABELS) as CmsFieldType[]

type Fmt = (text: string, vars: Record<string, string | number>) => string
const fmt: Fmt = (text, vars) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

interface Ctx {
  labels: ContentTypeBuilderLabels
  typeLabels: Record<CmsFieldType, string>
  types: CmsContentType[]
  announce: (text: string) => void
}
const BuilderContext = React.createContext<Ctx | null>(null)
const useCtx = () => React.useContext(BuilderContext)!

/**
 * A content model editor in the manner of Strapi, Payload or Sanity: collections and singletons
 * with typed fields (text, rich text, number, boolean, date, select, relation, media, slug, JSON,
 * colour, group / repeater, blocks as a dynamic zone), validation (required, min / max, pattern,
 * unique), per-field localisation, drag (or keyboard) reordering and a field-settings sheet. The
 * model is emitted through `onChange` and visible as schema JSON.
 */
export function ContentTypeBuilder({
  types: typesProp,
  defaultTypes = [],
  onChange,
  onSave,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  typeLabels: customTypeLabels,
  labels: custom,
  className,
}: {
  types?: CmsContentType[]
  defaultTypes?: CmsContentType[]
  onChange?: (types: CmsContentType[]) => void
  /** Shows a "Save schema" button. */
  onSave?: (types: CmsContentType[]) => void
  /** The id of the open content type. */
  selected?: string
  defaultSelected?: string
  onSelectedChange?: (id: string) => void
  /** Names of the field types (defaults to English). */
  typeLabels?: Partial<Record<CmsFieldType, string>>
  labels?: Partial<ContentTypeBuilderLabels>
  className?: string
}) {
  const labels = { ...CONTENT_TYPE_BUILDER_LABELS, ...custom }
  const typeLabels = { ...CMS_FIELD_TYPE_LABELS, ...customTypeLabels }
  const [own, setOwn] = React.useState(defaultTypes)
  const types = typesProp ?? own
  const setTypes = (next: CmsContentType[]) => {
    if (typesProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [ownSelected, setOwnSelected] = React.useState(
    defaultSelected ?? defaultTypes[0]?.id ?? ""
  )
  const selectedId = selectedProp ?? ownSelected
  const select = (id: string) => {
    if (selectedProp === undefined) setOwnSelected(id)
    onSelectedChange?.(id)
  }
  const current = types.find((t) => t.id === selectedId) ?? types[0]
  const [creating, setCreating] = React.useState(false)
  const [message, setMessage] = React.useState("")

  const updateType = (next: CmsContentType) =>
    setTypes(types.map((t) => (t.id === next.id ? next : t)))

  const groups: [string, CmsContentType[]][] = [
    [labels.collections, types.filter((t) => t.kind === "collection")],
    [labels.singletons, types.filter((t) => t.kind === "singleton")],
  ]

  return (
    <BuilderContext.Provider
      value={{ labels, typeLabels, types, announce: setMessage }}
    >
      <div className={cn("@container", className)}>
        <div className="grid h-full min-h-[32rem] overflow-hidden rounded-xl border bg-card text-card-foreground @2xl:grid-cols-[15rem_1fr]">
          <nav
            aria-label={labels.title}
            className="flex flex-col gap-4 border-b bg-muted/30 p-3 @2xl:border-r @2xl:border-b-0"
          >
            {groups.map(([title, list]) => (
              <div key={title} className="flex flex-col gap-1">
                <h3 className="px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {title}
                </h3>
                <ul className="flex flex-col gap-0.5">
                  {list.map((type) => (
                    <li key={type.id}>
                      <button
                        type="button"
                        onClick={() => select(type.id)}
                        aria-current={
                          type.id === current?.id ? "page" : undefined
                        }
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-background aria-[current=page]:font-medium aria-[current=page]:shadow-xs"
                      >
                        {type.kind === "collection" ? (
                          <LayersIcon className="size-4 text-muted-foreground" />
                        ) : (
                          <FileTextIcon className="size-4 text-muted-foreground" />
                        )}
                        <span className="flex-1 truncate">{type.label}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {type.fields.length}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="mt-auto"
              onClick={() => setCreating(true)}
            >
              <PlusIcon /> {labels.newType}
            </Button>
          </nav>
          <div className="flex min-w-0 flex-col">
            {current ? (
              <TypeEditor
                key={current.id}
                type={current}
                onChange={updateType}
                onDelete={() => {
                  const next = types.filter((t) => t.id !== current.id)
                  setTypes(next)
                  select(next[0]?.id ?? "")
                }}
                onSave={onSave ? () => onSave(types) : undefined}
              />
            ) : (
              <p className="p-6 text-sm text-muted-foreground">
                {labels.noFields}
              </p>
            )}
          </div>
          <p role="status" aria-live="polite" className="sr-only">
            {message}
          </p>
        </div>
      </div>
      <NewTypeDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(type) => {
          setTypes([...types, type])
          select(type.id)
          setCreating(false)
        }}
      />
    </BuilderContext.Provider>
  )
}

function NewTypeDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (type: CmsContentType) => void
}) {
  const { labels } = useCtx()
  const [label, setLabel] = React.useState("")
  const [kind, setKind] = React.useState<"collection" | "singleton">(
    "collection"
  )
  const id = React.useId()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!label.trim()) return
            onCreate({
              id: cmsId("type"),
              name: apiKey(label),
              label: label.trim(),
              kind,
              draftAndPublish: true,
              fields: [
                {
                  id: cmsId("f"),
                  name: "title",
                  label: "Title",
                  type: "text",
                  required: true,
                },
              ],
              titleField: "title",
            })
            setLabel("")
          }}
        >
          <DialogHeader>
            <DialogTitle>{labels.newType}</DialogTitle>
            <DialogDescription>{labels.newTypeDescription}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-label`}>{labels.typeLabel}</Label>
            <Input
              id={`${id}-label`}
              value={label}
              required
              autoFocus
              onChange={(e) => setLabel(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {labels.typeApiId}:{" "}
              <code className="font-mono">{apiKey(label || "…")}</code>
            </p>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{labels.kind}</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["collection", "singleton"] as const).map((k) => (
                <label
                  key={k}
                  className="flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm has-checked:border-primary has-checked:bg-primary/5"
                >
                  <input
                    type="radio"
                    name="kind"
                    value={k}
                    checked={kind === k}
                    onChange={() => setKind(k)}
                    className="accent-primary"
                  />
                  {k === "collection" ? labels.collection : labels.singleton}
                </label>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {labels.cancel}
            </Button>
            <Button type="submit">{labels.create}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TypeEditor({
  type,
  onChange,
  onDelete,
  onSave,
}: {
  type: CmsContentType
  onChange: (type: CmsContentType) => void
  onDelete: () => void
  onSave?: () => void
}) {
  const { labels, types } = useCtx()
  const id = React.useId()
  const textFields = type.fields.filter((f) => f.type === "text")
  return (
    <UnderlineTabs
      defaultValue="fields"
      className="flex min-w-0 flex-1 flex-col gap-0"
    >
      <div className="flex flex-wrap items-center gap-3 border-b p-4">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">{type.label}</h2>
          <p className="font-mono text-xs text-muted-foreground">
            {type.name} ·{" "}
            {type.kind === "collection" ? labels.collection : labels.singleton}
          </p>
        </div>
        <UnderlineTabsList className="w-auto">
          <UnderlineTabsTrigger value="fields">
            {labels.fields}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="settings">
            {labels.advanced}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="schema">
            {labels.schema}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        {onSave ? (
          <Button size="sm" onClick={onSave}>
            {labels.saveSchema}
          </Button>
        ) : null}
      </div>
      <UnderlineTabsContent value="fields" className="p-4">
        <FieldList
          scope={type.id}
          fields={type.fields}
          onChange={(fields) => onChange({ ...type, fields })}
          siblings={type.fields}
        />
      </UnderlineTabsContent>
      <UnderlineTabsContent
        value="settings"
        className="flex max-w-xl flex-col gap-4 p-4"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-label`}>{labels.typeLabel}</Label>
          <Input
            id={`${id}-label`}
            value={type.label}
            onChange={(e) => onChange({ ...type, label: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-api`}>{labels.typeApiId}</Label>
          <Input
            id={`${id}-api`}
            value={type.name}
            className="font-mono"
            onChange={(e) =>
              onChange({ ...type, name: apiKey(e.target.value) })
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-desc`}>{labels.description}</Label>
          <Textarea
            id={`${id}-desc`}
            value={type.description ?? ""}
            onChange={(e) => onChange({ ...type, description: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-title`}>{labels.titleField}</Label>
          <NativeSelect
            id={`${id}-title`}
            value={type.titleField ?? ""}
            onChange={(e) => onChange({ ...type, titleField: e.target.value })}
          >
            {textFields.map((f) => (
              <NativeSelectOption key={f.id} value={f.name}>
                {f.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <SwitchRow
          label={labels.draftAndPublish}
          checked={type.draftAndPublish ?? false}
          onChange={(v) => onChange({ ...type, draftAndPublish: v })}
        />
        <SwitchRow
          label={labels.typeLocalized}
          checked={type.localized ?? false}
          onChange={(v) => onChange({ ...type, localized: v })}
        />
        <div>
          <Button
            variant="destructive"
            size="sm"
            disabled={types.length < 2}
            onClick={onDelete}
          >
            <Trash2Icon /> {labels.deleteType}
          </Button>
        </div>
      </UnderlineTabsContent>
      <UnderlineTabsContent value="schema" className="p-4">
        <JsonViewer value={type} defaultOpen={3} label={labels.schema} />
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}

function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  const id = React.useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={id}>{label}</Label>
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function FieldList({
  scope,
  fields,
  onChange,
  siblings,
  depth = 0,
}: {
  scope: string
  fields: CmsField[]
  onChange: (fields: CmsField[]) => void
  siblings: CmsField[]
  depth?: number
}) {
  const { labels, typeLabels, announce } = useCtx()
  const [editing, setEditing] = React.useState<{
    field: CmsField
    isNew: boolean
  } | null>(null)
  const [picking, setPicking] = React.useState(false)
  const reorder = useReorder(
    fields.length,
    (from, to) => {
      onChange(moveItem(fields, from, to))
      announce(fmt(labels.moved, { field: fields[from].label, n: to + 1 }))
    },
    scope
  )
  const update = (field: CmsField) =>
    onChange(fields.map((f) => (f.id === field.id ? field : f)))

  return (
    <div className="flex flex-col gap-2">
      {fields.length === 0 ? (
        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
          {labels.noFields}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {fields.map((field, index) => {
            const Icon = CMS_FIELD_ICONS[field.type]
            return (
              <li
                key={field.id}
                data-reorder-row
                {...reorder.item(index)}
                className="rounded-lg border bg-background data-dragging:opacity-50 data-over:border-primary data-over:ring-2 data-over:ring-primary/30"
              >
                <div className="flex items-center gap-2 p-2">
                  <button
                    type="button"
                    {...reorder.handle(index)}
                    aria-label={fmt(labels.reorder, { field: field.label })}
                    className="cursor-grab rounded p-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                  >
                    <GripVerticalIcon className="size-4" />
                  </button>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditing({ field, isNew: false })}
                    className="flex min-w-0 flex-1 flex-col items-start rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex max-w-full items-center gap-1.5 truncate text-sm font-medium">
                      {field.label}
                      {field.required ? (
                        <span aria-hidden className="text-destructive">
                          *
                        </span>
                      ) : null}
                    </span>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      {field.name}
                    </span>
                  </button>
                  <div className="hidden flex-wrap justify-end gap-1 @lg:flex">
                    <Badge variant="secondary">
                      {typeLabels[field.type]}
                      {field.type === "group" && field.repeatable
                        ? " · []"
                        : ""}
                      {field.multiple ? " · []" : ""}
                    </Badge>
                    {field.localized ? (
                      <Badge variant="outline">
                        <LanguagesIcon /> {labels.localized}
                      </Badge>
                    ) : null}
                    {field.unique ? (
                      <Badge variant="outline">{labels.unique}</Badge>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={fmt(labels.edit, { field: field.label })}
                    onClick={() => setEditing({ field, isNew: false })}
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={fmt(labels.duplicate, { field: field.label })}
                    onClick={() => {
                      const copy = {
                        ...field,
                        id: cmsId("f"),
                        name: `${field.name}Copy`,
                        label: `${field.label} (copy)`,
                      }
                      const next = fields.slice()
                      next.splice(index + 1, 0, copy)
                      onChange(next)
                    }}
                  >
                    <CopyIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={fmt(labels.remove, { field: field.label })}
                    onClick={() =>
                      onChange(fields.filter((f) => f.id !== field.id))
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                {field.type === "group" ? (
                  <div className="border-t bg-muted/30 p-2 pl-6">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                      {labels.nestedFields}
                    </p>
                    <FieldList
                      scope={`${scope}.${field.id}`}
                      fields={field.fields ?? []}
                      siblings={field.fields ?? []}
                      depth={depth + 1}
                      onChange={(nested) =>
                        update({ ...field, fields: nested })
                      }
                    />
                  </div>
                ) : null}
                {field.type === "blocks" ? (
                  <BlockTypes
                    scope={`${scope}.${field.id}`}
                    blocks={field.blocks ?? []}
                    depth={depth}
                    onChange={(blocks) => update({ ...field, blocks })}
                  />
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
      <div>
        <Button
          variant={depth ? "ghost" : "outline"}
          size="sm"
          onClick={() => setPicking(true)}
        >
          <PlusIcon /> {labels.addField}
        </Button>
      </div>
      <FieldTypeDialog
        open={picking}
        onOpenChange={setPicking}
        allowNesting={depth < 2}
        onPick={(type) => {
          setPicking(false)
          const label = typeLabels[type].split(" ")[0]
          setEditing({
            isNew: true,
            field: {
              id: cmsId("f"),
              type,
              label,
              name: apiKey(label),
              ...(type === "select"
                ? { options: ["Option A", "Option B"] }
                : {}),
              ...(type === "group" ? { fields: [], repeatable: true } : {}),
              ...(type === "blocks" ? { blocks: [] } : {}),
              ...(type === "slug"
                ? {
                    slugFrom: siblings.find((f) => f.type === "text")?.name,
                    unique: true,
                    required: true,
                  }
                : {}),
            },
          })
        }}
      />
      {editing ? (
        <FieldSheet
          key={editing.field.id}
          field={editing.field}
          isNew={editing.isNew}
          siblings={siblings}
          onClose={() => setEditing(null)}
          onSave={(field) => {
            if (editing.isNew) onChange([...fields, field])
            else update(field)
            setEditing(null)
          }}
        />
      ) : null}
    </div>
  )
}

function BlockTypes({
  scope,
  blocks,
  depth,
  onChange,
}: {
  scope: string
  blocks: CmsBlockType[]
  depth: number
  onChange: (blocks: CmsBlockType[]) => void
}) {
  const { labels } = useCtx()
  const [name, setName] = React.useState("")
  const id = React.useId()
  return (
    <div className="flex flex-col gap-2 border-t bg-muted/30 p-2 pl-6">
      <p className="text-xs font-medium text-muted-foreground">
        {labels.blockTypes}
      </p>
      {blocks.map((block) => (
        <details
          key={block.id}
          className="group rounded-md border bg-background"
          open={blocks.length < 3}
        >
          <summary className="flex cursor-pointer list-none items-center gap-2 p-2 text-sm font-medium">
            <ChevronDownIcon className="size-4 -rotate-90 text-muted-foreground transition-transform group-open:rotate-0" />
            <SquareStackIcon className="size-4 text-muted-foreground" />
            <span className="flex-1">{block.label}</span>
            <code className="text-xs text-muted-foreground">{block.name}</code>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={fmt(labels.remove, { field: block.label })}
              onClick={(e) => {
                e.preventDefault()
                onChange(blocks.filter((b) => b.id !== block.id))
              }}
            >
              <Trash2Icon />
            </Button>
          </summary>
          <div className="border-t p-2">
            <FieldList
              scope={`${scope}.${block.id}`}
              fields={block.fields}
              siblings={block.fields}
              depth={depth + 1}
              onChange={(fields) =>
                onChange(
                  blocks.map((b) => (b.id === block.id ? { ...b, fields } : b))
                )
              }
            />
          </div>
        </details>
      ))}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          onChange([
            ...blocks,
            {
              id: cmsId("b"),
              name: apiKey(name),
              label: name.trim(),
              fields: [],
            },
          ])
          setName("")
        }}
      >
        <Label htmlFor={id} className="sr-only">
          {labels.blockName}
        </Label>
        <Input
          id={id}
          value={name}
          placeholder={labels.blockName}
          onChange={(e) => setName(e.target.value)}
          className="h-8 max-w-56"
        />
        <Button type="submit" variant="ghost" size="sm">
          <PlusIcon /> {labels.addBlockType}
        </Button>
      </form>
    </div>
  )
}

function FieldTypeDialog({
  open,
  onOpenChange,
  onPick,
  allowNesting,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (type: CmsFieldType) => void
  allowNesting: boolean
}) {
  const { labels, typeLabels } = useCtx()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{labels.addFieldTitle}</DialogTitle>
          <DialogDescription>{labels.addFieldDescription}</DialogDescription>
        </DialogHeader>
        <ul className="grid gap-2 sm:grid-cols-2">
          {FIELD_TYPES.filter(
            (t) => allowNesting || (t !== "group" && t !== "blocks")
          ).map((type) => {
            const Icon = CMS_FIELD_ICONS[type]
            return (
              <li key={type}>
                <button
                  type="button"
                  onClick={() => onPick(type)}
                  className="flex w-full items-start gap-3 rounded-lg border p-3 text-left outline-none hover:border-primary hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">
                      {typeLabels[type]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {labels.fieldTypeHints[type]}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

function FieldSheet({
  field: initial,
  isNew,
  siblings,
  onClose,
  onSave,
}: {
  field: CmsField
  isNew: boolean
  siblings: CmsField[]
  onClose: () => void
  onSave: (field: CmsField) => void
}) {
  const { labels, typeLabels, types } = useCtx()
  const [field, setField] = React.useState(initial)
  const [nameTouched, setNameTouched] = React.useState(!isNew)
  const id = React.useId()
  const set = (patch: Partial<CmsField>) =>
    setField((f) => ({ ...f, ...patch }))
  const Icon = CMS_FIELD_ICONS[field.type]
  const hasLength = field.type === "text" || field.type === "slug"
  const hasCount =
    (field.type === "group" && field.repeatable) ||
    field.type === "blocks" ||
    field.multiple
  const numberInput = (key: "min" | "max", label: string) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${id}-${key}`}>{label}</Label>
      <Input
        id={`${id}-${key}`}
        type="number"
        value={field[key] ?? ""}
        onChange={(e) =>
          set({
            [key]: e.target.value === "" ? undefined : Number(e.target.value),
          })
        }
      />
    </div>
  )
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="flex items-center gap-2">
            <Icon className="size-4" /> {labels.fieldSettings}
          </SheetTitle>
          <SheetDescription>{typeLabels[field.type]}</SheetDescription>
        </SheetHeader>
        <form
          id={`${id}-form`}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto"
          onSubmit={(e) => {
            e.preventDefault()
            onSave(field)
          }}
        >
          <UnderlineTabs defaultValue="basic" className="gap-4 p-4">
            <UnderlineTabsList>
              <UnderlineTabsTrigger value="basic">
                {labels.basic}
              </UnderlineTabsTrigger>
              <UnderlineTabsTrigger value="validation">
                {labels.validation}
              </UnderlineTabsTrigger>
              <UnderlineTabsTrigger value="advanced">
                {labels.advanced}
              </UnderlineTabsTrigger>
            </UnderlineTabsList>
            <UnderlineTabsContent value="basic" className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-label`}>{labels.label}</Label>
                <Input
                  id={`${id}-label`}
                  value={field.label}
                  required
                  autoFocus
                  onChange={(e) =>
                    set({
                      label: e.target.value,
                      ...(nameTouched ? {} : { name: apiKey(e.target.value) }),
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-name`}>{labels.apiName}</Label>
                <Input
                  id={`${id}-name`}
                  value={field.name}
                  required
                  pattern="[a-zA-Z][a-zA-Z0-9_]*"
                  className="font-mono"
                  onChange={(e) => {
                    setNameTouched(true)
                    set({ name: e.target.value })
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-help`}>{labels.help}</Label>
                <Input
                  id={`${id}-help`}
                  value={field.help ?? ""}
                  onChange={(e) => set({ help: e.target.value })}
                />
              </div>
              {field.type === "text" ? (
                <SwitchRow
                  label={labels.multiline}
                  checked={field.multiline ?? false}
                  onChange={(v) => set({ multiline: v })}
                />
              ) : null}
              {field.type === "number" ? (
                <SwitchRow
                  label={labels.integer}
                  checked={field.integer ?? false}
                  onChange={(v) => set({ integer: v })}
                />
              ) : null}
              {field.type === "date" ? (
                <SwitchRow
                  label={labels.withTime}
                  checked={field.withTime ?? false}
                  onChange={(v) => set({ withTime: v })}
                />
              ) : null}
              {field.type === "select" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-options`}>{labels.options}</Label>
                  <Textarea
                    id={`${id}-options`}
                    rows={4}
                    value={(field.options ?? []).join("\n")}
                    onChange={(e) =>
                      set({ options: e.target.value.split("\n") })
                    }
                    onBlur={() =>
                      set({
                        options: (field.options ?? [])
                          .map((o) => o.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {labels.optionsHint}
                  </p>
                </div>
              ) : null}
              {field.type === "relation" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-rel`}>{labels.relationTo}</Label>
                  <NativeSelect
                    id={`${id}-rel`}
                    value={field.relationTo ?? ""}
                    onChange={(e) => set({ relationTo: e.target.value })}
                  >
                    <NativeSelectOption value="">—</NativeSelectOption>
                    {types.map((t) => (
                      <NativeSelectOption key={t.id} value={t.id}>
                        {t.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
              ) : null}
              {field.type === "slug" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-slug`}>{labels.slugFrom}</Label>
                  <NativeSelect
                    id={`${id}-slug`}
                    value={field.slugFrom ?? ""}
                    onChange={(e) => set({ slugFrom: e.target.value })}
                  >
                    <NativeSelectOption value="">—</NativeSelectOption>
                    {siblings
                      .filter((f) => f.type === "text")
                      .map((f) => (
                        <NativeSelectOption key={f.id} value={f.name}>
                          {f.label}
                        </NativeSelectOption>
                      ))}
                  </NativeSelect>
                </div>
              ) : null}
              {field.type === "select" ||
              field.type === "relation" ||
              field.type === "media" ? (
                <SwitchRow
                  label={labels.multiple}
                  checked={field.multiple ?? false}
                  onChange={(v) => set({ multiple: v })}
                />
              ) : null}
              {field.type === "group" ? (
                <SwitchRow
                  label={labels.repeatable}
                  checked={field.repeatable ?? false}
                  onChange={(v) => set({ repeatable: v })}
                />
              ) : null}
            </UnderlineTabsContent>
            <UnderlineTabsContent
              value="validation"
              className="flex flex-col gap-4"
            >
              <SwitchRow
                label={labels.required}
                checked={field.required ?? false}
                onChange={(v) => set({ required: v })}
              />
              {field.type === "text" ||
              field.type === "slug" ||
              field.type === "number" ? (
                <SwitchRow
                  label={labels.unique}
                  checked={field.unique ?? false}
                  onChange={(v) => set({ unique: v })}
                />
              ) : null}
              {hasLength || field.type === "number" || hasCount ? (
                <div className="grid grid-cols-2 gap-3">
                  {numberInput("min", labels.min)}
                  {numberInput("max", labels.max)}
                </div>
              ) : null}
              {field.type === "text" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-pattern`}>{labels.pattern}</Label>
                  <Input
                    id={`${id}-pattern`}
                    value={field.pattern ?? ""}
                    placeholder={labels.patternHint}
                    className="font-mono"
                    onChange={(e) =>
                      set({ pattern: e.target.value || undefined })
                    }
                  />
                </div>
              ) : null}
            </UnderlineTabsContent>
            <UnderlineTabsContent
              value="advanced"
              className="flex flex-col gap-4"
            >
              <SwitchRow
                label={labels.localized}
                hint={labels.localizedHint}
                checked={field.localized ?? false}
                onChange={(v) => set({ localized: v })}
              />
              {field.type === "text" ||
              field.type === "number" ||
              field.type === "color" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-default`}>{labels.defaultValue}</Label>
                  <Input
                    id={`${id}-default`}
                    value={String(field.defaultValue ?? "")}
                    onChange={(e) =>
                      set({ defaultValue: e.target.value || undefined })
                    }
                  />
                </div>
              ) : null}
              <JsonViewer value={field} defaultOpen={1} label={labels.schema} />
            </UnderlineTabsContent>
          </UnderlineTabs>
        </form>
        <SheetFooter className="border-t">
          <Button type="submit" form={`${id}-form`}>
            {isNew ? labels.addField : labels.save}
          </Button>
          <Button variant="outline" onClick={onClose}>
            {labels.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
