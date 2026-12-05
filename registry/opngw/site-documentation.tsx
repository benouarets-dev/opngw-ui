"use client"

import {
  ArrowUpRightIcon,
  CameraIcon,
  CircleIcon,
  ClockIcon,
  ImagePlusIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  TriangleAlertIcon,
  TypeIcon,
  Undo2Icon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import * as React from "react"

import {
  ImageLightbox,
  type LightboxImage,
} from "@/components/opngw/image-lightbox"
import {
  fill,
  formatDay,
  formatTime,
  uid,
  usePropState,
  wallNow,
} from "@/components/opngw/trades"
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
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A colour of an annotation, from the theme tokens. */
export type AnnotationColor =
  "destructive" | "warning" | "success" | "info" | "foreground"

/** A mark on a photo. Coordinates are fractions of the width (x, r) and height (y). */
export type PhotoAnnotation =
  | {
      id: string
      type: "arrow"
      x: number
      y: number
      x2: number
      y2: number
      color: AnnotationColor
    }
  | {
      id: string
      type: "circle"
      x: number
      y: number
      r: number
      color: AnnotationColor
    }
  | {
      id: string
      type: "text"
      x: number
      y: number
      text: string
      color: AnnotationColor
    }

/** A photo of the site. `takenAt` is a wall clock time. */
export interface SitePhoto {
  id: string
  src: string
  alt: string
  takenAt: string
  author?: string
  /** Tag keys such as `before` (Vorher), `after` (Nachher), `defect` (Mangel). */
  tags: string[]
  note?: string
  location?: { lat: number; lng: number }
  /** The overlay drawn on the photo; the photo itself stays untouched. */
  annotations?: PhotoAnnotation[]
}

/** A defect (Mangel) found on the site. */
export interface SiteDefect {
  id: string
  title: string
  photoId?: string
  status: "open" | "in-progress" | "resolved"
  /** `YYYY-MM-DD` */
  due?: string
  assignee?: string
}

/** The texts of the site documentation. */
export interface SiteDocumentationLabels {
  label: string
  photos: string
  capture: string
  upload: string
  all: string
  filter: string
  tagsLabel: string
  statusLabel: string
  tags: Record<string, string>
  /** `{n}` */
  count: string
  empty: string
  note: string
  notePlaceholder: string
  annotate: string
  reportDefect: string
  /** `{alt}` */
  open: string
  location: string
  takenAt: string
  author: string
  annotateTitle: string
  annotateHint: string
  arrow: string
  circle: string
  text: string
  textValue: string
  color: string
  colors: Record<AnnotationColor, string>
  undo: string
  clear: string
  cancel: string
  save: string
  /** `{n}` */
  marks: string
  remove: string
  defects: string
  newDefect: string
  addDefect: string
  noDefects: string
  status: Record<SiteDefect["status"], string>
  due: string
  photo: string
}

export const SITE_DOCUMENTATION_LABELS: SiteDocumentationLabels = {
  label: "Site documentation",
  photos: "Photos",
  capture: "Take photo",
  upload: "Upload",
  all: "All",
  filter: "Filter by tag",
  tagsLabel: "Tags",
  statusLabel: "Status",
  tags: {
    before: "Before",
    after: "After",
    defect: "Defect",
    progress: "Progress",
  },
  count: "{n} photos",
  empty: "No photos yet. Take one on site or upload.",
  note: "Note",
  notePlaceholder: "What does the photo show?",
  annotate: "Annotate",
  reportDefect: "Report defect",
  open: "Open {alt}",
  location: "Location",
  takenAt: "Taken",
  author: "By",
  annotateTitle: "Annotate photo",
  annotateHint:
    "Choose a tool, then drag on the photo. Text is placed with a click.",
  arrow: "Arrow",
  circle: "Circle",
  text: "Text",
  textValue: "Text to place",
  color: "Colour",
  colors: {
    destructive: "Red",
    warning: "Orange",
    success: "Green",
    info: "Blue",
    foreground: "Black",
  },
  undo: "Undo",
  clear: "Clear",
  cancel: "Cancel",
  save: "Save",
  marks: "{n} marks",
  remove: "Remove",
  defects: "Defects",
  newDefect: "Describe a defect…",
  addDefect: "Add",
  noDefects: "No defects recorded.",
  status: { open: "Open", "in-progress": "In progress", resolved: "Resolved" },
  due: "Due",
  photo: "Photo",
}

const DEFECT_TONES: Record<SiteDefect["status"], string> = {
  open: "bg-destructive/10 text-destructive",
  "in-progress": "bg-warning/10 text-warning",
  resolved: "bg-success/10 text-success",
}

const COLOR_VARS: Record<AnnotationColor, string> = {
  destructive: "var(--destructive)",
  warning: "var(--warning)",
  success: "var(--success)",
  info: "var(--info)",
  foreground: "var(--foreground)",
}

const BASE = 1000

/** The overlay of a photo as SVG in a `BASE` wide view box of the photo's aspect ratio. */
export function AnnotationLayer({
  annotations,
  aspect = 4 / 3,
  className,
  children,
  ...props
}: {
  annotations: PhotoAnnotation[]
  /** Width / height of the photo. */
  aspect?: number
  className?: string
  children?: React.ReactNode
} & Omit<React.SVGProps<SVGSVGElement>, "children">) {
  const id = React.useId()
  const h = BASE / aspect
  return (
    <svg
      viewBox={`0 0 ${BASE} ${h}`}
      className={cn("absolute inset-0 size-full", className)}
      aria-hidden
      {...props}
    >
      <defs>
        {(Object.keys(COLOR_VARS) as AnnotationColor[]).map((c) => (
          <marker
            key={c}
            id={`${id}-${c}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill={COLOR_VARS[c]} />
          </marker>
        ))}
      </defs>
      {annotations.map((a) => {
        const stroke = COLOR_VARS[a.color]
        if (a.type === "arrow")
          return (
            <line
              key={a.id}
              x1={a.x * BASE}
              y1={a.y * h}
              x2={a.x2 * BASE}
              y2={a.y2 * h}
              stroke={stroke}
              strokeWidth={10}
              strokeLinecap="round"
              markerEnd={`url(#${id}-${a.color})`}
            />
          )
        if (a.type === "circle")
          return (
            <circle
              key={a.id}
              cx={a.x * BASE}
              cy={a.y * h}
              r={a.r * BASE}
              stroke={stroke}
              strokeWidth={10}
              fill="none"
            />
          )
        return (
          <text
            key={a.id}
            x={a.x * BASE}
            y={a.y * h}
            fill={stroke}
            fontSize={56}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="middle"
            stroke="var(--background)"
            strokeWidth={10}
            paintOrder="stroke"
          >
            {a.text}
          </text>
        )
      })}
      {children}
    </svg>
  )
}

// A stable default: a fresh [] on every render would reset the defects state in a loop.
const NO_DEFECTS: SiteDefect[] = []

/**
 * Site documentation (Baustellendokumentation) of a job: a photo timeline by day with capture
 * (the phone camera) or upload, a note, tags (before, after, defect, progress), time, author and
 * GPS stamp per photo; an annotation editor that draws arrows, circles and text as an overlay
 * (the photo stays untouched); a defects list (Mängel) with status; and a lightbox. New files
 * become object URLs unless `onUpload` stores them and returns the photos.
 */
export function SiteDocumentation({
  photos: photosProp,
  onPhotosChange,
  onUpload,
  defects: defectsProp = NO_DEFECTS,
  onDefectsChange,
  tags = ["before", "progress", "after", "defect"],
  author,
  captureLocation = false,
  timeZone = "Europe/Berlin",
  locale = "de-DE",
  labels: custom,
  className,
}: {
  photos: SitePhoto[]
  onPhotosChange?: (photos: SitePhoto[]) => void
  /** Stores new files; returns the photos to add. */
  onUpload?: (files: File[]) => Promise<SitePhoto[]>
  defects?: SiteDefect[]
  onDefectsChange?: (defects: SiteDefect[]) => void
  /** Tag keys offered, named through `labels.tags`. */
  tags?: string[]
  /** Author of new photos. */
  author?: string
  /** Asks the browser for the position when a photo is taken. */
  captureLocation?: boolean
  timeZone?: string
  locale?: string
  labels?: Partial<SiteDocumentationLabels>
  className?: string
}) {
  const labels = {
    ...SITE_DOCUMENTATION_LABELS,
    ...custom,
    tags: { ...SITE_DOCUMENTATION_LABELS.tags, ...custom?.tags },
    status: { ...SITE_DOCUMENTATION_LABELS.status, ...custom?.status },
    colors: { ...SITE_DOCUMENTATION_LABELS.colors, ...custom?.colors },
  }
  const [photos, setPhotos] = usePropState(photosProp)
  const [defects, setDefects] = usePropState(defectsProp)
  const [filter, setFilter] = React.useState("")
  const [lightbox, setLightbox] = React.useState<number | null>(null)
  const [editing, setEditing] = React.useState<SitePhoto | null>(null)
  const [aspects, setAspects] = React.useState<Record<string, number>>({})

  const shown = photos
    .filter((p) => !filter || p.tags.includes(filter))
    .sort((a, b) => b.takenAt.localeCompare(a.takenAt))
  const days = [...new Set(shown.map((p) => p.takenAt.slice(0, 10)))]

  function updatePhotos(next: SitePhoto[]) {
    setPhotos(next)
    onPhotosChange?.(next)
  }
  function patch(id: string, change: Partial<SitePhoto>) {
    updatePhotos(photos.map((p) => (p.id === id ? { ...p, ...change } : p)))
  }
  function updateDefects(next: SiteDefect[]) {
    setDefects(next)
    onDefectsChange?.(next)
  }

  async function addFiles(list: FileList | null, captured: boolean) {
    const files = [...(list ?? [])].filter((f) => f.type.startsWith("image/"))
    if (!files.length) return
    let added: SitePhoto[]
    if (onUpload) added = await onUpload(files)
    else {
      const at = wallNow(timeZone).slice(0, 16)
      added = files.map((f) => ({
        id: uid("photo"),
        src: URL.createObjectURL(f),
        alt: f.name.replace(/\.[^.]+$/, ""),
        takenAt: at,
        author,
        tags: filter ? [filter] : [],
      }))
    }
    const next = [...photos, ...added]
    updatePhotos(next)
    if (captured && captureLocation && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const location = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        const ids = new Set(added.map((p) => p.id))
        updatePhotos(next.map((p) => (ids.has(p.id) ? { ...p, location } : p)))
      })
    }
  }

  const images: LightboxImage[] = shown.map((p) => ({
    src: p.src,
    alt: p.alt,
    caption: [
      p.note,
      `${formatDay(p.takenAt, locale)} ${formatTime(p.takenAt)}`,
      p.author,
    ]
      .filter(Boolean)
      .join(" · "),
  }))

  return (
    <section
      aria-label={labels.label}
      className={cn("grid gap-6 lg:grid-cols-[1fr_20rem]", className)}
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={labels.filter}
            className="flex flex-wrap gap-1"
          >
            {["", ...tags].map((t) => (
              <Button
                key={t || "all"}
                variant={filter === t ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={filter === t}
                onClick={() => setFilter(t)}
              >
                {t ? (labels.tags[t] ?? t) : labels.all}
              </Button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            {fill(labels.count, { n: shown.length })}
          </span>
          <div className="ml-auto flex gap-2">
            <FileButton
              icon={<CameraIcon />}
              label={labels.capture}
              capture
              onFiles={(f) => void addFiles(f, true)}
            />
            <FileButton
              icon={<ImagePlusIcon />}
              label={labels.upload}
              variant="outline"
              onFiles={(f) => void addFiles(f, false)}
            />
          </div>
        </div>

        {!shown.length && (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            {labels.empty}
          </div>
        )}

        <ol className="relative grid gap-6 border-l pl-5">
          {days.map((d) => (
            <li key={d} className="grid gap-3">
              <h3 className="relative text-sm font-medium">
                <span
                  className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-background bg-primary"
                  aria-hidden
                />
                {formatDay(d, locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {shown
                  .filter((p) => p.takenAt.startsWith(d))
                  .map((p) => {
                    const index = shown.indexOf(p)
                    const aspect = aspects[p.id] ?? 4 / 3
                    return (
                      <li
                        key={p.id}
                        className="overflow-hidden rounded-xl border bg-card"
                      >
                        <button
                          type="button"
                          className="relative block w-full bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                          aria-label={fill(labels.open, { alt: p.alt })}
                          onClick={() => setLightbox(index)}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.src}
                            alt={p.alt}
                            className="block h-auto w-full"
                            onLoad={(e) => {
                              const img = e.currentTarget
                              if (img.naturalWidth && !aspects[p.id])
                                setAspects((a) => ({
                                  ...a,
                                  [p.id]: img.naturalWidth / img.naturalHeight,
                                }))
                            }}
                          />
                          {p.annotations?.length ? (
                            <AnnotationLayer
                              annotations={p.annotations}
                              aspect={aspect}
                            />
                          ) : null}
                          <span className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                            {p.tags.map((t) => (
                              <span
                                key={t}
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[11px] font-medium backdrop-blur",
                                  t === "defect"
                                    ? "bg-destructive/80 text-white"
                                    : "bg-background/80"
                                )}
                              >
                                {labels.tags[t] ?? t}
                              </span>
                            ))}
                          </span>
                        </button>
                        <div className="grid gap-2 p-3">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <ClockIcon className="size-3" aria-hidden />
                              <span className="sr-only">{labels.takenAt}</span>
                              {formatTime(p.takenAt)}
                            </span>
                            {p.author && (
                              <span className="inline-flex items-center gap-1">
                                <UserIcon className="size-3" aria-hidden />
                                <span className="sr-only">{labels.author}</span>
                                {p.author}
                              </span>
                            )}
                            {p.location && (
                              <a
                                className="inline-flex items-center gap-1 font-mono hover:text-foreground hover:underline"
                                href={`https://www.openstreetmap.org/?mlat=${p.location.lat}&mlon=${p.location.lng}#map=18/${p.location.lat}/${p.location.lng}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MapPinIcon className="size-3" aria-hidden />
                                <span className="sr-only">
                                  {labels.location}
                                </span>
                                {p.location.lat.toFixed(4)},{" "}
                                {p.location.lng.toFixed(4)}
                              </a>
                            )}
                          </div>
                          <div
                            role="group"
                            aria-label={labels.tagsLabel}
                            className="flex flex-wrap gap-1"
                          >
                            {tags.map((t) => {
                              const on = p.tags.includes(t)
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  aria-pressed={on}
                                  onClick={() =>
                                    patch(p.id, {
                                      tags: on
                                        ? p.tags.filter((x) => x !== t)
                                        : [...p.tags, t],
                                    })
                                  }
                                  className={cn(
                                    "rounded-full border px-2 py-0.5 text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                    on
                                      ? t === "defect"
                                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                                        : "border-primary/30 bg-primary/10 text-primary"
                                      : "text-muted-foreground hover:bg-muted"
                                  )}
                                >
                                  {labels.tags[t] ?? t}
                                </button>
                              )
                            })}
                          </div>
                          <Textarea
                            aria-label={`${labels.note}: ${p.alt}`}
                            placeholder={labels.notePlaceholder}
                            defaultValue={p.note}
                            rows={2}
                            className="min-h-0 resize-none text-sm"
                            onBlur={(e) =>
                              e.target.value !== (p.note ?? "") &&
                              patch(p.id, { note: e.target.value })
                            }
                          />
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditing(p)}
                            >
                              <PencilIcon /> {labels.annotate}
                              {p.annotations?.length ? (
                                <span className="text-muted-foreground tabular-nums">
                                  {p.annotations.length}
                                </span>
                              ) : null}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                updateDefects([
                                  ...defects,
                                  {
                                    id: uid("defect"),
                                    title: p.note || p.alt,
                                    photoId: p.id,
                                    status: "open",
                                  },
                                ])
                                if (
                                  !p.tags.includes("defect") &&
                                  tags.includes("defect")
                                )
                                  patch(p.id, { tags: [...p.tags, "defect"] })
                              }}
                            >
                              <TriangleAlertIcon /> {labels.reportDefect}
                            </Button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <DefectList
        defects={defects}
        photos={photos}
        labels={labels}
        locale={locale}
        onChange={updateDefects}
        onOpenPhoto={(id) => {
          const i = shown.findIndex((p) => p.id === id)
          if (i >= 0) setLightbox(i)
        }}
      />

      <ImageLightbox
        images={images}
        index={lightbox}
        onIndexChange={setLightbox}
        className="hidden"
      />
      <AnnotationEditor
        photo={editing}
        aspect={editing ? (aspects[editing.id] ?? 4 / 3) : 4 / 3}
        labels={labels}
        onCancel={() => setEditing(null)}
        onSave={(annotations) => {
          if (editing) patch(editing.id, { annotations })
          setEditing(null)
        }}
      />
    </section>
  )
}

function FileButton({
  icon,
  label,
  capture,
  variant = "default",
  onFiles,
}: {
  icon: React.ReactNode
  label: string
  capture?: boolean
  variant?: "default" | "outline"
  onFiles: (files: FileList | null) => void
}) {
  const id = React.useId()
  return (
    <>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple={!capture}
        capture={capture ? "environment" : undefined}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          onFiles(e.target.files)
          e.target.value = ""
        }}
      />
      <Button
        variant={variant}
        size="sm"
        onClick={() => document.getElementById(id)?.click()}
      >
        {icon} {label}
      </Button>
    </>
  )
}

function DefectList({
  defects,
  photos,
  labels,
  locale,
  onChange,
  onOpenPhoto,
}: {
  defects: SiteDefect[]
  photos: SitePhoto[]
  labels: SiteDocumentationLabels
  locale: string
  onChange: (defects: SiteDefect[]) => void
  onOpenPhoto: (id: string) => void
}) {
  const open = defects.filter((d) => d.status !== "resolved").length
  return (
    <aside
      aria-label={labels.defects}
      className="flex h-fit flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <h3 className="flex items-center gap-2 text-sm font-medium">
        <TriangleAlertIcon className="size-4 text-destructive" aria-hidden />
        {labels.defects}
        <span className="text-muted-foreground tabular-nums">
          {open}/{defects.length}
        </span>
      </h3>
      <ul className="grid gap-2">
        {defects.map((d) => {
          const photo = photos.find((p) => p.id === d.photoId)
          return (
            <li key={d.id} className="flex gap-2 rounded-lg border p-2">
              {photo && (
                <button
                  type="button"
                  onClick={() => onOpenPhoto(photo.id)}
                  className="shrink-0 overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  aria-label={fill(labels.open, { alt: photo.alt })}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt=""
                    className="size-12 object-cover"
                  />
                </button>
              )}
              <div className="grid min-w-0 flex-1 gap-1">
                <span
                  className={cn(
                    "text-sm leading-snug",
                    d.status === "resolved" &&
                      "text-muted-foreground line-through"
                  )}
                >
                  {d.title}
                </span>
                <div className="flex items-center gap-2">
                  <NativeSelect
                    size="sm"
                    aria-label={`${labels.statusLabel}: ${d.title}`}
                    value={d.status}
                    className={cn(
                      "rounded-lg [&_select]:border-transparent",
                      DEFECT_TONES[d.status]
                    )}
                    onChange={(e) =>
                      onChange(
                        defects.map((x) =>
                          x.id === d.id
                            ? {
                                ...x,
                                status: e.target.value as SiteDefect["status"],
                              }
                            : x
                        )
                      )
                    }
                  >
                    {(["open", "in-progress", "resolved"] as const).map((s) => (
                      <NativeSelectOption key={s} value={s}>
                        {labels.status[s]}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {d.due && (
                    <span className="text-xs text-muted-foreground">
                      {labels.due}{" "}
                      {formatDay(d.due, locale, {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="ml-auto"
                    aria-label={`${labels.remove}: ${d.title}`}
                    onClick={() =>
                      onChange(defects.filter((x) => x.id !== d.id))
                    }
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
        {!defects.length && (
          <li className="py-4 text-center text-xs text-muted-foreground">
            {labels.noDefects}
          </li>
        )}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const input = e.currentTarget.elements.namedItem(
            "title"
          ) as HTMLInputElement
          const title = input.value.trim()
          if (!title) return
          onChange([...defects, { id: uid("defect"), title, status: "open" }])
          input.value = ""
        }}
      >
        <Input
          name="title"
          aria-label={labels.newDefect}
          placeholder={labels.newDefect}
          className="h-8"
        />
        <Button type="submit" size="sm" variant="outline">
          <PlusIcon /> {labels.addDefect}
        </Button>
      </form>
    </aside>
  )
}

type Tool = "arrow" | "circle" | "text"

/** Draws arrows, circles and text over a photo; saves them as the photo's overlay. */
function AnnotationEditor({
  photo,
  aspect,
  labels,
  onCancel,
  onSave,
}: {
  photo: SitePhoto | null
  aspect: number
  labels: SiteDocumentationLabels
  onCancel: () => void
  onSave: (annotations: PhotoAnnotation[]) => void
}) {
  return (
    <Dialog open={!!photo} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-3xl">
        {photo && (
          <AnnotationCanvas
            key={photo.id}
            photo={photo}
            aspect={aspect}
            labels={labels}
            onCancel={onCancel}
            onSave={onSave}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AnnotationCanvas({
  photo,
  aspect,
  labels,
  onCancel,
  onSave,
}: {
  photo: SitePhoto
  aspect: number
  labels: SiteDocumentationLabels
  onCancel: () => void
  onSave: (annotations: PhotoAnnotation[]) => void
}) {
  const [marks, setMarks] = React.useState<PhotoAnnotation[]>(
    photo.annotations ?? []
  )
  const [draft, setDraft] = React.useState<PhotoAnnotation | null>(null)
  const [tool, setTool] = React.useState<Tool>("arrow")
  const [color, setColor] = React.useState<AnnotationColor>("destructive")
  const [text, setText] = React.useState("")
  const id = React.useId()

  function point(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
      ratio: r.width / r.height,
    }
  }

  const tools: [Tool, React.ElementType, string][] = [
    ["arrow", ArrowUpRightIcon, labels.arrow],
    ["circle", CircleIcon, labels.circle],
    ["text", TypeIcon, labels.text],
  ]

  return (
    <div className="grid gap-3">
      <DialogHeader>
        <DialogTitle>{labels.annotateTitle}</DialogTitle>
        <DialogDescription>{labels.annotateHint}</DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="radiogroup"
          aria-label={labels.annotateTitle}
          className="flex gap-1"
        >
          {tools.map(([t, Icon, name]) => (
            <Button
              key={t}
              role="radio"
              aria-checked={tool === t}
              variant={tool === t ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setTool(t)}
            >
              <Icon /> {name}
            </Button>
          ))}
        </div>
        {tool === "text" && (
          <Input
            aria-label={labels.textValue}
            placeholder={labels.textValue}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-7 w-40"
          />
        )}
        <label
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
          htmlFor={`${id}-c`}
        >
          {labels.color}
        </label>
        <NativeSelect
          id={`${id}-c`}
          size="sm"
          value={color}
          onChange={(e) => setColor(e.target.value as AnnotationColor)}
        >
          {(Object.keys(COLOR_VARS) as AnnotationColor[]).map((c) => (
            <NativeSelectOption key={c} value={c}>
              {labels.colors[c]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <div className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={!marks.length}
            onClick={() => setMarks(marks.slice(0, -1))}
          >
            <Undo2Icon /> {labels.undo}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!marks.length}
            onClick={() => setMarks([])}
          >
            <Trash2Icon /> {labels.clear}
          </Button>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          className="block h-auto w-full select-none"
          draggable={false}
        />
        <AnnotationLayer
          annotations={draft ? [...marks, draft] : marks}
          aspect={aspect}
          className="cursor-crosshair touch-none"
          aria-hidden={false}
          aria-label={fill(labels.marks, { n: marks.length })}
          role="img"
          onPointerDown={(e) => {
            const p = point(e)
            if (tool === "text") {
              if (!text.trim()) return
              setMarks([
                ...marks,
                {
                  id: uid("mark"),
                  type: "text",
                  x: p.x,
                  y: p.y,
                  text: text.trim(),
                  color,
                },
              ])
              return
            }
            e.currentTarget.setPointerCapture(e.pointerId)
            setDraft(
              tool === "arrow"
                ? {
                    id: uid("mark"),
                    type: "arrow",
                    x: p.x,
                    y: p.y,
                    x2: p.x,
                    y2: p.y,
                    color,
                  }
                : {
                    id: uid("mark"),
                    type: "circle",
                    x: p.x,
                    y: p.y,
                    r: 0,
                    color,
                  }
            )
          }}
          onPointerMove={(e) => {
            if (!draft) return
            const p = point(e)
            if (draft.type === "arrow") setDraft({ ...draft, x2: p.x, y2: p.y })
            else if (draft.type === "circle")
              setDraft({
                ...draft,
                r: Math.hypot(p.x - draft.x, (p.y - draft.y) / p.ratio),
              })
          }}
          onPointerUp={() => {
            if (!draft) return
            const big =
              draft.type === "arrow"
                ? Math.hypot(draft.x2 - draft.x, draft.y2 - draft.y) > 0.02
                : draft.type === "circle" && draft.r > 0.01
            if (big) setMarks([...marks, draft])
            setDraft(null)
          }}
        />
      </div>
      {marks.length > 0 && (
        <ul
          className="flex flex-wrap gap-1"
          aria-label={fill(labels.marks, { n: marks.length })}
        >
          {marks.map((m, i) => (
            <li key={m.id}>
              <Button
                variant="outline"
                size="xs"
                onClick={() => setMarks(marks.filter((x) => x.id !== m.id))}
                aria-label={`${labels.remove}: ${m.type === "text" ? m.text : labels[m.type]} ${i + 1}`}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ background: COLOR_VARS[m.color] }}
                  aria-hidden
                />
                {m.type === "text" ? m.text : `${labels[m.type]} ${i + 1}`}
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button onClick={() => onSave(marks)}>{labels.save}</Button>
      </DialogFooter>
    </div>
  )
}
