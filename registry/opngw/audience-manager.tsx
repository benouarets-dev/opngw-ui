"use client"

import {
  FilterIcon,
  GlobeIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import type { Action } from "@/components/opngw/action-form"
import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { EmptyState } from "@/components/opngw/empty-state"
import {
  fmt,
  formatCount,
  type NewsletterList,
  type NewsletterSegment,
  type SegmentField,
  type SegmentOperator,
  type SegmentRule,
} from "@/components/opngw/newsletter-shared"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** The texts of the audience manager. */
export interface AudienceManagerLabels {
  lists: string
  listsDescription: string
  segments: string
  segmentsDescription: string
  /** `{count}` subscribers. */
  subscribers: string
  public: string
  private: string
  newList: string
  newSegment: string
  name: string
  description: string
  publicHint: string
  create: string
  save: string
  cancel: string
  rename: string
  delete: string
  /** `{name}`. */
  deleteListTitle: string
  deleteListDescription: string
  /** `{name}`. */
  deleteSegmentTitle: string
  deleteSegmentDescription: string
  editSegment: string
  list: string
  allSubscribers: string
  match: string
  matchAll: string
  matchAny: string
  rules: string
  field: string
  operator: string
  value: string
  addRule: string
  removeRule: string
  operators: Record<SegmentOperator, string>
  /** "All of 2 rules" style summary: `{count}`. */
  allRules: string
  anyRules: string
  /** The count is computed when the segment is saved. */
  countHint: string
  noLists: string
  noListsDescription: string
  noSegments: string
  noSegmentsDescription: string
  chooseTag: string
  done: string
  nameRequired: string
}

export const AUDIENCE_MANAGER_LABELS: AudienceManagerLabels = {
  lists: "Lists",
  listsDescription:
    "Audiences people opt into. Public lists appear on the signup forms.",
  segments: "Segments",
  segmentsDescription:
    "Saved filters over fields and tags, to target campaigns.",
  subscribers: "{count} subscribers",
  public: "Public",
  private: "Private",
  newList: "New list",
  newSegment: "New segment",
  name: "Name",
  description: "Description",
  publicHint: "Offer this list on the public signup forms",
  create: "Create",
  save: "Save",
  cancel: "Cancel",
  rename: "Rename",
  delete: "Delete",
  deleteListTitle: "Delete the list {name}?",
  deleteListDescription:
    "Subscribers stay in the other lists they are on; campaigns to this list stop.",
  deleteSegmentTitle: "Delete the segment {name}?",
  deleteSegmentDescription: "Its subscribers are not affected.",
  editSegment: "Edit segment",
  list: "List",
  allSubscribers: "All subscribers",
  match: "Match",
  matchAll: "All rules",
  matchAny: "Any rule",
  rules: "Rules",
  field: "Field",
  operator: "Operator",
  value: "Value",
  addRule: "Add rule",
  removeRule: "Remove rule",
  operators: {
    is: "is",
    is_not: "is not",
    contains: "contains",
    not_contains: "does not contain",
    has_tag: "has tag",
    not_has_tag: "does not have tag",
    before: "before",
    after: "after",
  },
  allRules: "All of {count} rules",
  anyRules: "Any of {count} rules",
  countHint: "The count updates after saving.",
  noLists: "No lists yet",
  noListsDescription: "Create a list for each kind of newsletter you send.",
  noSegments: "No segments yet",
  noSegmentsDescription: "Narrow a list down by country, signup date or tags.",
  chooseTag: "Choose a tag",
  done: "Saved",
  nameRequired: "Enter a name.",
}

const OPERATORS: Record<SegmentField["type"], SegmentOperator[]> = {
  text: ["is", "is_not", "contains", "not_contains"],
  select: ["is", "is_not"],
  date: ["before", "after"],
  tag: ["has_tag", "not_has_tag"],
}

function newRuleId() {
  return `rule-${Math.random().toString(36).slice(2, 8)}`
}

/** Calls a Server Action with fields; throws its error. */
async function callAction(action: Action, fields: Record<string, string>) {
  const data = new FormData()
  for (const [k, v] of Object.entries(fields)) data.set(k, v)
  const result = await action({}, data)
  if (result.error) throw new Error(result.error)
}

/** A segment as the editor saves it (no `id` for a new one; the server counts). */
export type SegmentDraft = Omit<NewsletterSegment, "id" | "count"> & {
  id?: string
}

export interface AudienceManagerProps {
  lists: NewsletterList[]
  segments: NewsletterSegment[]
  /** The fields the rule builder offers (a `tag` field picks from `tags`). */
  fields: SegmentField[]
  /** The tags of tag rules. */
  tags?: string[]
  /** Server-first: receives `name`, `description` and `public` ("on" when checked). */
  createListAction?: Action
  /** Receives `id` and `name`. */
  renameListAction?: Action
  /** Receives `id`, after a confirmation. */
  deleteListAction?: Action
  /** Receives `id` (empty for a new one), `name`, `match`, `listId` and `rules` (JSON). */
  saveSegmentAction?: Action
  /** Receives `id`, after a confirmation. */
  deleteSegmentAction?: Action
  /** Client callbacks; may be async (a thrown error is shown). */
  onCreateList?: (list: {
    name: string
    description: string
    public: boolean
  }) => void | Promise<void>
  onRenameList?: (id: string, name: string) => void | Promise<void>
  onDeleteList?: (id: string) => void | Promise<void>
  onSaveSegment?: (segment: SegmentDraft) => void | Promise<void>
  onDeleteSegment?: (id: string) => void | Promise<void>
  /** BCP 47 locale of the counts. */
  locale?: string
  /** Texts; see `AUDIENCE_MANAGER_LABELS`. */
  labels?: Partial<AudienceManagerLabels>
  className?: string
}

/**
 * Lists and segments of a newsletter with their subscriber counts. Lists can be created (name,
 * description, public on the signup forms), renamed inline and deleted behind a confirmation;
 * segments are built with a rule builder (field, operator, value; tags; all or any rules; an
 * optional list to narrow) and saved or deleted. Every change goes to a Server Action
 * (`createListAction`, `renameListAction`, `deleteListAction`, `saveSegmentAction` with the rules
 * as JSON, `deleteSegmentAction`) or to the matching `on*` callback. Side by side on wide screens,
 * stacked on narrow ones.
 */
export function AudienceManager({
  lists,
  segments,
  fields,
  tags = [],
  createListAction,
  renameListAction,
  deleteListAction,
  saveSegmentAction,
  deleteSegmentAction,
  onCreateList,
  onRenameList,
  onDeleteList,
  onSaveSegment,
  onDeleteSegment,
  locale = "en-US",
  labels: custom,
  className,
}: AudienceManagerProps) {
  const labels = {
    ...AUDIENCE_MANAGER_LABELS,
    ...custom,
    operators: { ...AUDIENCE_MANAGER_LABELS.operators, ...custom?.operators },
  }
  const baseId = React.useId()
  const [creating, setCreating] = React.useState(false)
  const [renaming, setRenaming] = React.useState<string | null>(null)
  const [editing, setEditing] = React.useState<SegmentDraft | null>(null)
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  const createList =
    onCreateList ??
    (createListAction &&
      ((l: { name: string; description: string; public: boolean }) =>
        callAction(createListAction, {
          name: l.name,
          description: l.description,
          ...(l.public ? { public: "on" } : {}),
        })))
  const renameList =
    onRenameList ??
    (renameListAction &&
      ((id: string, name: string) =>
        callAction(renameListAction, { id, name })))
  const deleteList =
    onDeleteList ??
    (deleteListAction && ((id: string) => callAction(deleteListAction, { id })))
  const saveSegment =
    onSaveSegment ??
    (saveSegmentAction &&
      ((s: SegmentDraft) =>
        callAction(saveSegmentAction, {
          id: s.id ?? "",
          name: s.name,
          match: s.match,
          listId: s.listId ?? "",
          rules: JSON.stringify(s.rules),
        })))
  const deleteSegment =
    onDeleteSegment ??
    (deleteSegmentAction &&
      ((id: string) => callAction(deleteSegmentAction, { id })))

  const run = (fn: () => void | Promise<void>, after: () => void) =>
    startTransition(async () => {
      setError(null)
      try {
        await fn()
        toast.success(labels.done)
        after()
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })

  const listName = (id?: string) =>
    id ? (lists.find((l) => l.id === id)?.name ?? id) : labels.allSubscribers

  return (
    <div
      data-slot="audience-manager"
      className={cn(
        "@container/aud grid min-w-0 gap-6 @4xl/aud:grid-cols-2",
        className
      )}
    >
      {error && (
        <Alert variant="destructive" className="@4xl/aud:col-span-2">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <section
        aria-labelledby={`${baseId}-lists`}
        className="flex min-w-0 flex-col gap-3"
      >
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <h2 id={`${baseId}-lists`} className="font-semibold">
              {labels.lists}
            </h2>
            <p className="text-sm text-muted-foreground">
              {labels.listsDescription}
            </p>
          </div>
          {createList && !creating && (
            <Button size="sm" onClick={() => setCreating(true)}>
              <PlusIcon data-icon="inline-start" />
              {labels.newList}
            </Button>
          )}
        </div>
        {creating && createList && (
          <form
            className="flex flex-col gap-3 rounded-xl border p-3"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const name = String(data.get("name") ?? "").trim()
              if (!name) return setError(labels.nameRequired)
              run(
                () =>
                  createList({
                    name,
                    description: String(data.get("description") ?? ""),
                    public: data.get("public") === "on",
                  }),
                () => setCreating(false)
              )
            }}
          >
            <div className="grid gap-3 @lg/aud:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${baseId}-new-name`}>{labels.name}</Label>
                <Input
                  id={`${baseId}-new-name`}
                  name="name"
                  required
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${baseId}-new-description`}>
                  {labels.description}
                </Label>
                <Input id={`${baseId}-new-description`} name="description" />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox name="public" defaultChecked value="on" />
              {labels.publicHint}
            </label>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreating(false)}
              >
                {labels.cancel}
              </Button>
              <Button type="submit" size="sm" disabled={pending}>
                {pending && <Spinner data-icon="inline-start" />}
                {labels.create}
              </Button>
            </div>
          </form>
        )}
        {lists.length === 0 ? (
          <EmptyState
            size="sm"
            icon={UsersIcon}
            title={labels.noLists}
            description={labels.noListsDescription}
          />
        ) : (
          <ul className="divide-y rounded-xl border">
            {lists.map((l) => (
              <li key={l.id} className="flex items-start gap-3 px-3 py-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                >
                  <UsersIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  {renaming === l.id && renameList ? (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const name = String(
                          new FormData(e.currentTarget).get("name") ?? ""
                        ).trim()
                        if (!name) return setError(labels.nameRequired)
                        run(
                          () => renameList(l.id, name),
                          () => setRenaming(null)
                        )
                      }}
                    >
                      <Input
                        name="name"
                        defaultValue={l.name}
                        aria-label={labels.name}
                        autoFocus
                        className="h-8"
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setRenaming(null)
                        }}
                      />
                      <Button type="submit" size="sm" disabled={pending}>
                        {labels.save}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={labels.cancel}
                        onClick={() => setRenaming(null)}
                      >
                        <XIcon />
                      </Button>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{l.name}</span>
                      <Badge variant="outline" className="font-normal">
                        {l.public ? (
                          <GlobeIcon aria-hidden />
                        ) : (
                          <LockIcon aria-hidden />
                        )}
                        {l.public ? labels.public : labels.private}
                      </Badge>
                    </div>
                  )}
                  {l.description && (
                    <p className="text-sm text-muted-foreground">
                      {l.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {fmt(labels.subscribers, {
                      count: formatCount(l.count, locale),
                    })}
                  </p>
                </div>
                {renaming !== l.id && (
                  <div className="flex shrink-0 gap-1">
                    {renameList && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${labels.rename}: ${l.name}`}
                        title={labels.rename}
                        onClick={() => setRenaming(l.id)}
                      >
                        <PencilIcon />
                      </Button>
                    )}
                    {deleteList && (
                      <ConfirmDialog
                        tone="danger"
                        title={fmt(labels.deleteListTitle, { name: l.name })}
                        description={labels.deleteListDescription}
                        confirmLabel={labels.delete}
                        confirmText={l.name}
                        onConfirm={async () => {
                          await deleteList(l.id)
                          toast.success(labels.done)
                        }}
                        trigger={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`${labels.delete}: ${l.name}`}
                            title={labels.delete}
                          >
                            <Trash2Icon />
                          </Button>
                        }
                      />
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby={`${baseId}-segments`}
        className="flex min-w-0 flex-col gap-3"
      >
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <h2 id={`${baseId}-segments`} className="font-semibold">
              {labels.segments}
            </h2>
            <p className="text-sm text-muted-foreground">
              {labels.segmentsDescription}
            </p>
          </div>
          {saveSegment && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setEditing({
                  name: "",
                  match: "all",
                  rules: [
                    {
                      id: newRuleId(),
                      field: fields[0]?.key ?? "email",
                      operator: OPERATORS[fields[0]?.type ?? "text"][0],
                      value: "",
                    },
                  ],
                })
              }
            >
              <PlusIcon data-icon="inline-start" />
              {labels.newSegment}
            </Button>
          )}
        </div>
        {segments.length === 0 ? (
          <EmptyState
            size="sm"
            icon={FilterIcon}
            title={labels.noSegments}
            description={labels.noSegmentsDescription}
          />
        ) : (
          <ul className="divide-y rounded-xl border">
            {segments.map((s) => (
              <li key={s.id} className="flex items-start gap-3 px-3 py-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                >
                  <FilterIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{s.name}</div>
                  <p className="text-sm text-muted-foreground">
                    {listName(s.listId)} ·{" "}
                    {fmt(
                      s.match === "all" ? labels.allRules : labels.anyRules,
                      {
                        count: s.rules.length,
                      }
                    )}
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {s.rules.map((r) => (
                      <li key={r.id}>
                        <Badge variant="secondary" className="font-normal">
                          {fields.find((f) => f.key === r.field)?.label ??
                            r.field}{" "}
                          {labels.operators[r.operator]}{" "}
                          <span className="font-medium">
                            {fields
                              .find((f) => f.key === r.field)
                              ?.options?.find((o) => o.value === r.value)
                              ?.label ?? r.value}
                          </span>
                        </Badge>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                    {fmt(labels.subscribers, {
                      count: formatCount(s.count, locale),
                    })}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {saveSegment && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${labels.editSegment}: ${s.name}`}
                      title={labels.editSegment}
                      onClick={() =>
                        setEditing({
                          id: s.id,
                          name: s.name,
                          match: s.match,
                          listId: s.listId,
                          rules: s.rules,
                        })
                      }
                    >
                      <PencilIcon />
                    </Button>
                  )}
                  {deleteSegment && (
                    <ConfirmDialog
                      tone="danger"
                      title={fmt(labels.deleteSegmentTitle, { name: s.name })}
                      description={labels.deleteSegmentDescription}
                      confirmLabel={labels.delete}
                      onConfirm={async () => {
                        await deleteSegment(s.id)
                        toast.success(labels.done)
                      }}
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`${labels.delete}: ${s.name}`}
                          title={labels.delete}
                        >
                          <Trash2Icon />
                        </Button>
                      }
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {saveSegment && (
        <Dialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open && !pending) setEditing(null)
          }}
        >
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editing?.id ? labels.editSegment : labels.newSegment}
              </DialogTitle>
              <DialogDescription>{labels.countHint}</DialogDescription>
            </DialogHeader>
            {editing && (
              <SegmentEditor
                value={editing}
                onChange={setEditing}
                lists={lists}
                fields={fields}
                tags={tags}
                labels={labels}
              />
            )}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => setEditing(null)}
              >
                {labels.cancel}
              </Button>
              <Button
                disabled={
                  pending || !editing?.name.trim() || !editing.rules.length
                }
                onClick={() =>
                  editing &&
                  run(
                    () => saveSegment(editing),
                    () => setEditing(null)
                  )
                }
              >
                {pending && <Spinner data-icon="inline-start" />}
                {labels.save}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

/** Name, list, all/any and the rule rows of a segment. */
function SegmentEditor({
  value,
  onChange,
  lists,
  fields,
  tags,
  labels,
}: {
  value: SegmentDraft
  onChange: (value: SegmentDraft) => void
  lists: NewsletterList[]
  fields: SegmentField[]
  tags: string[]
  labels: AudienceManagerLabels
}) {
  const baseId = React.useId()
  const setRule = (id: string, patch: Partial<SegmentRule>) =>
    onChange({
      ...value,
      rules: value.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${baseId}-name`}>{labels.name}</Label>
          <Input
            id={`${baseId}-name`}
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${baseId}-list`}>{labels.list}</Label>
          <NativeSelect
            id={`${baseId}-list`}
            value={value.listId ?? ""}
            onChange={(e) =>
              onChange({ ...value, listId: e.target.value || undefined })
            }
          >
            <NativeSelectOption value="">
              {labels.allSubscribers}
            </NativeSelectOption>
            {lists.map((l) => (
              <NativeSelectOption key={l.id} value={l.id}>
                {l.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">{labels.match}</legend>
        <div className="inline-flex w-fit rounded-lg border bg-muted/40 p-0.5">
          {(["all", "any"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={value.match === m}
              onClick={() => onChange({ ...value, match: m })}
              className="rounded-md px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:font-medium aria-pressed:shadow-sm"
            >
              {m === "all" ? labels.matchAll : labels.matchAny}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">{labels.rules}</legend>
        <ol className="flex flex-col gap-2">
          {value.rules.map((r, i) => {
            const field = fields.find((f) => f.key === r.field) ?? fields[0]
            const type = field?.type ?? "text"
            const operators = OPERATORS[type]
            return (
              <li
                key={r.id}
                className="grid grid-cols-[minmax(0,1fr)_2rem] gap-2 rounded-lg border p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_2rem] sm:border-0 sm:p-0"
              >
                <NativeSelect
                  size="sm"
                  aria-label={`${labels.field} ${i + 1}`}
                  value={r.field}
                  onChange={(e) => {
                    const next = fields.find((f) => f.key === e.target.value)
                    setRule(r.id, {
                      field: e.target.value,
                      operator: OPERATORS[next?.type ?? "text"][0],
                      value: "",
                    })
                  }}
                >
                  {fields.map((f) => (
                    <NativeSelectOption key={f.key} value={f.key}>
                      {f.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`${labels.removeRule} ${i + 1}`}
                  disabled={value.rules.length === 1}
                  onClick={() =>
                    onChange({
                      ...value,
                      rules: value.rules.filter((x) => x.id !== r.id),
                    })
                  }
                  className="col-start-2 row-start-1 sm:col-start-4"
                >
                  <XIcon />
                </Button>
                <NativeSelect
                  size="sm"
                  aria-label={`${labels.operator} ${i + 1}`}
                  value={r.operator}
                  onChange={(e) =>
                    setRule(r.id, {
                      operator: e.target.value as SegmentOperator,
                    })
                  }
                  className="sm:col-start-2 sm:row-start-1"
                >
                  {operators.map((o) => (
                    <NativeSelectOption key={o} value={o}>
                      {labels.operators[o]}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <div className="sm:col-start-3 sm:row-start-1">
                  {type === "select" || type === "tag" ? (
                    <NativeSelect
                      size="sm"
                      aria-label={`${labels.value} ${i + 1}`}
                      value={r.value}
                      onChange={(e) => setRule(r.id, { value: e.target.value })}
                      className="w-full"
                    >
                      <NativeSelectOption value="">
                        {type === "tag" ? labels.chooseTag : "–"}
                      </NativeSelectOption>
                      {(type === "tag"
                        ? tags.map((t) => ({ value: t, label: t }))
                        : (field?.options ?? [])
                      ).map((o) => (
                        <NativeSelectOption key={o.value} value={o.value}>
                          {o.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  ) : (
                    <Input
                      type={type === "date" ? "date" : "text"}
                      aria-label={`${labels.value} ${i + 1}`}
                      value={r.value}
                      onChange={(e) => setRule(r.id, { value: e.target.value })}
                      className="h-7"
                    />
                  )}
                </div>
              </li>
            )
          })}
        </ol>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() =>
            onChange({
              ...value,
              rules: [
                ...value.rules,
                {
                  id: newRuleId(),
                  field: fields[0]?.key ?? "email",
                  operator: OPERATORS[fields[0]?.type ?? "text"][0],
                  value: "",
                },
              ],
            })
          }
        >
          <PlusIcon data-icon="inline-start" />
          {labels.addRule}
        </Button>
      </fieldset>
    </div>
  )
}
