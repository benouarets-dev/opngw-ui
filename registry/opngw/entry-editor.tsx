"use client"

import {
  CalendarClockIcon,
  CheckIcon,
  CloudIcon,
  CloudOffIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  HistoryIcon,
  LanguagesIcon,
  LoaderIcon,
  PanelRightIcon,
  RotateCcwIcon,
  SendIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { AvatarGroup } from "@/components/opngw/avatar-group"
import {
  CMS_FIELD_INPUT_LABELS,
  type CmsFieldContext,
  type CmsFieldInputLabels,
  CmsFieldsForm,
  validateEntry,
} from "@/components/opngw/cms-field-input"
import {
  CMS_STATUS_LABELS,
  CMS_STATUS_TONE,
  type CmsContentType,
  type CmsEntry,
  type CmsField,
  type CmsLocale,
  type CmsPerson,
  type CmsStatus,
  type CmsVersion,
  formatDateTime,
  valueText,
} from "@/components/opngw/cms-shared"
import { DiffViewer } from "@/components/opngw/diff-viewer"
import { StatusBadge } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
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
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/** The texts of the entry editor. */
export interface EntryEditorLabels {
  untitled: string
  /** The button and sheet that hold the document panel below @4xl. */
  details: string
  status: string
  publish: string
  publishChanges: string
  saveDraft: string
  unpublish: string
  schedule: string
  scheduleAt: string
  cancelSchedule: string
  scheduledFor: string
  slug: string
  locale: string
  author: string
  created: string
  updated: string
  published: string
  document: string
  history: string
  saving: string
  saved: string
  savedAt: string
  unsaved: string
  saveFailed: string
  preview: string
  openPreview: string
  closePreview: string
  editing: string
  errors: string
  compare: string
  compareTitle: string
  compareDescription: string
  field: string
  version: string
  current: string
  latest: string
  noDifferences: string
  restore: string
  restored: string
  close: string
  fieldsChanged: string
  statuses: Record<CmsStatus, string>
}

export const ENTRY_EDITOR_LABELS: EntryEditorLabels = {
  untitled: "Untitled",
  status: "Status",
  publish: "Publish",
  publishChanges: "Publish changes",
  saveDraft: "Save draft",
  unpublish: "Unpublish",
  schedule: "Schedule",
  scheduleAt: "Publish at",
  cancelSchedule: "Cancel schedule",
  scheduledFor: "Scheduled for {date}",
  slug: "Slug",
  locale: "Locale",
  author: "Author",
  created: "Created",
  updated: "Last edited",
  published: "Published",
  document: "Document",
  history: "History",
  details: "Details",
  saving: "Saving…",
  saved: "All changes saved",
  savedAt: "Saved {time}",
  unsaved: "Unsaved changes",
  saveFailed: "Could not save",
  preview: "Preview",
  openPreview: "Open preview in a new tab",
  closePreview: "Close preview",
  editing: "{names} editing",
  errors: "{n} fields need attention before publishing.",
  compare: "Compare and restore",
  compareTitle: "Version from {date}",
  compareDescription:
    "{author} · {label}. Field-by-field against the current state.",
  field: "Field",
  version: "Version",
  current: "Current",
  latest: "Latest",
  noDifferences: "No differences to the current state.",
  restore: "Restore this version",
  restored: "Restored the version from {date}",
  close: "Close",
  fieldsChanged: "{n} fields differ",
  statuses: CMS_STATUS_LABELS,
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

type SaveState = "saved" | "saving" | "unsaved" | "error"

const isTextual = (f: CmsField) =>
  f.type === "text" || f.type === "richtext" || f.type === "json"

/** The fields whose values differ between two data objects. */
export function changedFields(
  fields: CmsField[],
  a: Record<string, unknown>,
  b: Record<string, unknown>
): CmsField[] {
  return fields.filter(
    (f) =>
      JSON.stringify(a[f.name] ?? null) !== JSON.stringify(b[f.name] ?? null)
  )
}

/**
 * The editing view of one entry, in the manner of Payload, Sanity or Strapi: a form generated
 * from the schema (every field type, repeaters and dynamic-zone blocks with add, reorder and
 * collapse), a sidebar with status, publish, schedule (date and time), unpublish, slug, locale,
 * author and last edit, and the document history with a field-by-field diff (DiffViewer for text)
 * and restore. An autosave indicator follows `onAutosave`; `renderPreview` adds a split-pane live
 * preview and `previewHref` a preview link; `presence` shows other editors.
 */
export function EntryEditor({
  type,
  entry: initial,
  versions = [],
  locales,
  onLocaleChange,
  context,
  presence = [],
  now,
  onAutosave,
  autosaveDelay = 1200,
  onSaveDraft,
  onPublish,
  onSchedule,
  onUnpublish,
  onRestore,
  renderPreview,
  previewHref,
  defaultPreviewOpen = false,
  fieldLabels,
  labels: custom,
  className,
}: {
  type: CmsContentType
  /** The entry at mount; key the editor by entry id (and locale) to load another. */
  entry: CmsEntry
  /** Saved versions, newest first. */
  versions?: CmsVersion[]
  locales?: CmsLocale[]
  /** Switch to the entry in another locale. */
  onLocaleChange?: (locale: string) => void
  /** Options of relation and media fields, the upload handler. */
  context?: Omit<CmsFieldContext, "labels" | "locale" | "showErrors">
  /** Other people editing the entry right now. */
  presence?: CmsPerson[]
  /** The current time as ISO (defaults to the clock); used for publish dates. */
  now?: () => string
  /** Called after edits settle; resolve when saved, reject on failure. */
  onAutosave?: (entry: CmsEntry) => Promise<unknown>
  autosaveDelay?: number
  onSaveDraft?: (entry: CmsEntry) => void
  onPublish?: (entry: CmsEntry) => void
  onSchedule?: (entry: CmsEntry, at: string | undefined) => void
  onUnpublish?: (entry: CmsEntry) => void
  onRestore?: (version: CmsVersion, entry: CmsEntry) => void
  /** A live preview of the current data, shown in a split pane. */
  renderPreview?: (entry: CmsEntry) => React.ReactNode
  /** A link to the preview of the entry on the site. */
  previewHref?: string
  defaultPreviewOpen?: boolean
  fieldLabels?: Partial<CmsFieldInputLabels>
  labels?: Partial<EntryEditorLabels>
  className?: string
}) {
  const labels = { ...ENTRY_EDITOR_LABELS, ...custom }
  const inputLabels = { ...CMS_FIELD_INPUT_LABELS, ...fieldLabels }
  const clock = now ?? (() => new Date().toISOString())
  const [entry, setEntry] = React.useState(initial)
  const [formKey, setFormKey] = React.useState(0)
  const [saveState, setSaveState] = React.useState<SaveState>("saved")
  const [savedAt, setSavedAt] = React.useState<string | null>(null)
  const [showErrors, setShowErrors] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(defaultPreviewOpen)
  const [compare, setCompare] = React.useState<CmsVersion | null>(null)
  const [message, setMessage] = React.useState("")
  const [scheduleAt, setScheduleAt] = React.useState(
    initial.scheduledAt?.slice(0, 16) ?? ""
  )
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  // The newest entry for the debounced autosave; written in the handlers that change it.
  const latest = React.useRef(initial)
  const id = React.useId()

  // Clears a pending autosave when the editor unmounts.
  const rootRef = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const errors = validateEntry(type.fields, entry.data, inputLabels.validation)
  const errorCount = Object.keys(errors).length
  const titleField = type.titleField ?? "title"
  const slugField = type.fields.find((f) => f.type === "slug")

  const autosave = () => {
    if (!onAutosave) return
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSaveState("saving")
      onAutosave(latest.current).then(
        () => {
          setSaveState("saved")
          setSavedAt(clock())
        },
        () => setSaveState("error")
      )
    }, autosaveDelay)
  }

  const update = (data: Record<string, unknown>) => {
    const e = latest.current
    const next: CmsEntry = {
      ...e,
      data,
      title: String(data[titleField] ?? e.title),
      slug: slugField ? String(data[slugField.name] ?? "") : e.slug,
      status: e.status === "published" ? "changed" : e.status,
      updatedAt: clock(),
    }
    latest.current = next
    setEntry(next)
    setSaveState("unsaved")
    autosave()
  }

  const commit = (patch: Partial<CmsEntry>, message: string) => {
    const next = { ...latest.current, ...patch, updatedAt: clock() }
    latest.current = next
    setEntry(next)
    setMessage(message)
    return next
  }

  const publish = () => {
    if (errorCount) {
      setShowErrors(true)
      setMessage(fmt(labels.errors, { n: errorCount }))
      return
    }
    const next = commit(
      { status: "published", publishedAt: clock(), scheduledAt: undefined },
      labels.published
    )
    setScheduleAt("")
    setSaveState("saved")
    setSavedAt(clock())
    onPublish?.(next)
  }

  const schedule = () => {
    if (!scheduleAt) return
    if (errorCount) {
      setShowErrors(true)
      setMessage(fmt(labels.errors, { n: errorCount }))
      return
    }
    const at = new Date(`${scheduleAt}:00Z`).toISOString()
    const next = commit(
      { status: "scheduled", scheduledAt: at },
      fmt(labels.scheduledFor, { date: formatDateTime(at, entry.locale) })
    )
    onSchedule?.(next, at)
  }

  const restore = (version: CmsVersion) => {
    const next = commit(
      {
        data: structuredClone(version.data),
        title: version.title,
        status:
          entry.status === "draft" || entry.status === "scheduled"
            ? entry.status
            : "changed",
      },
      fmt(labels.restored, { date: formatDateTime(version.at, entry.locale) })
    )
    setFormKey((k) => k + 1)
    setCompare(null)
    setSaveState("unsaved")
    autosave()
    onRestore?.(version, next)
  }

  const isLive = entry.status === "published" || entry.status === "changed"

  const saveIndicator = (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
    >
      {saveState === "saving" ? (
        <>
          <LoaderIcon className="size-3.5 animate-spin" /> {labels.saving}
        </>
      ) : saveState === "unsaved" ? (
        <>
          <CloudIcon className="size-3.5" /> {labels.unsaved}
        </>
      ) : saveState === "error" ? (
        <span className="inline-flex items-center gap-1.5 text-destructive">
          <CloudOffIcon className="size-3.5" /> {labels.saveFailed}
        </span>
      ) : (
        <>
          <CheckIcon className="size-3.5 text-success" />
          {savedAt
            ? fmt(labels.savedAt, {
                time: formatDateTime(savedAt, entry.locale),
              })
            : labels.saved}
        </>
      )}
    </span>
  )

  const form = (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        publish()
      }}
      className="flex min-w-0 flex-col gap-5"
    >
      {showErrors && errorCount ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {fmt(labels.errors, { n: errorCount })}
        </p>
      ) : null}
      <CmsFieldsForm
        key={formKey}
        fields={type.fields}
        value={entry.data}
        onChange={update}
        context={{
          ...context,
          labels: inputLabels,
          locale: entry.locale,
          showErrors,
        }}
      />
    </form>
  )

  // The document and history panel: beside the form from @4xl, in a sheet below.
  const sidebar = (where: "aside" | "sheet") => (
    <>
      <UnderlineTabs defaultValue="document" className="gap-3">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="document">
            {labels.document}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="history">
            <HistoryIcon /> {labels.history}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="document" className="flex flex-col gap-4">
          <section className="flex flex-col gap-3 rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {labels.status}
              </span>
              <StatusBadge tone={CMS_STATUS_TONE[entry.status]}>
                {labels.statuses[entry.status]}
              </StatusBadge>
            </div>
            {entry.status === "scheduled" && entry.scheduledAt ? (
              <p className="flex items-center gap-1.5 text-xs text-info">
                <CalendarClockIcon className="size-3.5" />
                {fmt(labels.scheduledFor, {
                  date: formatDateTime(entry.scheduledAt, entry.locale),
                })}
              </p>
            ) : null}
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={publish}>
                <SendIcon />
                {entry.status === "changed"
                  ? labels.publishChanges
                  : labels.publish}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const next = commit({}, labels.saved)
                  setSaveState("saved")
                  setSavedAt(clock())
                  onSaveDraft?.(next)
                }}
              >
                {labels.saveDraft}
              </Button>
              {isLive ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    onUnpublish?.(
                      commit(
                        { status: "draft", publishedAt: undefined },
                        labels.statuses.draft
                      )
                    )
                  }
                >
                  <EyeOffIcon /> {labels.unpublish}
                </Button>
              ) : null}
            </div>
            <div className="flex flex-col gap-2 border-t pt-3">
              <label
                htmlFor={`${id}-${where}-schedule`}
                className="text-sm font-medium"
              >
                {labels.scheduleAt}
              </label>
              <Input
                id={`${id}-${where}-schedule`}
                type="datetime-local"
                value={scheduleAt}
                min={clock().slice(0, 16)}
                onChange={(e) => setScheduleAt(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  disabled={!scheduleAt}
                  onClick={schedule}
                >
                  <CalendarClockIcon /> {labels.schedule}
                </Button>
                {entry.status === "scheduled" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setScheduleAt("")
                      onSchedule?.(
                        commit(
                          { status: "draft", scheduledAt: undefined },
                          labels.cancelSchedule
                        ),
                        undefined
                      )
                    }}
                  >
                    {labels.cancelSchedule}
                  </Button>
                ) : null}
              </div>
            </div>
          </section>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 rounded-xl border p-3 text-sm">
            {entry.slug !== undefined ? (
              <>
                <dt className="text-muted-foreground">{labels.slug}</dt>
                <dd className="truncate font-mono text-xs leading-5">
                  /{entry.slug}
                </dd>
              </>
            ) : null}
            <dt className="flex items-center text-muted-foreground">
              {labels.locale}
            </dt>
            <dd>
              {locales && locales.length > 1 && onLocaleChange ? (
                <span className="flex items-center gap-1.5">
                  <LanguagesIcon className="size-4 text-muted-foreground" />
                  <NativeSelect
                    size="sm"
                    aria-label={labels.locale}
                    value={entry.locale}
                    onChange={(e) => onLocaleChange(e.target.value)}
                  >
                    {locales.map((l) => (
                      <NativeSelectOption key={l.code} value={l.code}>
                        {l.name}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </span>
              ) : (
                entry.locale
              )}
            </dd>
            <dt className="text-muted-foreground">{labels.author}</dt>
            <dd className="flex items-center gap-2">
              {entry.author.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={entry.author.avatar}
                  alt=""
                  className="size-5 rounded-full"
                />
              ) : null}
              <span className="truncate">{entry.author.name}</span>
            </dd>
            {entry.createdAt ? (
              <>
                <dt className="text-muted-foreground">{labels.created}</dt>
                <dd>{formatDateTime(entry.createdAt, entry.locale)}</dd>
              </>
            ) : null}
            <dt className="text-muted-foreground">{labels.updated}</dt>
            <dd>{formatDateTime(entry.updatedAt, entry.locale)}</dd>
            {entry.publishedAt ? (
              <>
                <dt className="text-muted-foreground">{labels.published}</dt>
                <dd>{formatDateTime(entry.publishedAt, entry.locale)}</dd>
              </>
            ) : null}
          </dl>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="history">
          <ol className="flex flex-col gap-1">
            {versions.map((v, i) => {
              const diff = changedFields(type.fields, v.data, entry.data)
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    onClick={() => setCompare(v)}
                    aria-label={`${labels.compare}: ${formatDateTime(v.at, entry.locale)}`}
                    className="flex w-full items-start gap-2 rounded-lg p-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {v.author.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.author.avatar}
                        alt=""
                        className="mt-0.5 size-6 rounded-full"
                      />
                    ) : null}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-medium">
                        {formatDateTime(v.at, entry.locale)}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {v.author.name}
                        {v.label ? ` · ${v.label}` : ""}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {diff.length
                          ? fmt(labels.fieldsChanged, { n: diff.length })
                          : labels.noDifferences}
                      </span>
                    </span>
                    {i === 0 ? (
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px]">
                        {labels.latest}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ol>
        </UnderlineTabsContent>
      </UnderlineTabs>
    </>
  )

  return (
    <div
      ref={rootRef}
      className={cn("@container flex min-w-0 flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center gap-3 border-b pb-3">
        <div className="flex min-w-48 flex-1 flex-col">
          <span className="text-xs text-muted-foreground">{type.label}</span>
          <h1 className="truncate text-xl font-semibold">
            {entry.title || labels.untitled}
          </h1>
        </div>
        <StatusBadge tone={CMS_STATUS_TONE[entry.status]}>
          {labels.statuses[entry.status]}
        </StatusBadge>
        {saveIndicator}
        {presence.length ? (
          <span className="flex items-center gap-2">
            <AvatarGroup
              people={presence.map((p) => ({
                name: p.name,
                email: p.email ?? "",
              }))}
              size="sm"
            />
            <span className="hidden text-xs text-muted-foreground @2xl:inline">
              {fmt(labels.editing, {
                names: presence.map((p) => p.name.split(" ")[0]).join(", "),
              })}
            </span>
          </span>
        ) : null}
        {renderPreview ? (
          <Button
            type="button"
            variant={previewOpen ? "secondary" : "outline"}
            size="sm"
            aria-pressed={previewOpen}
            onClick={() => setPreviewOpen((o) => !o)}
          >
            {previewOpen ? <EyeOffIcon /> : <EyeIcon />} {labels.preview}
          </Button>
        ) : null}
        {previewHref ? (
          <Button
            variant="outline"
            size="sm"
            render={<a href={previewHref} target="_blank" rel="noreferrer" />}
            nativeButton={false}
          >
            <ExternalLinkIcon />
            <span className="sr-only sm:not-sr-only">{labels.openPreview}</span>
          </Button>
        ) : null}
        <Sheet>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={labels.details}
                title={labels.details}
                className="@4xl:hidden"
              />
            }
          >
            <PanelRightIcon />
          </SheetTrigger>
          <SheetContent className="w-full gap-0 sm:max-w-sm">
            <SheetHeader className="border-b">
              <SheetTitle>{labels.details}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 overflow-y-auto p-4">
              {sidebar("sheet")}
            </div>
          </SheetContent>
        </Sheet>
        <Button type="button" onClick={publish}>
          <SendIcon />
          {entry.status === "changed" ? labels.publishChanges : labels.publish}
        </Button>
      </header>

      <div
        className={cn(
          "grid min-w-0 gap-6",
          previewOpen && renderPreview
            ? "@5xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]"
            : "@4xl:grid-cols-[minmax(0,1fr)_18rem]"
        )}
      >
        {form}
        {previewOpen && renderPreview ? (
          <section
            aria-label={labels.preview}
            className="min-w-0 overflow-hidden rounded-xl border bg-background @5xl:sticky @5xl:top-4 @5xl:max-h-[80vh] @5xl:overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b px-3 py-1.5 text-xs text-muted-foreground">
              {labels.preview}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.closePreview}
                onClick={() => setPreviewOpen(false)}
              >
                <XIcon />
              </Button>
            </div>
            {renderPreview(entry)}
          </section>
        ) : null}
        <aside className="hidden flex-col gap-4 @4xl:flex">
          {sidebar("aside")}
        </aside>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
      <Dialog
        open={!!compare}
        onOpenChange={(open) => !open && setCompare(null)}
      >
        {compare ? (
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                {fmt(labels.compareTitle, {
                  date: formatDateTime(compare.at, entry.locale),
                })}
              </DialogTitle>
              <DialogDescription>
                {fmt(labels.compareDescription, {
                  author: compare.author.name,
                  label:
                    compare.label ?? labels.statuses[compare.status ?? "draft"],
                })}
              </DialogDescription>
            </DialogHeader>
            <VersionDiff
              fields={type.fields}
              before={compare.data}
              after={entry.data}
              labels={labels}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setCompare(null)}>
                {labels.close}
              </Button>
              <Button onClick={() => restore(compare)}>
                <RotateCcwIcon /> {labels.restore}
              </Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  )
}

/** A field-by-field comparison of two versions; text fields as a line diff. */
export function VersionDiff({
  fields,
  before,
  after,
  labels: custom,
}: {
  fields: CmsField[]
  before: Record<string, unknown>
  after: Record<string, unknown>
  labels?: Partial<EntryEditorLabels>
}) {
  const labels = { ...ENTRY_EDITOR_LABELS, ...custom }
  const changed = changedFields(fields, before, after)
  if (!changed.length)
    return (
      <p className="text-sm text-muted-foreground">{labels.noDifferences}</p>
    )
  return (
    <div className="flex flex-col gap-4">
      {changed.map((f) => (
        <section key={f.id} className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{f.label}</h3>
          {isTextual(f) ||
          typeof before[f.name] === "object" ||
          typeof after[f.name] === "object" ? (
            <DiffViewer
              before={valueText(before[f.name])}
              after={valueText(after[f.name])}
              fileName={f.name}
            />
          ) : (
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-2">
                <span className="block text-xs text-muted-foreground">
                  {labels.version}
                </span>
                <span className="break-words line-through decoration-destructive/60">
                  {valueText(before[f.name])}
                </span>
              </div>
              <div className="rounded-md border border-success/30 bg-success/5 p-2">
                <span className="block text-xs text-muted-foreground">
                  {labels.current}
                </span>
                <span className="break-words">{valueText(after[f.name])}</span>
              </div>
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
