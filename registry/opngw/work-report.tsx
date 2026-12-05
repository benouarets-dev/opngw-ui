"use client"

import {
  CheckCircle2Icon,
  ClipboardListIcon,
  ImagePlusIcon,
  PencilIcon,
  PenLineIcon,
  PlusIcon,
  SendIcon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react"
import * as React from "react"

import { NumberInput } from "@/components/opngw/number-input"
import {
  fill,
  formatAddress,
  formatDay,
  hours,
  type Job,
  num,
  type Resource,
  uid,
  wallNow,
} from "@/components/opngw/trades"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export type { Job, Resource } from "@/components/opngw/trades"

/** The customer's signature on site. */
export interface WorkReportSignature {
  /** PNG or SVG data URL of the signature. */
  dataUrl: string
  name: string
  /** Wall clock time. */
  signedAt: string
}

/** A work report (Regiebericht / Arbeitsnachweis) as submitted. */
export interface WorkReportValue {
  jobId: string
  /** `YYYY-MM-DD` */
  date: string
  workers: { resourceId: string; hours: number }[]
  activities: string[]
  materials: { id: string; name: string; quantity: number; unit: string }[]
  photos: { id: string; src: string; alt: string }[]
  notes: string
  signature?: WorkReportSignature
}

/** What the signature slot gets. */
export interface WorkReportSignatureSlot {
  /** The signer's name typed in the report. */
  name: string
  /** Call with the signature image (data URL). */
  onSign: (dataUrl: string) => void
  onCancel: () => void
}

/** The texts of the work report. */
export interface WorkReportLabels {
  label: string
  date: string
  people: string
  person: string
  hoursLabel: string
  addPerson: string
  activities: string
  activityPlaceholder: string
  addActivity: string
  materials: string
  material: string
  quantity: string
  unit: string
  addMaterial: string
  photos: string
  addPhotos: string
  notes: string
  notesPlaceholder: string
  signature: string
  signer: string
  sign: string
  signAgain: string
  signTitle: string
  signDescription: string
  /** `{name}`, `{time}` */
  signedBy: string
  clear: string
  undo: string
  cancel: string
  adopt: string
  drawHere: string
  remove: string
  submit: string
  edit: string
  submitted: string
  totalHours: string
  needWorkers: string
  needSignature: string
  needSigner: string
  summary: string
}

export const WORK_REPORT_LABELS: WorkReportLabels = {
  label: "Work report",
  date: "Date",
  people: "People and hours",
  person: "Person",
  hoursLabel: "Hours",
  addPerson: "Add person",
  activities: "Work done",
  activityPlaceholder: "What was done?",
  addActivity: "Add",
  materials: "Materials",
  material: "Material",
  quantity: "Qty",
  unit: "Unit",
  addMaterial: "Add material",
  photos: "Photos",
  addPhotos: "Add photos",
  notes: "Notes",
  notesPlaceholder: "Remarks, open items, agreements with the customer",
  signature: "Customer signature",
  signer: "Name of the signer",
  sign: "Customer signs",
  signAgain: "Sign again",
  signTitle: "Signature",
  signDescription: "The customer confirms the work and the hours listed.",
  signedBy: "Signed by {name}, {time}",
  clear: "Clear",
  undo: "Undo",
  cancel: "Cancel",
  adopt: "Confirm signature",
  drawHere: "Sign here with finger, pen or mouse",
  remove: "Remove",
  submit: "Submit report",
  edit: "Edit",
  submitted: "Report submitted",
  totalHours: "Total",
  needWorkers: "Add at least one person with hours.",
  needSignature: "The customer has to sign.",
  needSigner: "Enter the signer's name.",
  summary: "Work report",
}

/**
 * A work report (Regiebericht / Arbeitsnachweis) filled in on site: date, people with hours,
 * the work done, materials, photos, notes and the customer's signature. The signature comes from
 * the `signature` slot (e.g. `@opngw/signature-pad`) or a built-in drawing pad. Submit validates,
 * calls `onSubmit` and shows the summary card (`WorkReportSummary`).
 */
export function WorkReport({
  job,
  people,
  defaultValue,
  onSubmit,
  signature: signatureSlot,
  requireSignature = true,
  units = ["pcs", "m", "kg", "l", "set"],
  timeZone = "Europe/Berlin",
  locale = "en-US",
  labels: custom,
  className,
}: {
  job: Job
  /** Who can be listed. */
  people: Resource[]
  defaultValue?: Partial<WorkReportValue>
  onSubmit?: (report: WorkReportValue) => void | Promise<void>
  /** Renders the signature capture inside the dialog. */
  signature?: (slot: WorkReportSignatureSlot) => React.ReactNode
  requireSignature?: boolean
  units?: string[]
  timeZone?: string
  locale?: string
  labels?: Partial<WorkReportLabels>
  className?: string
}) {
  const labels = { ...WORK_REPORT_LABELS, ...custom }
  const [value, setValue] = React.useState<WorkReportValue>(() => ({
    jobId: job.id,
    date: defaultValue?.date ?? "",
    workers:
      defaultValue?.workers ??
      job.assignees.map((id) => ({ resourceId: id, hours: 0 })),
    activities: defaultValue?.activities ?? [],
    materials: defaultValue?.materials ?? [],
    photos: defaultValue?.photos ?? [],
    notes: defaultValue?.notes ?? "",
    signature: defaultValue?.signature,
  }))
  const [signer, setSigner] = React.useState(
    defaultValue?.signature?.name ?? job.customer.contact ?? ""
  )
  const [signing, setSigning] = React.useState(false)
  const [errors, setErrors] = React.useState<string[]>([])
  const [submitted, setSubmitted] = React.useState<WorkReportValue | null>(null)
  const [busy, setBusy] = React.useState(false)
  const id = React.useId()

  const set = (change: Partial<WorkReportValue>) =>
    setValue((v) => ({ ...v, ...change }))
  const total = value.workers.reduce((s, w) => s + w.hours, 0)

  if (submitted)
    return (
      <WorkReportSummary
        report={submitted}
        job={job}
        people={people}
        locale={locale}
        labels={labels}
        className={className}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSubmitted(null)}
          >
            <PencilIcon /> {labels.edit}
          </Button>
        }
      />
    )

  function sign(dataUrl: string) {
    set({
      signature: {
        dataUrl,
        name: signer,
        signedAt: wallNow(timeZone).slice(0, 16),
      },
    })
    setSigning(false)
  }

  return (
    <form
      aria-label={labels.label}
      className={cn("grid gap-5 rounded-xl border bg-card p-4", className)}
      onSubmit={async (e) => {
        e.preventDefault()
        const problems: string[] = []
        if (!value.workers.some((w) => w.hours > 0))
          problems.push(labels.needWorkers)
        if (requireSignature && !value.signature)
          problems.push(labels.needSignature)
        setErrors(problems)
        if (problems.length) return
        const report = {
          ...value,
          date: value.date || wallNow(timeZone).slice(0, 10),
          workers: value.workers.filter((w) => w.hours > 0),
        }
        setBusy(true)
        try {
          await onSubmit?.(report)
          setSubmitted(report)
        } finally {
          setBusy(false)
        }
      }}
    >
      <header className="flex flex-wrap items-start gap-3">
        <ClipboardListIcon
          className="mt-0.5 size-5 text-muted-foreground"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{labels.label}</h2>
          <p className="text-sm text-muted-foreground">
            <span className="font-mono">{job.number}</span> · {job.title}
          </p>
          <p className="text-xs text-muted-foreground">
            {job.customer.name}, {formatAddress(job.site)}
          </p>
        </div>
        <div className="grid gap-1">
          <Label htmlFor={`${id}-date`}>{labels.date}</Label>
          <Input
            id={`${id}-date`}
            type="date"
            value={value.date}
            onChange={(e) => set({ date: e.target.value })}
            className="w-40"
          />
        </div>
      </header>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{labels.people}</legend>
        {value.workers.map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <NativeSelect
              aria-label={labels.person}
              className="flex-1 [&_select]:w-full"
              value={w.resourceId}
              onChange={(e) =>
                set({
                  workers: value.workers.map((x, j) =>
                    j === i ? { ...x, resourceId: e.target.value } : x
                  ),
                })
              }
            >
              {people.map((p) => (
                <NativeSelectOption key={p.id} value={p.id}>
                  {p.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <NumberInput
              aria-label={`${labels.hoursLabel}: ${people.find((p) => p.id === w.resourceId)?.name ?? ""}`}
              value={w.hours}
              onValueChange={(h) =>
                set({
                  workers: value.workers.map((x, j) =>
                    j === i ? { ...x, hours: h ?? 0 } : x
                  ),
                })
              }
              min={0}
              max={24}
              step={0.25}
              largeStep={1}
              unit="h"
              locale={locale}
              className="w-36"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={labels.remove}
              onClick={() =>
                set({ workers: value.workers.filter((_, j) => j !== i) })
              }
            >
              <Trash2Icon />
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              set({
                workers: [
                  ...value.workers,
                  {
                    resourceId:
                      people.find(
                        (p) => !value.workers.some((w) => w.resourceId === p.id)
                      )?.id ?? people[0]!.id,
                    hours: 0,
                  },
                ],
              })
            }
          >
            <PlusIcon /> {labels.addPerson}
          </Button>
          <span className="text-sm tabular-nums">
            {labels.totalHours} <b>{hours(total * 60)}</b>
          </span>
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">
          {labels.activities}
        </legend>
        <ul className="grid gap-1">
          {value.activities.map((a, i) => (
            <li
              key={i}
              className="flex items-start gap-2 rounded-md bg-muted/50 px-2 py-1.5 text-sm"
            >
              <CheckCircle2Icon
                className="mt-0.5 size-4 shrink-0 text-success"
                aria-hidden
              />
              <span className="flex-1">{a}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`${labels.remove}: ${a}`}
                onClick={() =>
                  set({
                    activities: value.activities.filter((_, j) => j !== i),
                  })
                }
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Input
            aria-label={labels.activityPlaceholder}
            placeholder={labels.activityPlaceholder}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return
              e.preventDefault()
              const text = e.currentTarget.value.trim()
              if (text) set({ activities: [...value.activities, text] })
              e.currentTarget.value = ""
            }}
            id={`${id}-act`}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const input = document.getElementById(
                `${id}-act`
              ) as HTMLInputElement | null
              const text = input?.value.trim()
              if (input && text) {
                set({ activities: [...value.activities, text] })
                input.value = ""
              }
            }}
          >
            <PlusIcon /> {labels.addActivity}
          </Button>
        </div>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{labels.materials}</legend>
        {value.materials.map((m) => (
          <div key={m.id} className="flex items-center gap-2">
            <Input
              aria-label={labels.material}
              value={m.name}
              onChange={(e) =>
                set({
                  materials: value.materials.map((x) =>
                    x.id === m.id ? { ...x, name: e.target.value } : x
                  ),
                })
              }
              className="flex-1"
            />
            <NumberInput
              aria-label={`${labels.quantity}: ${m.name}`}
              value={m.quantity}
              onValueChange={(q) =>
                set({
                  materials: value.materials.map((x) =>
                    x.id === m.id ? { ...x, quantity: q ?? 0 } : x
                  ),
                })
              }
              min={0}
              step={1}
              locale={locale}
              className="w-28"
              stepper={false}
            />
            <NativeSelect
              aria-label={`${labels.unit}: ${m.name}`}
              value={m.unit}
              onChange={(e) =>
                set({
                  materials: value.materials.map((x) =>
                    x.id === m.id ? { ...x, unit: e.target.value } : x
                  ),
                })
              }
            >
              {[...new Set([...units, m.unit])].map((u) => (
                <NativeSelectOption key={u} value={u}>
                  {u}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`${labels.remove}: ${m.name}`}
              onClick={() =>
                set({ materials: value.materials.filter((x) => x.id !== m.id) })
              }
            >
              <Trash2Icon />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          onClick={() =>
            set({
              materials: [
                ...value.materials,
                {
                  id: uid("mat"),
                  name: "",
                  quantity: 1,
                  unit: units[0] ?? "pcs",
                },
              ],
            })
          }
        >
          <PlusIcon /> {labels.addMaterial}
        </Button>
      </fieldset>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{labels.photos}</legend>
        <ul className="flex flex-wrap gap-2">
          {value.photos.map((p) => (
            <li key={p.id} className="group/photo relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={p.alt}
                className="size-20 rounded-lg border object-cover"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute top-1 right-1"
                aria-label={`${labels.remove}: ${p.alt}`}
                onClick={() =>
                  set({ photos: value.photos.filter((x) => x.id !== p.id) })
                }
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
          <li>
            <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-center text-[11px] text-muted-foreground focus-within:ring-3 focus-within:ring-ring/50 hover:bg-muted">
              <ImagePlusIcon className="size-5" aria-hidden />
              {labels.addPhotos}
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])]
                  set({
                    photos: [
                      ...value.photos,
                      ...files.map((f) => ({
                        id: uid("photo"),
                        src: URL.createObjectURL(f),
                        alt: f.name,
                      })),
                    ],
                  })
                  e.target.value = ""
                }}
              />
            </label>
          </li>
        </ul>
      </fieldset>

      <div className="grid gap-1.5">
        <Label htmlFor={`${id}-notes`}>{labels.notes}</Label>
        <Textarea
          id={`${id}-notes`}
          value={value.notes}
          placeholder={labels.notesPlaceholder}
          onChange={(e) => set({ notes: e.target.value })}
          rows={3}
        />
      </div>

      <fieldset className="grid gap-2 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{labels.signature}</legend>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-signer`}>{labels.signer}</Label>
          <Input
            id={`${id}-signer`}
            value={signer}
            onChange={(e) => setSigner(e.target.value)}
            autoComplete="name"
          />
        </div>
        {value.signature ? (
          <div className="flex flex-wrap items-end gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.signature.dataUrl}
              alt={fill(labels.signedBy, {
                name: value.signature.name,
                time: "",
              })}
              className="h-20 max-w-64 rounded-md border bg-white object-contain p-1"
            />
            <div className="text-xs text-muted-foreground">
              {fill(labels.signedBy, {
                name: value.signature.name,
                time: `${formatDay(value.signature.signedAt, locale)} ${value.signature.signedAt.slice(11, 16)}`,
              })}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSigning(true)}
            >
              <PenLineIcon /> {labels.signAgain}
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-fit"
            onClick={() => {
              if (!signer.trim()) {
                setErrors([labels.needSigner])
                document.getElementById(`${id}-signer`)?.focus()
                return
              }
              setErrors([])
              setSigning(true)
            }}
          >
            <PenLineIcon /> {labels.sign}
          </Button>
        )}
      </fieldset>

      {errors.length > 0 && (
        <ul
          role="alert"
          className="grid gap-1 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
        >
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={busy}>
          <SendIcon /> {labels.submit}
        </Button>
      </div>

      <Dialog open={signing} onOpenChange={setSigning}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{labels.signTitle}</DialogTitle>
            <DialogDescription>{labels.signDescription}</DialogDescription>
          </DialogHeader>
          {signing &&
            (signatureSlot ? (
              signatureSlot({
                name: signer,
                onSign: sign,
                onCancel: () => setSigning(false),
              })
            ) : (
              <SimpleSignature
                labels={labels}
                onSign={sign}
                onCancel={() => setSigning(false)}
              />
            ))}
        </DialogContent>
      </Dialog>
    </form>
  )
}

/** The built-in signature capture: strokes as an SVG path, adopted as an SVG data URL. */
function SimpleSignature({
  labels,
  onSign,
  onCancel,
}: {
  labels: WorkReportLabels
  onSign: (dataUrl: string) => void
  onCancel: () => void
}) {
  const [strokes, setStrokes] = React.useState<string[]>([])
  const [current, setCurrent] = React.useState<string | null>(null)
  const point = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return `${Math.round(((e.clientX - r.left) / r.width) * 600)} ${Math.round(((e.clientY - r.top) / r.height) * 200)}`
  }
  const paths = current ? [...strokes, current] : strokes
  return (
    <div className="grid gap-3">
      <svg
        viewBox="0 0 600 200"
        role="img"
        aria-label={labels.drawHere}
        className="aspect-[3/1] w-full cursor-crosshair touch-none rounded-lg border bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setCurrent(`M${point(e)}`)
        }}
        onPointerMove={(e) => current && setCurrent(`${current} L${point(e)}`)}
        onPointerUp={() => {
          if (current) setStrokes([...strokes, current])
          setCurrent(null)
        }}
      >
        {!paths.length && (
          <text
            x="300"
            y="110"
            textAnchor="middle"
            fontSize="18"
            fill="#a1a1aa"
          >
            {labels.drawHere}
          </text>
        )}
        <line
          x1="40"
          y1="160"
          x2="560"
          y2="160"
          stroke="#e4e4e7"
          strokeWidth="2"
        />
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="#1e293b"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!strokes.length}
          onClick={() => setStrokes(strokes.slice(0, -1))}
        >
          <Undo2Icon /> {labels.undo}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!strokes.length}
          onClick={() => setStrokes([])}
        >
          <Trash2Icon /> {labels.clear}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={onCancel}
        >
          {labels.cancel}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!strokes.length}
          onClick={() => {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200">${strokes.map((d) => `<path d="${d}" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`
            onSign(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`)
          }}
        >
          {labels.adopt}
        </Button>
      </div>
    </div>
  )
}

/**
 * The summary card of a submitted work report: job, date, people and hours, work done,
 * materials, photos, notes and the signature.
 */
export function WorkReportSummary({
  report,
  job,
  people,
  action,
  locale = "en-US",
  labels: custom,
  className,
}: {
  report: WorkReportValue
  job: Job
  people: Resource[]
  /** E.g. an Edit or Download button. */
  action?: React.ReactNode
  locale?: string
  labels?: Partial<WorkReportLabels>
  className?: string
}) {
  const labels = { ...WORK_REPORT_LABELS, ...custom }
  const total = report.workers.reduce((s, w) => s + w.hours, 0)
  return (
    <article
      aria-label={labels.summary}
      className={cn("grid gap-4 rounded-xl border bg-card p-4", className)}
    >
      <header className="flex flex-wrap items-start gap-3">
        <CheckCircle2Icon className="mt-0.5 size-5 text-success" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{labels.submitted}</h2>
          <p className="text-sm text-muted-foreground">
            <span className="font-mono">{job.number}</span> · {job.title} ·{" "}
            {formatDay(report.date, locale, {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        {action}
      </header>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="mb-1 text-xs font-medium text-muted-foreground">
            {labels.people}
          </dt>
          <dd>
            <ul className="grid gap-0.5">
              {report.workers.map((w, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>
                    {people.find((p) => p.id === w.resourceId)?.name ??
                      w.resourceId}
                  </span>
                  <span className="tabular-nums">{num(w.hours, locale)} h</span>
                </li>
              ))}
              <li className="flex justify-between gap-2 border-t pt-0.5 font-medium">
                <span>{labels.totalHours}</span>
                <span className="tabular-nums">{num(total, locale)} h</span>
              </li>
            </ul>
          </dd>
        </div>
        {report.activities.length > 0 && (
          <div>
            <dt className="mb-1 text-xs font-medium text-muted-foreground">
              {labels.activities}
            </dt>
            <dd>
              <ul className="list-inside list-disc">
                {report.activities.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {report.materials.length > 0 && (
          <div>
            <dt className="mb-1 text-xs font-medium text-muted-foreground">
              {labels.materials}
            </dt>
            <dd>
              <ul className="grid gap-0.5">
                {report.materials.map((m) => (
                  <li key={m.id} className="flex justify-between gap-2">
                    <span>{m.name}</span>
                    <span className="tabular-nums">
                      {num(m.quantity, locale)} {m.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {report.notes && (
          <div>
            <dt className="mb-1 text-xs font-medium text-muted-foreground">
              {labels.notes}
            </dt>
            <dd className="whitespace-pre-wrap">{report.notes}</dd>
          </div>
        )}
      </dl>
      {report.photos.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={labels.photos}>
          {report.photos.map((p) => (
            <li key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={p.alt}
                className="size-16 rounded-md border object-cover"
              />
            </li>
          ))}
        </ul>
      )}
      {report.signature && (
        <figure className="flex flex-wrap items-end gap-3 border-t pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={report.signature.dataUrl}
            alt={labels.signature}
            className="h-16 max-w-56 rounded-md border bg-white object-contain p-1"
          />
          <figcaption className="text-xs text-muted-foreground">
            {fill(labels.signedBy, {
              name: report.signature.name,
              time: `${formatDay(report.signature.signedAt, locale)} ${report.signature.signedAt.slice(11, 16)}`,
            })}
          </figcaption>
        </figure>
      )}
    </article>
  )
}
