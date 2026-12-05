"use client"

import {
  AtSignIcon,
  CalendarIcon,
  CheckSquareIcon,
  CircleDotIcon,
  DownloadIcon,
  GripVerticalIcon,
  HashIcon,
  HeadingIcon,
  ListIcon,
  type LucideIcon,
  MailOpenIcon,
  PaperclipIcon,
  ShieldCheckIcon,
  StarIcon,
  TextIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react"
import * as React from "react"

import {
  cmsId,
  formatDateTime,
  moveItem,
  useReorder,
} from "@/components/opngw/cms-shared"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The field types of a form. */
export type FormFieldType =
  | "text"
  | "email"
  | "textarea"
  | "number"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "file"
  | "consent"
  | "heading"

/** A field of a form. */
export interface FormFieldDef {
  id: string
  type: FormFieldType
  name: string
  label: string
  placeholder?: string
  help?: string
  required?: boolean
  options?: string[]
  minLength?: number
  maxLength?: number
  pattern?: string
  /** File: the `accept` attribute and the maximum size in MB. */
  accept?: string
  maxSizeMb?: number
  /** Half width on wide screens. */
  half?: boolean
}

/** The spam protection of a form. */
export interface FormSpamSettings {
  honeypot: boolean
  /** Reject submissions sent faster than this many seconds after load. */
  minSeconds: number
  /** Submissions per IP and hour. */
  rateLimit: number
  captcha: "none" | "turnstile" | "hcaptcha" | "friendly"
  blockedWords: string[]
  notify: string[]
}

/** A received submission. */
export interface FormSubmission {
  id: string
  at: string
  values: Record<string, string | boolean>
  read?: boolean
  starred?: boolean
  spam?: boolean
}

/** A form definition. */
export interface FormDefinition {
  id: string
  name: string
  submitLabel: string
  successMessage: string
  fields: FormFieldDef[]
  spam: FormSpamSettings
}

/** The texts of the form builder. */
export interface FormBuilderLabels {
  build: string
  preview: string
  submissions: string
  spam: string
  palette: string
  add: string
  fieldTypes: Record<FormFieldType, string>
  settings: string
  noSelection: string
  label: string
  name: string
  placeholder: string
  help: string
  required: string
  options: string
  optionsHint: string
  minLength: string
  maxLength: string
  pattern: string
  accept: string
  maxSize: string
  halfWidth: string
  remove: string
  reorder: string
  dropHere: string
  submitLabel: string
  successMessage: string
  formName: string
  honeypot: string
  honeypotHint: string
  minSeconds: string
  rateLimit: string
  captcha: string
  captchas: Record<FormSpamSettings["captcha"], string>
  blockedWords: string
  notify: string
  inbox: string
  showSpam: string
  exportCsv: string
  star: string
  markRead: string
  delete: string
  received: string
  noSubmissions: string
  selectSubmission: string
  sent: string
  required1: string
  unread: string
}

export const FORM_BUILDER_LABELS: FormBuilderLabels = {
  build: "Build",
  preview: "Preview",
  submissions: "Submissions",
  spam: "Spam protection",
  palette: "Fields",
  add: "Add {type}",
  fieldTypes: {
    text: "Text",
    email: "Email",
    textarea: "Long text",
    number: "Number",
    select: "Dropdown",
    radio: "Radio buttons",
    checkbox: "Checkboxes",
    date: "Date",
    file: "File upload",
    consent: "Consent",
    heading: "Heading",
  },
  settings: "Field settings",
  noSelection: "Select a field to edit it, or add one from the palette.",
  label: "Label",
  name: "Field name",
  placeholder: "Placeholder",
  help: "Help text",
  required: "Required",
  options: "Options",
  optionsHint: "One per line.",
  minLength: "Min. length",
  maxLength: "Max. length",
  pattern: "Pattern",
  accept: "Allowed types",
  maxSize: "Max. size (MB)",
  halfWidth: "Half width",
  remove: "Remove {field}",
  reorder: "Reorder {field}: drag, or use the arrow keys",
  dropHere: "Drag fields here, or click them in the palette.",
  submitLabel: "Button text",
  successMessage: "Success message",
  formName: "Form name",
  honeypot: "Honeypot field",
  honeypotHint: "A hidden field only bots fill in.",
  minSeconds: "Minimum time to submit (s)",
  rateLimit: "Submissions per IP and hour",
  captcha: "Challenge",
  captchas: {
    none: "None",
    turnstile: "Cloudflare Turnstile",
    hcaptcha: "hCaptcha",
    friendly: "Friendly Captcha",
  },
  blockedWords: "Blocked words",
  notify: "Notify by email",
  inbox: "Inbox",
  showSpam: "Show spam",
  exportCsv: "Export CSV",
  star: "Star",
  markRead: "Mark as read",
  delete: "Delete",
  received: "Received {date}",
  noSubmissions: "No submissions yet.",
  selectSubmission: "Select a submission to read it.",
  sent: "Thanks! (preview, nothing was sent)",
  required1: "required",
  unread: "Unread",
}

const ICONS: Record<FormFieldType, LucideIcon> = {
  text: TypeIcon,
  email: AtSignIcon,
  textarea: TextIcon,
  number: HashIcon,
  select: ListIcon,
  radio: CircleDotIcon,
  checkbox: CheckSquareIcon,
  date: CalendarIcon,
  file: PaperclipIcon,
  consent: ShieldCheckIcon,
  heading: HeadingIcon,
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const TYPES = Object.keys(ICONS) as FormFieldType[]

function newField(type: FormFieldType, labels: FormBuilderLabels, n: number) {
  const label = labels.fieldTypes[type]
  return {
    id: cmsId("ff"),
    type,
    name: `${type}${n}`,
    label,
    ...(type === "select" || type === "radio" || type === "checkbox"
      ? { options: ["Option 1", "Option 2"] }
      : {}),
    ...(type === "consent" ? { required: true } : {}),
    ...(type === "file"
      ? { accept: "image/*,application/pdf", maxSizeMb: 10 }
      : {}),
  } satisfies FormFieldDef
}

/**
 * A form builder (Webflow / Payload form-builder style): drag or click field types (text, email,
 * long text, number, dropdown, radio, checkboxes, date, file, consent, heading) into the form,
 * reorder them by drag or keyboard, edit labels, required and validation in a settings panel,
 * preview the live form, read the submissions inbox with CSV export, and configure spam
 * protection (honeypot, minimum time, rate limit, challenge, blocked words).
 */
export function FormBuilder({
  form: formProp,
  defaultForm,
  onChange,
  submissions: submissionsProp,
  defaultSubmissions = [],
  onSubmissionsChange,
  locale = "en-US",
  labels: custom,
  className,
}: {
  form?: FormDefinition
  defaultForm: FormDefinition
  onChange?: (form: FormDefinition) => void
  submissions?: FormSubmission[]
  defaultSubmissions?: FormSubmission[]
  onSubmissionsChange?: (submissions: FormSubmission[]) => void
  locale?: string
  labels?: Partial<FormBuilderLabels>
  className?: string
}) {
  const labels = {
    ...FORM_BUILDER_LABELS,
    ...custom,
    fieldTypes: { ...FORM_BUILDER_LABELS.fieldTypes, ...custom?.fieldTypes },
    captchas: { ...FORM_BUILDER_LABELS.captchas, ...custom?.captchas },
  }
  const [own, setOwn] = React.useState(defaultForm)
  const form = formProp ?? own
  const setForm = (next: FormDefinition) => {
    if (formProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [ownSubs, setOwnSubs] = React.useState(defaultSubmissions)
  const submissions = submissionsProp ?? ownSubs
  const setSubmissions = (next: FormSubmission[]) => {
    if (submissionsProp === undefined) setOwnSubs(next)
    onSubmissionsChange?.(next)
  }
  const [selected, setSelected] = React.useState<string | null>(
    form.fields[0]?.id ?? null
  )
  const [paletteDrag, setPaletteDrag] = React.useState<FormFieldType | null>(
    null
  )
  const id = React.useId()
  const fields = form.fields
  const setFields = (next: FormFieldDef[]) => setForm({ ...form, fields: next })
  const reorder = useReorder(
    fields.length,
    (from, to) => setFields(moveItem(fields, from, to)),
    `${id}-fields`
  )
  const field = fields.find((f) => f.id === selected)
  const patch = (p: Partial<FormFieldDef>) =>
    field &&
    setFields(fields.map((f) => (f.id === field.id ? { ...f, ...p } : f)))
  const add = (type: FormFieldType, index = fields.length) => {
    const f = newField(type, labels, fields.length + 1)
    const next = fields.slice()
    next.splice(index, 0, f)
    setFields(next)
    setSelected(f.id)
  }
  const unread = submissions.filter((s) => !s.read && !s.spam).length

  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <UnderlineTabs defaultValue="build" className="gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <UnderlineTabsList className="w-auto">
            <UnderlineTabsTrigger value="build">
              {labels.build}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="preview">
              {labels.preview}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger
              value="submissions"
              count={unread ? unread : undefined}
            >
              {labels.submissions}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="spam">
              {labels.spam}
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
          <span className="flex-1" />
          <Label htmlFor={`${id}-name`} className="sr-only">
            {labels.formName}
          </Label>
          <Input
            id={`${id}-name`}
            value={form.name}
            className="h-8 w-56 font-medium"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <UnderlineTabsContent
          value="build"
          className="grid gap-4 @4xl:grid-cols-[12rem_minmax(0,1fr)_18rem]"
        >
          <section aria-label={labels.palette} className="flex flex-col gap-1">
            <h3 className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {labels.palette}
            </h3>
            <ul className="grid grid-cols-2 gap-1 @4xl:grid-cols-1">
              {TYPES.map((type) => {
                const Icon = ICONS[type]
                return (
                  <li key={type}>
                    <button
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "copy"
                        e.dataTransfer.setData("text/plain", type)
                        setPaletteDrag(type)
                      }}
                      onDragEnd={() => setPaletteDrag(null)}
                      onClick={() => add(type)}
                      aria-label={fmt(labels.add, {
                        type: labels.fieldTypes[type],
                      })}
                      className="flex w-full cursor-grab items-center gap-2 rounded-md border bg-background px-2 py-1.5 text-left text-sm outline-none hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon className="size-4 text-muted-foreground" />
                      {labels.fieldTypes[type]}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
          <section
            aria-label={form.name}
            onDragOver={(e) => {
              if (paletteDrag) e.preventDefault()
            }}
            onDrop={(e) => {
              if (!paletteDrag) return
              e.preventDefault()
              add(paletteDrag)
              setPaletteDrag(null)
            }}
            className={cn(
              "flex min-h-64 flex-col gap-2 rounded-lg border border-dashed p-3",
              paletteDrag && "border-primary bg-primary/5"
            )}
          >
            {fields.length ? (
              <ol className="grid grid-cols-2 gap-2">
                {fields.map((f, index) => {
                  const Icon = ICONS[f.type]
                  return (
                    <li
                      key={f.id}
                      data-reorder-row
                      {...reorder.item(index)}
                      onDragOver={(e) => {
                        if (paletteDrag) {
                          e.preventDefault()
                          e.stopPropagation()
                          return
                        }
                        reorder.item(index).onDragOver(e)
                      }}
                      onDrop={(e) => {
                        if (paletteDrag) {
                          e.preventDefault()
                          e.stopPropagation()
                          add(paletteDrag, index)
                          setPaletteDrag(null)
                          return
                        }
                        reorder.item(index).onDrop(e)
                      }}
                      className={cn(
                        "col-span-2 flex items-center gap-2 rounded-md border bg-background p-2 data-dragging:opacity-50 data-over:border-primary",
                        f.half && "@lg:col-span-1",
                        selected === f.id &&
                          "border-primary ring-2 ring-primary/30"
                      )}
                    >
                      <button
                        type="button"
                        {...reorder.handle(index)}
                        aria-label={fmt(labels.reorder, { field: f.label })}
                        className="cursor-grab rounded p-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <GripVerticalIcon className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelected(f.id)}
                        aria-pressed={selected === f.id}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate font-medium">{f.label}</span>
                        {f.required ? (
                          <span className="text-xs text-destructive">
                            {labels.required1}
                          </span>
                        ) : null}
                        <span className="ml-auto hidden truncate font-mono text-xs text-muted-foreground @lg:inline">
                          {f.type === "heading" ? "" : f.name}
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={fmt(labels.remove, { field: f.label })}
                        onClick={() => {
                          setFields(fields.filter((x) => x.id !== f.id))
                          if (selected === f.id) setSelected(null)
                        }}
                      >
                        <Trash2Icon />
                      </Button>
                    </li>
                  )
                })}
              </ol>
            ) : null}
            <p className="py-4 text-center text-xs text-muted-foreground">
              {labels.dropHere}
            </p>
            <div className="mt-auto grid gap-3 border-t pt-3 @lg:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-submit`}>{labels.submitLabel}</Label>
                <Input
                  id={`${id}-submit`}
                  value={form.submitLabel}
                  onChange={(e) =>
                    setForm({ ...form, submitLabel: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-success`}>{labels.successMessage}</Label>
                <Input
                  id={`${id}-success`}
                  value={form.successMessage}
                  onChange={(e) =>
                    setForm({ ...form, successMessage: e.target.value })
                  }
                />
              </div>
            </div>
          </section>
          <section
            aria-label={labels.settings}
            className="flex flex-col gap-3 rounded-lg border p-3"
          >
            <h3 className="text-sm font-semibold">{labels.settings}</h3>
            {field ? (
              <FieldSettings
                key={field.id}
                field={field}
                labels={labels}
                onPatch={patch}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                {labels.noSelection}
              </p>
            )}
          </section>
        </UnderlineTabsContent>

        <UnderlineTabsContent value="preview">
          <FormPreview form={form} labels={labels} />
        </UnderlineTabsContent>

        <UnderlineTabsContent value="submissions">
          <Inbox
            form={form}
            submissions={submissions}
            onChange={setSubmissions}
            labels={labels}
            locale={locale}
          />
        </UnderlineTabsContent>

        <UnderlineTabsContent
          value="spam"
          className="flex max-w-xl flex-col gap-4"
        >
          <label className="flex items-start justify-between gap-3">
            <span className="flex flex-col">
              <span className="text-sm font-medium">{labels.honeypot}</span>
              <span className="text-xs text-muted-foreground">
                {labels.honeypotHint}
              </span>
            </span>
            <Switch
              checked={form.spam.honeypot}
              onCheckedChange={(v) =>
                setForm({ ...form, spam: { ...form.spam, honeypot: v } })
              }
            />
          </label>
          <div className="grid gap-3 @lg:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-min`}>{labels.minSeconds}</Label>
              <Input
                id={`${id}-min`}
                type="number"
                min={0}
                value={form.spam.minSeconds}
                onChange={(e) =>
                  setForm({
                    ...form,
                    spam: { ...form.spam, minSeconds: Number(e.target.value) },
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-rate`}>{labels.rateLimit}</Label>
              <Input
                id={`${id}-rate`}
                type="number"
                min={1}
                value={form.spam.rateLimit}
                onChange={(e) =>
                  setForm({
                    ...form,
                    spam: { ...form.spam, rateLimit: Number(e.target.value) },
                  })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-captcha`}>{labels.captcha}</Label>
            <NativeSelect
              id={`${id}-captcha`}
              value={form.spam.captcha}
              onChange={(e) =>
                setForm({
                  ...form,
                  spam: {
                    ...form.spam,
                    captcha: e.target.value as FormSpamSettings["captcha"],
                  },
                })
              }
            >
              {(
                Object.keys(labels.captchas) as FormSpamSettings["captcha"][]
              ).map((c) => (
                <NativeSelectOption key={c} value={c}>
                  {labels.captchas[c]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-words`}>{labels.blockedWords}</Label>
            <Textarea
              id={`${id}-words`}
              rows={3}
              value={form.spam.blockedWords.join("\n")}
              onChange={(e) =>
                setForm({
                  ...form,
                  spam: {
                    ...form.spam,
                    blockedWords: e.target.value.split("\n"),
                  },
                })
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-notify`}>{labels.notify}</Label>
            <Input
              id={`${id}-notify`}
              value={form.spam.notify.join(", ")}
              onChange={(e) =>
                setForm({
                  ...form,
                  spam: {
                    ...form.spam,
                    notify: e.target.value.split(",").map((x) => x.trim()),
                  },
                })
              }
            />
          </div>
        </UnderlineTabsContent>
      </UnderlineTabs>
    </div>
  )
}

function FieldSettings({
  field,
  labels,
  onPatch,
}: {
  field: FormFieldDef
  labels: FormBuilderLabels
  onPatch: (patch: Partial<FormFieldDef>) => void
}) {
  const id = React.useId()
  const isText =
    field.type === "text" || field.type === "email" || field.type === "textarea"
  const hasOptions =
    field.type === "select" ||
    field.type === "radio" ||
    field.type === "checkbox"
  const num = (key: "minLength" | "maxLength" | "maxSizeMb", label: string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-${key}`}>{label}</Label>
      <Input
        id={`${id}-${key}`}
        type="number"
        min={0}
        value={field[key] ?? ""}
        onChange={(e) =>
          onPatch({
            [key]: e.target.value === "" ? undefined : Number(e.target.value),
          })
        }
      />
    </div>
  )
  return (
    <div className="flex flex-col gap-3">
      <Badge variant="secondary" className="self-start">
        {labels.fieldTypes[field.type]}
      </Badge>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-label`}>{labels.label}</Label>
        {field.type === "consent" ? (
          <Textarea
            id={`${id}-label`}
            rows={3}
            value={field.label}
            onChange={(e) => onPatch({ label: e.target.value })}
          />
        ) : (
          <Input
            id={`${id}-label`}
            value={field.label}
            onChange={(e) => onPatch({ label: e.target.value })}
          />
        )}
      </div>
      {field.type !== "heading" ? (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-name`}>{labels.name}</Label>
            <Input
              id={`${id}-name`}
              value={field.name}
              className="font-mono"
              onChange={(e) =>
                onPatch({ name: e.target.value.replace(/[^a-zA-Z0-9_]/g, "") })
              }
            />
          </div>
          {isText || field.type === "number" || field.type === "select" ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-ph`}>{labels.placeholder}</Label>
              <Input
                id={`${id}-ph`}
                value={field.placeholder ?? ""}
                onChange={(e) => onPatch({ placeholder: e.target.value })}
              />
            </div>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-help`}>{labels.help}</Label>
            <Input
              id={`${id}-help`}
              value={field.help ?? ""}
              onChange={(e) => onPatch({ help: e.target.value })}
            />
          </div>
          <label className="flex items-center justify-between text-sm">
            {labels.required}
            <Switch
              checked={field.required ?? false}
              onCheckedChange={(v) => onPatch({ required: v })}
            />
          </label>
        </>
      ) : null}
      <label className="flex items-center justify-between text-sm">
        {labels.halfWidth}
        <Switch
          checked={field.half ?? false}
          onCheckedChange={(v) => onPatch({ half: v })}
        />
      </label>
      {hasOptions ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-opts`}>{labels.options}</Label>
          <Textarea
            id={`${id}-opts`}
            rows={4}
            value={(field.options ?? []).join("\n")}
            onChange={(e) => onPatch({ options: e.target.value.split("\n") })}
          />
          <p className="text-xs text-muted-foreground">{labels.optionsHint}</p>
        </div>
      ) : null}
      {isText ? (
        <div className="grid grid-cols-2 gap-2">
          {num("minLength", labels.minLength)}
          {num("maxLength", labels.maxLength)}
        </div>
      ) : null}
      {field.type === "text" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-pattern`}>{labels.pattern}</Label>
          <Input
            id={`${id}-pattern`}
            value={field.pattern ?? ""}
            className="font-mono"
            onChange={(e) => onPatch({ pattern: e.target.value || undefined })}
          />
        </div>
      ) : null}
      {field.type === "file" ? (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-accept`}>{labels.accept}</Label>
            <Input
              id={`${id}-accept`}
              value={field.accept ?? ""}
              className="font-mono"
              onChange={(e) => onPatch({ accept: e.target.value })}
            />
          </div>
          {num("maxSizeMb", labels.maxSize)}
        </>
      ) : null}
    </div>
  )
}

/** The form as visitors see it (submitting only shows the success message). */
export function FormPreview({
  form,
  labels: custom,
  className,
}: {
  form: FormDefinition
  labels?: Partial<FormBuilderLabels>
  className?: string
}) {
  const labels = { ...FORM_BUILDER_LABELS, ...custom }
  const [sent, setSent] = React.useState(false)
  const id = React.useId()
  if (sent)
    return (
      <div
        role="status"
        className="rounded-lg border bg-success/10 p-6 text-center"
      >
        <p className="font-medium">{form.successMessage}</p>
        <p className="mt-1 text-xs text-muted-foreground">{labels.sent}</p>
        <Button variant="link" onClick={() => setSent(false)}>
          ↺
        </Button>
      </div>
    )
  return (
    <form
      className={cn("mx-auto grid max-w-2xl grid-cols-2 gap-4", className)}
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
    >
      {form.spam.honeypot ? (
        <input
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
      ) : null}
      {form.fields.map((f) => {
        const fid = `${id}-${f.id}`
        const span = cn(
          "col-span-2 flex flex-col gap-1.5",
          f.half && "@lg:col-span-1"
        )
        const help = f.help ? (
          <p id={`${fid}-help`} className="text-xs text-muted-foreground">
            {f.help}
          </p>
        ) : null
        const label = (
          <Label htmlFor={fid}>
            {f.label}
            {f.required ? <span className="text-destructive">*</span> : null}
          </Label>
        )
        const common = {
          id: fid,
          name: f.name,
          required: f.required,
          "aria-describedby": f.help ? `${fid}-help` : undefined,
        }
        switch (f.type) {
          case "heading":
            return (
              <h3 key={f.id} className="col-span-2 text-lg font-semibold">
                {f.label}
              </h3>
            )
          case "textarea":
            return (
              <div key={f.id} className={span}>
                {label}
                <Textarea
                  {...common}
                  rows={4}
                  placeholder={f.placeholder}
                  minLength={f.minLength}
                  maxLength={f.maxLength}
                />
                {help}
              </div>
            )
          case "select":
            return (
              <div key={f.id} className={span}>
                {label}
                <NativeSelect {...common} defaultValue="">
                  <NativeSelectOption value="" disabled>
                    {f.placeholder ?? "—"}
                  </NativeSelectOption>
                  {(f.options ?? []).filter(Boolean).map((o) => (
                    <NativeSelectOption key={o} value={o}>
                      {o}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {help}
              </div>
            )
          case "radio":
          case "checkbox":
            return (
              <fieldset key={f.id} className={span}>
                <legend className="mb-1.5 text-sm font-medium">
                  {f.label}
                  {f.required ? (
                    <span className="text-destructive">*</span>
                  ) : null}
                </legend>
                <div className="flex flex-col gap-1.5">
                  {(f.options ?? []).filter(Boolean).map((o) => (
                    <label key={o} className="flex items-center gap-2 text-sm">
                      <input
                        type={f.type}
                        name={f.name}
                        value={o}
                        required={f.type === "radio" && f.required}
                        className="accent-primary"
                      />
                      {o}
                    </label>
                  ))}
                </div>
                {help}
              </fieldset>
            )
          case "consent":
            return (
              <label
                key={f.id}
                className="col-span-2 flex items-start gap-2 text-sm"
              >
                <Checkbox
                  name={f.name}
                  required={f.required}
                  className="mt-0.5"
                />
                <span>{f.label}</span>
              </label>
            )
          case "file":
            return (
              <div key={f.id} className={span}>
                {label}
                <Input {...common} type="file" accept={f.accept} />
                {help}
              </div>
            )
          default:
            return (
              <div key={f.id} className={span}>
                {label}
                <Input
                  {...common}
                  type={f.type === "email" ? "email" : f.type}
                  placeholder={f.placeholder}
                  minLength={f.minLength}
                  maxLength={f.maxLength}
                  pattern={f.pattern}
                />
                {help}
              </div>
            )
        }
      })}
      <div className="col-span-2">
        <Button type="submit">{form.submitLabel}</Button>
      </div>
    </form>
  )
}

function Inbox({
  form,
  submissions,
  onChange,
  labels,
  locale,
}: {
  form: FormDefinition
  submissions: FormSubmission[]
  onChange: (submissions: FormSubmission[]) => void
  labels: FormBuilderLabels
  locale: string
}) {
  const [showSpam, setShowSpam] = React.useState(false)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const list = submissions.filter((s) => !!s.spam === showSpam)
  const open = submissions.find((s) => s.id === openId)
  const dataFields = form.fields.filter((f) => f.type !== "heading")
  const first = dataFields.find((f) => f.type === "text" || f.type === "email")
  const patch = (sid: string, p: Partial<FormSubmission>) =>
    onChange(submissions.map((s) => (s.id === sid ? { ...s, ...p } : s)))
  const exportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`
    const csv = [
      ["received", ...dataFields.map((f) => f.name)].map(esc).join(","),
      ...list.map((s) =>
        [s.at, ...dataFields.map((f) => s.values[f.name])].map(esc).join(",")
      ),
    ].join("\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    a.download = `${form.name || "form"}-submissions.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <div className="grid gap-4 @2xl:grid-cols-[minmax(0,20rem)_1fr]">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={showSpam} onCheckedChange={setShowSpam} />
            {labels.showSpam}
          </label>
          <span className="flex-1" />
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <DownloadIcon /> {labels.exportCsv}
          </Button>
        </div>
        {list.length ? (
          <ul
            aria-label={labels.inbox}
            className="flex flex-col divide-y rounded-lg border"
          >
            {list.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={openId === s.id ? "true" : undefined}
                  onClick={() => {
                    setOpenId(s.id)
                    if (!s.read) patch(s.id, { read: true })
                  }}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=true]:bg-muted"
                >
                  {!s.read ? (
                    <span
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                      title={labels.unread}
                    >
                      <span className="sr-only">{labels.unread}</span>
                    </span>
                  ) : (
                    <span className="w-2 shrink-0" />
                  )}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn("truncate", !s.read && "font-semibold")}
                    >
                      {String(first ? s.values[first.name] : s.id)}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {String(
                        s.values[
                          dataFields.find((f) => f.type === "textarea")?.name ??
                            ""
                        ] ?? ""
                      )}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-xs whitespace-nowrap text-muted-foreground">
                      {formatDateTime(s.at, locale)}
                    </span>
                    {s.starred ? (
                      <StarIcon className="size-3.5 fill-warning text-warning" />
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {labels.noSubmissions}
          </p>
        )}
      </div>
      <section className="rounded-lg border p-4">
        {open ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex-1 text-sm text-muted-foreground">
                {fmt(labels.received, {
                  date: formatDateTime(open.at, locale),
                })}
              </p>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={!!open.starred}
                onClick={() => patch(open.id, { starred: !open.starred })}
              >
                <StarIcon
                  className={cn(open.starred && "fill-warning text-warning")}
                />{" "}
                {labels.star}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => patch(open.id, { read: false })}
              >
                <MailOpenIcon /> {labels.unread}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange(submissions.filter((s) => s.id !== open.id))
                  setOpenId(null)
                }}
              >
                <Trash2Icon /> {labels.delete}
              </Button>
            </div>
            <dl className="grid gap-x-4 gap-y-2 text-sm @lg:grid-cols-[10rem_1fr]">
              {dataFields.map((f) => (
                <React.Fragment key={f.id}>
                  <dt className="text-muted-foreground">
                    {f.label.slice(0, 60)}
                  </dt>
                  <dd className="break-words whitespace-pre-wrap">
                    {typeof open.values[f.name] === "boolean"
                      ? open.values[f.name]
                        ? "✓"
                        : "—"
                      : String(open.values[f.name] ?? "—")}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {labels.selectSubmission}
          </p>
        )}
      </section>
    </div>
  )
}
