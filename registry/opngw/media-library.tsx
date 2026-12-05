"use client"

import {
  CheckIcon,
  CropIcon,
  FileIcon,
  FileTextIcon,
  FilmIcon,
  FolderIcon,
  FolderOpenIcon,
  ImageIcon,
  LayoutGridIcon,
  ListIcon,
  Music2Icon,
  RefreshCwIcon,
  SearchIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type CmsCrop,
  type CmsFolder,
  type CmsMedia,
  formatBytes,
  formatDateTime,
} from "@/components/opngw/cms-shared"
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
import { Progress } from "@/components/ui/progress"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A crop preset: an id and the aspect ratio as width / height. */
export interface CropPreset {
  id: string
  label: string
  ratio: number
}

export const CROP_PRESETS: CropPreset[] = [
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
]

/** The texts of the media library. */
export interface MediaLibraryLabels {
  library: string
  allFiles: string
  folders: string
  search: string
  type: string
  allTypes: string
  kinds: Record<CmsMedia["kind"], string>
  grid: string
  list: string
  layout: string
  upload: string
  dropHere: string
  uploading: string
  details: string
  select: string
  selected: string
  choose: string
  cancel: string
  name: string
  size: string
  dimensions: string
  created: string
  usage: string
  unused: string
  alt: string
  altHint: string
  missingAlt: string
  caption: string
  credits: string
  tags: string
  tagsHint: string
  focalPoint: string
  focalHint: string
  crop: string
  cropHint: string
  cropZoom: string
  cropArea: string
  resetCrop: string
  replace: string
  delete: string
  save: string
  empty: string
  info: string
  pickerTitle: string
  pickerDescription: string
}

export const MEDIA_LIBRARY_LABELS: MediaLibraryLabels = {
  library: "Media library",
  allFiles: "All files",
  folders: "Folders",
  search: "Search by name or tag…",
  type: "Type",
  allTypes: "All types",
  kinds: {
    image: "Images",
    video: "Videos",
    audio: "Audio",
    document: "Documents",
  },
  grid: "Grid",
  list: "List",
  layout: "Layout",
  upload: "Upload",
  dropHere: "Drop files to upload",
  uploading: "Uploading {name}",
  details: "Details of {name}",
  select: "Select {name}",
  selected: "{n} selected",
  choose: "Use selection",
  cancel: "Cancel",
  name: "Name",
  size: "Size",
  dimensions: "Dimensions",
  created: "Uploaded",
  usage: "Used in",
  unused: "Not used anywhere yet.",
  alt: "Alternative text",
  altHint: "Describes the image for screen readers and search engines.",
  missingAlt: "No alt text",
  caption: "Caption",
  credits: "Credits",
  tags: "Tags",
  tagsHint: "Comma-separated.",
  focalPoint: "Focal point",
  focalHint:
    "Click the image or use the arrow keys; crops and responsive images keep this point in view.",
  crop: "Crops",
  cropHint: "Drag the frame or use the arrow keys; the slider sets the size.",
  cropZoom: "Crop size",
  cropArea: "Crop frame {preset}",
  resetCrop: "Reset",
  replace: "Replace file",
  delete: "Delete",
  save: "Save",
  empty: "No files here.",
  info: "Info",
  pickerTitle: "Choose media",
  pickerDescription: "Pick from the library or upload new files.",
}

const KIND_ICON = {
  image: ImageIcon,
  video: FilmIcon,
  audio: Music2Icon,
  document: FileTextIcon,
} as const

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** An upload in progress. */
interface Pending {
  key: string
  name: string
  progress: number
}

/** The largest crop of a preset that fits the image, centred on the focal point. */
export function defaultCrop(media: CmsMedia, preset: CropPreset): CmsCrop {
  const W = media.width ?? 1
  const H = media.height ?? 1
  // w * W / (h * H) = ratio
  let w = 1
  let h = (W / H / preset.ratio) * w
  if (h > 1) {
    h = 1
    w = (preset.ratio * H) / W
  }
  const fx = media.focal?.x ?? 0.5
  const fy = media.focal?.y ?? 0.5
  return {
    x: clamp(fx - w / 2, 0, 1 - w),
    y: clamp(fy - h / 2, 0, 1 - h),
    w,
    h,
  }
}

/**
 * A media library like those of Sanity, Strapi or Payload: folders, a grid or list of files,
 * search by name or tag and filter by type, uploads by button or drop with progress, and a details
 * sheet with alt text, caption, credits, tags, a focal point picker, crop presets (16:9, 1:1, 4:5)
 * with a draggable crop frame, replace file and the entries using the file. With `selection` it
 * becomes a picker (single or multiple); `MediaPickerDialog` wraps it in a dialog for fields.
 */
export function MediaLibrary({
  media,
  folders = [],
  onChange,
  onUpload,
  onDelete,
  selection = "none",
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  defaultFolder,
  defaultLayout = "grid",
  accept,
  presets = CROP_PRESETS,
  locale = "en",
  labels: custom,
  className,
}: {
  media: CmsMedia[]
  folders?: CmsFolder[]
  /** A file's metadata (alt, caption, focal point, crops, …) changed. */
  onChange?: (media: CmsMedia) => void
  /**
   * Uploads a file (or replaces `replacing`) and resolves with the stored item; report progress
   * between 0 and 1 through `onProgress`.
   */
  onUpload?: (
    file: File,
    options: {
      folder?: string
      replacing?: CmsMedia
      onProgress: (fraction: number) => void
    }
  ) => Promise<CmsMedia | void>
  onDelete?: (media: CmsMedia) => void
  /** "single" or "multiple" turns the library into a picker. */
  selection?: "none" | "single" | "multiple"
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  defaultFolder?: string
  defaultLayout?: "grid" | "list"
  /** The `accept` of the upload input, e.g. `image/*`. */
  accept?: string
  presets?: CropPreset[]
  locale?: string
  labels?: Partial<MediaLibraryLabels>
  className?: string
}) {
  const labels = { ...MEDIA_LIBRARY_LABELS, ...custom }
  const [folder, setFolder] = React.useState<string | undefined>(defaultFolder)
  const [query, setQuery] = React.useState("")
  const [kind, setKind] = React.useState<CmsMedia["kind"] | "all">("all")
  const [layout, setLayout] = React.useState(defaultLayout)
  const [ownSelected, setOwnSelected] = React.useState(defaultSelected)
  const selected = selectedProp ?? ownSelected
  const setSelected = (ids: string[]) => {
    if (selectedProp === undefined) setOwnSelected(ids)
    onSelectedChange?.(ids)
  }
  const [detailsId, setDetailsId] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<Pending[]>([])
  const [dragOver, setDragOver] = React.useState(false)
  const input = React.useRef<HTMLInputElement>(null)
  const id = React.useId()

  const inFolder = (m: CmsMedia) => {
    if (!folder) return true
    // A folder shows its own files and those of its sub-folders.
    let f: string | undefined = m.folder
    while (f) {
      if (f === folder) return true
      f = folders.find((x) => x.id === f)?.parent
    }
    return false
  }
  const q = query.trim().toLowerCase()
  const shown = media.filter(
    (m) =>
      inFolder(m) &&
      (kind === "all" || m.kind === kind) &&
      (!q ||
        m.name.toLowerCase().includes(q) ||
        (m.tags ?? []).some((t) => t.toLowerCase().includes(q)) ||
        (m.alt ?? "").toLowerCase().includes(q))
  )
  const details = media.find((m) => m.id === detailsId) ?? null

  const upload = (files: File[], replacing?: CmsMedia) => {
    if (!onUpload) return
    for (const file of files) {
      const key = `${file.name}-${file.size}-${pending.length}-${Math.random()}`
      setPending((p) => [...p, { key, name: file.name, progress: 0 }])
      onUpload(file, {
        folder,
        replacing,
        onProgress: (progress) =>
          setPending((p) =>
            p.map((x) => (x.key === key ? { ...x, progress } : x))
          ),
      }).finally(() => setPending((p) => p.filter((x) => x.key !== key)))
    }
  }

  const pick = (m: CmsMedia) => {
    if (selection === "single") setSelected([m.id])
    else if (selection === "multiple")
      setSelected(
        selected.includes(m.id)
          ? selected.filter((x) => x !== m.id)
          : [...selected, m.id]
      )
    else setDetailsId(m.id)
  }

  const rootFolders = folders.filter((f) => !f.parent)
  const folderItem = (f: CmsFolder, depth: number): React.ReactNode => {
    const children = folders.filter((c) => c.parent === f.id)
    const Icon = folder === f.id ? FolderOpenIcon : FolderIcon
    return (
      <li key={f.id}>
        <button
          type="button"
          aria-current={folder === f.id ? "true" : undefined}
          onClick={() => setFolder(f.id)}
          style={{ paddingLeft: `${0.5 + depth * 0.875}rem` }}
          className="flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted aria-[current=true]:font-medium"
        >
          <Icon className="size-4 text-muted-foreground" />
          <span className="flex-1 truncate">{f.name}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {media.filter((m) => m.folder === f.id).length}
          </span>
        </button>
        {children.length ? (
          <ul>{children.map((c) => folderItem(c, depth + 1))}</ul>
        ) : null}
      </li>
    )
  }

  const thumb = (m: CmsMedia, className?: string) => {
    const Icon = KIND_ICON[m.kind] ?? FileIcon
    return m.kind === "image" || m.kind === "video" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={m.url}
        alt=""
        className={cn("size-full object-cover", className)}
        style={{
          objectPosition: m.focal
            ? `${m.focal.x * 100}% ${m.focal.y * 100}%`
            : undefined,
        }}
      />
    ) : (
      <span
        className={cn(
          "flex size-full items-center justify-center text-muted-foreground",
          className
        )}
      >
        <Icon className="size-8" />
      </span>
    )
  }

  return (
    <div className={cn("@container", className)}>
      <div
        className="relative grid h-full min-h-[28rem] overflow-hidden rounded-xl border bg-card text-card-foreground @2xl:grid-cols-[13rem_1fr]"
        onDragOver={(e) => {
          if (!onUpload || !e.dataTransfer.types.includes("Files")) return
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node)) return
          setDragOver(false)
        }}
        onDrop={(e) => {
          if (!onUpload || !e.dataTransfer.files.length) return
          e.preventDefault()
          setDragOver(false)
          upload([...e.dataTransfer.files])
        }}
      >
        <nav
          aria-label={labels.folders}
          className="flex flex-col gap-1 border-b bg-muted/30 p-3 @2xl:border-r @2xl:border-b-0"
        >
          <ul className="flex flex-col gap-0.5">
            <li>
              <button
                type="button"
                aria-current={!folder ? "true" : undefined}
                onClick={() => setFolder(undefined)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:bg-muted aria-[current=true]:font-medium"
              >
                <ImageIcon className="size-4 text-muted-foreground" />
                <span className="flex-1">{labels.allFiles}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {media.length}
                </span>
              </button>
            </li>
            {rootFolders.map((f) => folderItem(f, 0))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col gap-3 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-44 flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label={labels.search}
                placeholder={labels.search}
                value={query}
                className="pl-8"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <NativeSelect
              aria-label={labels.type}
              value={kind}
              onChange={(e) =>
                setKind(e.target.value as CmsMedia["kind"] | "all")
              }
            >
              <NativeSelectOption value="all">
                {labels.allTypes}
              </NativeSelectOption>
              {(Object.keys(labels.kinds) as CmsMedia["kind"][]).map((k) => (
                <NativeSelectOption key={k} value={k}>
                  {labels.kinds[k]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <div
              role="radiogroup"
              aria-label={labels.layout}
              className="inline-flex rounded-md border p-0.5"
            >
              {(
                [
                  ["grid", labels.grid, LayoutGridIcon],
                  ["list", labels.list, ListIcon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={layout === value}
                  aria-label={label}
                  title={label}
                  onClick={() => setLayout(value)}
                  className="rounded p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:text-foreground"
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
            {onUpload ? (
              <>
                <input
                  ref={input}
                  id={`${id}-upload`}
                  type="file"
                  multiple
                  accept={accept}
                  className="sr-only"
                  tabIndex={-1}
                  onChange={(e) => {
                    upload([...(e.target.files ?? [])])
                    e.target.value = ""
                  }}
                />
                <Button onClick={() => input.current?.click()}>
                  <UploadIcon /> {labels.upload}
                </Button>
              </>
            ) : null}
          </div>

          {pending.length ? (
            <ul className="flex flex-col gap-2" aria-live="polite">
              {pending.map((p) => (
                <li
                  key={p.key}
                  className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm"
                >
                  <UploadIcon className="size-4 text-muted-foreground" />
                  <span className="w-40 truncate @lg:w-60">
                    {fmt(labels.uploading, { name: p.name })}
                  </span>
                  <Progress
                    locale={locale}
                    value={Math.round(p.progress * 100)}
                    className="flex-1"
                    aria-label={fmt(labels.uploading, { name: p.name })}
                  />
                  <span className="w-10 text-right tabular-nums">
                    {Math.round(p.progress * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {shown.length === 0 ? (
            <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
              {labels.empty}
            </p>
          ) : layout === "grid" ? (
            <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @4xl:grid-cols-4 @5xl:grid-cols-5">
              {shown.map((m) => {
                const isSelected = selected.includes(m.id)
                return (
                  <li key={m.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => pick(m)}
                      aria-pressed={
                        selection !== "none" ? isSelected : undefined
                      }
                      aria-label={fmt(
                        selection === "none" ? labels.details : labels.select,
                        { name: m.name }
                      )}
                      className="flex w-full flex-col overflow-hidden rounded-lg border bg-background text-left outline-none hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary"
                    >
                      <span className="relative aspect-square overflow-hidden bg-muted">
                        {thumb(m)}
                        {m.kind === "image" && !m.alt ? (
                          <span className="absolute bottom-1.5 left-1.5 rounded bg-warning px-1.5 py-0.5 text-[10px] font-medium text-black">
                            {labels.missingAlt}
                          </span>
                        ) : null}
                      </span>
                      <span className="flex flex-col p-2">
                        <span className="truncate text-xs font-medium">
                          {m.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {formatBytes(m.size)}
                          {m.width ? ` · ${m.width}×${m.height}` : ""}
                        </span>
                      </span>
                    </button>
                    {selection !== "none" ? (
                      <>
                        <span
                          aria-hidden
                          className={cn(
                            "pointer-events-none absolute top-2 left-2 flex size-5 items-center justify-center rounded-full border-2 border-white bg-black/30 text-white shadow",
                            isSelected && "border-primary bg-primary"
                          )}
                        >
                          {isSelected ? <CheckIcon className="size-3" /> : null}
                        </span>
                        <Button
                          variant="secondary"
                          size="xs"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                          onClick={() => setDetailsId(m.id)}
                        >
                          {labels.info}
                        </Button>
                      </>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <ul className="flex flex-col divide-y rounded-lg border">
              {shown.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => pick(m)}
                    aria-pressed={
                      selection !== "none" ? selected.includes(m.id) : undefined
                    }
                    aria-label={fmt(
                      selection === "none" ? labels.details : labels.select,
                      { name: m.name }
                    )}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:bg-primary/5"
                  >
                    {selection !== "none" ? (
                      <span
                        aria-hidden
                        className={cn(
                          "flex size-4 items-center justify-center rounded border",
                          selected.includes(m.id) &&
                            "border-primary bg-primary text-primary-foreground"
                        )}
                      >
                        {selected.includes(m.id) ? (
                          <CheckIcon className="size-3" />
                        ) : null}
                      </span>
                    ) : null}
                    <span className="size-10 shrink-0 overflow-hidden rounded border bg-muted">
                      {thumb(m)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{m.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {m.alt ?? labels.missingAlt}
                      </span>
                    </span>
                    <span className="hidden gap-1 @2xl:flex">
                      {(m.tags ?? []).slice(0, 3).map((t) => (
                        <Badge key={t} variant="secondary">
                          {t}
                        </Badge>
                      ))}
                    </span>
                    <span className="hidden w-20 text-right text-xs text-muted-foreground tabular-nums @lg:block">
                      {formatBytes(m.size)}
                    </span>
                    <span className="hidden w-28 text-right text-xs text-muted-foreground @4xl:block">
                      {formatDateTime(m.createdAt, locale, false)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selection !== "none" ? (
            <p className="text-sm text-muted-foreground" role="status">
              {fmt(labels.selected, { n: selected.length })}
            </p>
          ) : null}
        </div>
        {dragOver ? (
          <div className="pointer-events-none absolute inset-2 flex items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary/10 text-sm font-medium text-primary">
            <UploadIcon className="mr-2 size-5" /> {labels.dropHere}
          </div>
        ) : null}
        {details ? (
          <MediaDetails
            key={details.id}
            media={details}
            labels={labels}
            presets={presets}
            locale={locale}
            onClose={() => setDetailsId(null)}
            onSave={(next) => {
              onChange?.(next)
              setDetailsId(null)
            }}
            onReplace={onUpload ? (file) => upload([file], details) : undefined}
            onDelete={
              onDelete
                ? () => {
                    onDelete(details)
                    setDetailsId(null)
                  }
                : undefined
            }
          />
        ) : null}
      </div>
    </div>
  )
}

function MediaDetails({
  media: initial,
  labels,
  presets,
  locale,
  onClose,
  onSave,
  onReplace,
  onDelete,
}: {
  media: CmsMedia
  labels: MediaLibraryLabels
  presets: CropPreset[]
  locale: string
  onClose: () => void
  onSave: (media: CmsMedia) => void
  onReplace?: (file: File) => void
  onDelete?: () => void
}) {
  const [media, setMedia] = React.useState(initial)
  const id = React.useId()
  const set = (patch: Partial<CmsMedia>) =>
    setMedia((m) => ({ ...m, ...patch }))
  const isImage = media.kind === "image"
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-xl">
        <SheetHeader className="border-b">
          <SheetTitle className="truncate">{media.name}</SheetTitle>
          <SheetDescription>
            {media.mime} · {formatBytes(media.size)}
            {media.width ? ` · ${media.width}×${media.height}` : ""}
          </SheetDescription>
        </SheetHeader>
        <form
          id={`${id}-form`}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto"
          onSubmit={(e) => {
            e.preventDefault()
            onSave(media)
          }}
        >
          <UnderlineTabs defaultValue="info" className="gap-4 p-4">
            <UnderlineTabsList>
              <UnderlineTabsTrigger value="info">
                {labels.info}
              </UnderlineTabsTrigger>
              {isImage ? (
                <UnderlineTabsTrigger value="focal">
                  {labels.focalPoint}
                </UnderlineTabsTrigger>
              ) : null}
              {isImage ? (
                <UnderlineTabsTrigger value="crop">
                  {labels.crop}
                </UnderlineTabsTrigger>
              ) : null}
              <UnderlineTabsTrigger value="usage">
                {labels.usage}
              </UnderlineTabsTrigger>
            </UnderlineTabsList>
            <UnderlineTabsContent value="info" className="flex flex-col gap-4">
              <div className="overflow-hidden rounded-lg border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={media.url}
                  alt={media.alt ?? ""}
                  className="max-h-64 w-full object-contain"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-name`}>{labels.name}</Label>
                <Input
                  id={`${id}-name`}
                  value={media.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </div>
              {isImage ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-alt`}>{labels.alt}</Label>
                  <Textarea
                    id={`${id}-alt`}
                    rows={2}
                    value={media.alt ?? ""}
                    aria-describedby={`${id}-alt-hint`}
                    onChange={(e) => set({ alt: e.target.value })}
                  />
                  <p
                    id={`${id}-alt-hint`}
                    className="text-xs text-muted-foreground"
                  >
                    {labels.altHint}
                  </p>
                </div>
              ) : null}
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-caption`}>{labels.caption}</Label>
                <Input
                  id={`${id}-caption`}
                  value={media.caption ?? ""}
                  onChange={(e) => set({ caption: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-credits`}>{labels.credits}</Label>
                <Input
                  id={`${id}-credits`}
                  value={media.credits ?? ""}
                  onChange={(e) => set({ credits: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-tags`}>{labels.tags}</Label>
                <Input
                  id={`${id}-tags`}
                  defaultValue={(media.tags ?? []).join(", ")}
                  aria-describedby={`${id}-tags-hint`}
                  onChange={(e) =>
                    set({
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                />
                <p
                  id={`${id}-tags-hint`}
                  className="text-xs text-muted-foreground"
                >
                  {labels.tagsHint}
                </p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted-foreground">{labels.size}</dt>
                <dd>{formatBytes(media.size)}</dd>
                {media.width ? (
                  <>
                    <dt className="text-muted-foreground">
                      {labels.dimensions}
                    </dt>
                    <dd>
                      {media.width} × {media.height}
                    </dd>
                  </>
                ) : null}
                <dt className="text-muted-foreground">{labels.created}</dt>
                <dd>{formatDateTime(media.createdAt, locale)}</dd>
              </dl>
            </UnderlineTabsContent>
            {isImage ? (
              <UnderlineTabsContent
                value="focal"
                className="flex flex-col gap-3"
              >
                <FocalPointPicker
                  media={media}
                  label={labels.focalPoint}
                  onChange={(focal) => set({ focal })}
                />
                <p className="text-xs text-muted-foreground">
                  {labels.focalHint}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {presets.map((p) => (
                    <figure key={p.id} className="flex flex-col gap-1">
                      <div
                        className="overflow-hidden rounded border bg-muted"
                        style={{ aspectRatio: p.ratio }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={media.url}
                          alt=""
                          className="size-full object-cover"
                          style={{
                            objectPosition: `${(media.focal?.x ?? 0.5) * 100}% ${(media.focal?.y ?? 0.5) * 100}%`,
                          }}
                        />
                      </div>
                      <figcaption className="text-center text-xs text-muted-foreground">
                        {p.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </UnderlineTabsContent>
            ) : null}
            {isImage ? (
              <UnderlineTabsContent
                value="crop"
                className="flex flex-col gap-3"
              >
                <CropEditor
                  media={media}
                  presets={presets}
                  labels={labels}
                  onChange={(crops) => set({ crops })}
                />
              </UnderlineTabsContent>
            ) : null}
            <UnderlineTabsContent value="usage">
              {media.usedIn?.length ? (
                <ul className="flex flex-col divide-y rounded-lg border">
                  {media.usedIn.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                    >
                      <span className="truncate">{u.title}</span>
                      {u.type ? (
                        <Badge variant="secondary">{u.type}</Badge>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{labels.unused}</p>
              )}
            </UnderlineTabsContent>
          </UnderlineTabs>
        </form>
        <SheetFooter className="flex-row flex-wrap border-t">
          <Button type="submit" form={`${id}-form`}>
            {labels.save}
          </Button>
          {onReplace ? (
            <>
              <input
                id={`${id}-replace`}
                type="file"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onReplace(file)
                  e.target.value = ""
                }}
              />
              <Button
                variant="outline"
                onClick={() =>
                  document.getElementById(`${id}-replace`)?.click()
                }
              >
                <RefreshCwIcon /> {labels.replace}
              </Button>
            </>
          ) : null}
          {onDelete ? (
            <Button
              variant="destructive"
              className="ml-auto"
              onClick={onDelete}
            >
              <Trash2Icon /> {labels.delete}
            </Button>
          ) : null}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/** Fractions of a pointer event within an element. */
function pointFraction(e: React.PointerEvent, el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return {
    x: clamp((e.clientX - r.left) / r.width),
    y: clamp((e.clientY - r.top) / r.height),
  }
}

/**
 * The focal point of an image: click or drag on the image, or move the point with the arrow keys
 * (Shift for larger steps).
 */
export function FocalPointPicker({
  media,
  label = "Focal point",
  onChange,
  className,
}: {
  media: Pick<CmsMedia, "url" | "focal" | "alt">
  label?: string
  onChange: (focal: { x: number; y: number }) => void
  className?: string
}) {
  const focal = media.focal ?? { x: 0.5, y: 0.5 }
  const dragging = React.useRef(false)
  return (
    <div
      className={cn(
        "relative touch-none overflow-hidden rounded-lg border bg-muted select-none",
        className
      )}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        onChange(pointFraction(e, e.currentTarget))
      }}
      onPointerMove={(e) => {
        if (dragging.current) onChange(pointFraction(e, e.currentTarget))
      }}
      onPointerUp={() => (dragging.current = false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media.url}
        alt={media.alt ?? ""}
        draggable={false}
        className="block w-full"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${focal.x * 100}% ${focal.y * 100}%, transparent 12%, rgb(0 0 0 / 0.35) 40%)`,
        }}
      />
      <button
        type="button"
        role="slider"
        aria-label={label}
        aria-valuetext={`${Math.round(focal.x * 100)}% × ${Math.round(focal.y * 100)}%`}
        aria-valuenow={Math.round(focal.x * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02
          const d: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          }
          if (!d[e.key]) return
          e.preventDefault()
          onChange({
            x: clamp(focal.x + d[e.key][0]),
            y: clamp(focal.y + d[e.key][1]),
          })
        }}
        className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary/60 shadow-lg ring-2 ring-black/20 outline-none focus-visible:ring-4 focus-visible:ring-ring"
        style={{ left: `${focal.x * 100}%`, top: `${focal.y * 100}%` }}
      >
        <span className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      </button>
    </div>
  )
}

function CropEditor({
  media,
  presets,
  labels,
  onChange,
}: {
  media: CmsMedia
  presets: CropPreset[]
  labels: MediaLibraryLabels
  onChange: (crops: Record<string, CmsCrop>) => void
}) {
  const [presetId, setPresetId] = React.useState(presets[0]?.id ?? "")
  const preset = presets.find((p) => p.id === presetId) ?? presets[0]
  const crops = media.crops ?? {}
  const crop = crops[preset.id] ?? defaultCrop(media, preset)
  const max = defaultCrop(media, preset)
  const W = media.width ?? 1
  const H = media.height ?? 1
  const drag = React.useRef<{ x: number; y: number; crop: CmsCrop } | null>(
    null
  )
  const put = (next: CmsCrop) => onChange({ ...crops, [preset.id]: next })
  const move = (x: number, y: number) =>
    put({
      ...crop,
      x: clamp(x, 0, 1 - crop.w),
      y: clamp(y, 0, 1 - crop.h),
    })
  const resize = (scale: number) => {
    const w = max.w * scale
    const h = max.h * scale
    const cx = crop.x + crop.w / 2
    const cy = crop.y + crop.h / 2
    put({
      w,
      h,
      x: clamp(cx - w / 2, 0, 1 - w),
      y: clamp(cy - h / 2, 0, 1 - h),
    })
  }
  const scale = crop.w / max.w
  return (
    <div className="flex flex-col gap-3">
      <div
        role="radiogroup"
        aria-label={labels.crop}
        className="flex flex-wrap gap-2"
      >
        {presets.map((p) => (
          <Button
            key={p.id}
            type="button"
            size="sm"
            role="radio"
            aria-checked={p.id === preset.id}
            variant={p.id === preset.id ? "default" : "outline"}
            onClick={() => setPresetId(p.id)}
          >
            <CropIcon /> {p.label}
            {crops[p.id] ? <CheckIcon /> : null}
          </Button>
        ))}
      </div>
      <div
        className="relative touch-none overflow-hidden rounded-lg border bg-muted select-none"
        style={{ aspectRatio: W / H }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.url}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full"
        />
        <div
          role="slider"
          tabIndex={0}
          aria-label={fmt(labels.cropArea, { preset: preset.label })}
          aria-valuetext={`x ${Math.round(crop.x * W)}, y ${Math.round(crop.y * H)}, ${Math.round(crop.w * W)}×${Math.round(crop.h * H)}`}
          aria-valuenow={Math.round(crop.x * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="absolute cursor-move border-2 border-white outline-none focus-visible:border-primary"
          style={{
            left: `${crop.x * 100}%`,
            top: `${crop.y * 100}%`,
            width: `${crop.w * 100}%`,
            height: `${crop.h * 100}%`,
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)",
          }}
          onPointerDown={(e) => {
            const parent = e.currentTarget.parentElement!
            const p = pointFraction(e, parent)
            drag.current = { ...p, crop }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            const p = pointFraction(e, e.currentTarget.parentElement!)
            move(
              drag.current.crop.x + p.x - drag.current.x,
              drag.current.crop.y + p.y - drag.current.y
            )
          }}
          onPointerUp={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.05 : 0.01
            const d: Record<string, [number, number]> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, -step],
              ArrowDown: [0, step],
            }
            if (e.key === "+" || e.key === "=") {
              e.preventDefault()
              resize(clamp(scale + 0.05, 0.2, 1))
            } else if (e.key === "-") {
              e.preventDefault()
              resize(clamp(scale - 0.05, 0.2, 1))
            } else if (d[e.key]) {
              e.preventDefault()
              move(crop.x + d[e.key][0], crop.y + d[e.key][1])
            }
          }}
        >
          <span className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="border border-white/30" />
            ))}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Label className="shrink-0">{labels.cropZoom}</Label>
        <Slider
          locale={locale ?? "en-US"}
          aria-label={labels.cropZoom}
          min={20}
          max={100}
          value={[Math.round(scale * 100)]}
          onValueChange={(v) =>
            resize((Array.isArray(v) ? v[0] : (v as number)) / 100)
          }
          className="flex-1"
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            const next = { ...crops }
            delete next[preset.id]
            onChange(next)
          }}
        >
          <XIcon /> {labels.resetCrop}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{labels.cropHint}</p>
      <div
        className="overflow-hidden rounded border bg-muted"
        style={{ aspectRatio: preset.ratio, maxWidth: "16rem" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.url}
          alt=""
          className="block max-w-none"
          style={{
            width: `${100 / crop.w}%`,
            marginLeft: `${(-crop.x / crop.w) * 100}%`,
            marginTop: `${((-crop.y / crop.w) * H * 100) / W}%`,
          }}
        />
      </div>
    </div>
  )
}

/**
 * The media library as a picker dialog for media fields: choose one or several files (or upload
 * new ones) and confirm.
 */
export function MediaPickerDialog({
  open,
  onOpenChange,
  media,
  folders,
  multiple = false,
  defaultSelected = [],
  onConfirm,
  onUpload,
  onChange,
  accept,
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  media: CmsMedia[]
  folders?: CmsFolder[]
  multiple?: boolean
  defaultSelected?: string[]
  onConfirm: (ids: string[]) => void
  onUpload?: React.ComponentProps<typeof MediaLibrary>["onUpload"]
  onChange?: (media: CmsMedia) => void
  accept?: string
  labels?: Partial<MediaLibraryLabels>
}) {
  const labels = { ...MEDIA_LIBRARY_LABELS, ...custom }
  const [selected, setSelected] = React.useState(defaultSelected)
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setSelected(defaultSelected)
        onOpenChange(next)
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{labels.pickerTitle}</DialogTitle>
          <DialogDescription>{labels.pickerDescription}</DialogDescription>
        </DialogHeader>
        <MediaLibrary
          media={media}
          folders={folders}
          selection={multiple ? "multiple" : "single"}
          selected={selected}
          onSelectedChange={setSelected}
          onUpload={onUpload}
          onChange={onChange}
          accept={accept}
          labels={custom}
          className="min-h-96"
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {labels.cancel}
          </Button>
          <Button
            disabled={!selected.length}
            onClick={() => {
              onConfirm(selected)
              onOpenChange(false)
            }}
          >
            {labels.choose}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
