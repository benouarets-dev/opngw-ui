"use client"

import {
  CalendarClockIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTypeIcon,
  LinkIcon,
  PlusIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  downloadText,
  fill,
  largestSvg,
  serializeSvg,
  svgToPng,
  toCsv,
} from "@/components/opngw/chart-kit"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A file format of the export menu. */
export type ExportFormat = "png" | "svg" | "csv"

/** What an export produced: the format, a file name and the content (text or a PNG data URL). */
export interface ExportResult {
  format: ExportFormat
  fileName: string
  /** SVG or CSV text, or a `data:image/png` URL. */
  content: string
}

/** Who can open a share link. */
export type ShareAccess = "private" | "organization" | "public"

/** A scheduled report. */
export interface ReportSchedule {
  id: string
  name: string
  frequency: "daily" | "weekly" | "monthly"
  /** Weekday 0–6 (Sunday = 0) of weekly reports, day of month 1–28 of monthly ones. */
  day: number
  /** `HH:MM`, in `timeZone`. */
  time: string
  timeZone: string
  format: "pdf" | "png" | "csv"
  recipients: string[]
  enabled: boolean
}

/** The texts of export and share. */
export interface ExportShareLabels {
  trigger: string
  export: string
  formats: Record<ExportFormat, string>
  share: string
  shareLink: string
  embed: string
  schedule: string
  copy: string
  copied: string
  shareTitle: string
  shareDescription: string
  access: string
  accessOptions: Record<ShareAccess, string>
  includeFilters: string
  embedTitle: string
  embedDescription: string
  width: string
  height: string
  theme: string
  themes: Record<"auto" | "light" | "dark", string>
  hideTitle: string
  scheduleTitle: string
  scheduleDescription: string
  name: string
  frequency: string
  frequencies: Record<ReportSchedule["frequency"], string>
  day: string
  time: string
  fileFormat: string
  recipients: string
  recipientsHint: string
  enabled: string
  addSchedule: string
  remove: string
  done: string
  noSchedules: string
  /** Summary of a schedule: `{frequency}`, `{when}`, `{count}` recipients. */
  scheduleSummary: string
  /** Announced after an export: `{file}`. */
  exported: string
  failed: string
}

export const EXPORT_SHARE_LABELS: ExportShareLabels = {
  trigger: "Export and share",
  export: "Export",
  formats: { png: "PNG image", svg: "SVG vector", csv: "CSV data" },
  share: "Share",
  shareLink: "Share link…",
  embed: "Embed…",
  schedule: "Schedule report…",
  copy: "Copy",
  copied: "Copied",
  shareTitle: "Share link",
  shareDescription:
    "Anyone with access opens the dashboard with the same time range.",
  access: "Who can open it",
  accessOptions: {
    private: "Only me",
    organization: "Members of the organization",
    public: "Anyone with the link",
  },
  includeFilters: "Include the current filters",
  embedTitle: "Embed",
  embedDescription: "Paste the snippet into a web page or a wiki.",
  width: "Width",
  height: "Height",
  theme: "Theme",
  themes: { auto: "System", light: "Light", dark: "Dark" },
  hideTitle: "Hide the title",
  scheduleTitle: "Scheduled reports",
  scheduleDescription: "Send this dashboard by email on a schedule.",
  name: "Name",
  frequency: "Frequency",
  frequencies: { daily: "Daily", weekly: "Weekly", monthly: "Monthly" },
  day: "Day",
  time: "Time",
  fileFormat: "Format",
  recipients: "Recipients",
  recipientsHint: "Email addresses, separated by commas",
  enabled: "Active",
  addSchedule: "Add schedule",
  remove: "Remove",
  done: "Done",
  noSchedules: "No scheduled reports yet.",
  scheduleSummary: "{frequency} {when} · recipients: {count}",
  exported: "{file} exported",
  failed: "Export failed",
}

/** Copies text with a short "Copied" state on the button. */
function CopyField({
  value,
  label,
  labels,
  multiline,
}: {
  value: string
  label: string
  labels: ExportShareLabels
  multiline?: boolean
}) {
  const [copied, setCopied] = React.useState(false)
  const id = React.useId()
  const copy = () => {
    void navigator.clipboard?.writeText(value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="flex items-start gap-2">
        {multiline ? (
          <textarea
            id={id}
            readOnly
            value={value}
            rows={4}
            className="min-w-0 flex-1 resize-none rounded-md border bg-muted/40 p-2 font-mono text-xs"
            onFocus={(e) => e.currentTarget.select()}
          />
        ) : (
          <Input
            id={id}
            readOnly
            value={value}
            className="min-w-0 flex-1 font-mono text-xs"
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
        <Button variant="outline" size="sm" onClick={copy}>
          {copied ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <CopyIcon data-icon="inline-start" />
          )}
          {copied ? labels.copied : labels.copy}
        </Button>
      </div>
    </div>
  )
}

/**
 * The share-link dialog: who can open the link and whether the current filters go with it; the
 * link is built by `buildUrl` from these choices, so the application signs or stores it.
 */
export function ShareLinkDialog({
  open,
  onOpenChange,
  buildUrl,
  defaultAccess = "organization",
  accessOptions = ["private", "organization", "public"],
  onAccessChange,
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  buildUrl: (options: { access: ShareAccess; filters: boolean }) => string
  defaultAccess?: ShareAccess
  accessOptions?: ShareAccess[]
  onAccessChange?: (access: ShareAccess) => void
  labels?: Partial<ExportShareLabels>
}) {
  const labels = mergeLabels(custom)
  const [access, setAccess] = React.useState(defaultAccess)
  const [filters, setFilters] = React.useState(true)
  const id = React.useId()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{labels.shareTitle}</DialogTitle>
          <DialogDescription>{labels.shareDescription}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-access`}
              className="text-xs font-medium text-muted-foreground"
            >
              {labels.access}
            </label>
            <NativeSelect
              id={`${id}-access`}
              className="w-full"
              value={access}
              onChange={(e) => {
                setAccess(e.target.value as ShareAccess)
                onAccessChange?.(e.target.value as ShareAccess)
              }}
            >
              {accessOptions.map((a) => (
                <NativeSelectOption key={a} value={a}>
                  {labels.accessOptions[a]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <label className="flex items-center justify-between gap-2 text-sm">
            {labels.includeFilters}
            <Switch checked={filters} onCheckedChange={setFilters} />
          </label>
          <CopyField
            label={labels.shareLink.replace("…", "")}
            value={buildUrl({ access, filters })}
            labels={labels}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * The embed dialog: width, height, theme and title options build an `<iframe>` snippet around
 * the URL from `buildUrl`, ready to copy.
 */
export function EmbedDialog({
  open,
  onOpenChange,
  buildUrl,
  title = "Dashboard",
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  buildUrl: (options: {
    theme: "auto" | "light" | "dark"
    hideTitle: boolean
  }) => string
  /** The iframe's accessible title. */
  title?: string
  labels?: Partial<ExportShareLabels>
}) {
  const labels = mergeLabels(custom)
  const [width, setWidth] = React.useState("100%")
  const [height, setHeight] = React.useState("480")
  const [theme, setTheme] = React.useState<"auto" | "light" | "dark">("auto")
  const [hideTitle, setHideTitle] = React.useState(false)
  const id = React.useId()
  const url = buildUrl({ theme, hideTitle })
  const esc = (v: string) => v.replace(/"/g, "&quot;")
  const snippet = `<iframe src="${esc(url)}" title="${esc(title)}" width="${esc(width)}" height="${esc(height)}" style="border:0" loading="lazy"></iframe>`
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{labels.embedTitle}</DialogTitle>
          <DialogDescription>{labels.embedDescription}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-w`}
              className="text-xs font-medium text-muted-foreground"
            >
              {labels.width}
            </label>
            <Input
              id={`${id}-w`}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-h`}
              className="text-xs font-medium text-muted-foreground"
            >
              {labels.height}
            </label>
            <Input
              id={`${id}-h`}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${id}-t`}
              className="text-xs font-medium text-muted-foreground"
            >
              {labels.theme}
            </label>
            <NativeSelect
              id={`${id}-t`}
              className="w-full"
              value={theme}
              onChange={(e) =>
                setTheme(e.target.value as "auto" | "light" | "dark")
              }
            >
              {(["auto", "light", "dark"] as const).map((t) => (
                <NativeSelectOption key={t} value={t}>
                  {labels.themes[t]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
        <label className="flex items-center justify-between gap-2 text-sm">
          {labels.hideTitle}
          <Switch checked={hideTitle} onCheckedChange={setHideTitle} />
        </label>
        <CopyField
          label={labels.embedTitle}
          value={snippet}
          labels={labels}
          multiline
        />
      </DialogContent>
    </Dialog>
  )
}

/**
 * The settings of scheduled reports: a list of schedules (name, daily / weekly / monthly with day
 * and time, file format, recipients, active switch), added, edited and removed in place. Every
 * change goes to `onChange` with the full list (controlled).
 */
export function ScheduledReports({
  schedules,
  onChange,
  timeZone = "UTC",
  locale = "en-US",
  labels: custom,
  className,
}: {
  schedules: ReportSchedule[]
  onChange: (schedules: ReportSchedule[]) => void
  /** The time zone of new schedules. */
  timeZone?: string
  locale?: string
  labels?: Partial<ExportShareLabels>
  className?: string
}) {
  const labels = mergeLabels(custom)
  const id = React.useId()
  const weekday = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "long",
    timeZone: "UTC",
  })
  const ordinal = new Intl.PluralRules(locale ?? "en-US", { type: "ordinal" })
  const suffix: Record<string, string> = {
    one: "st",
    two: "nd",
    few: "rd",
    other: "th",
  }
  const dayName = (s: ReportSchedule, d = s.day) =>
    s.frequency === "weekly"
      ? weekday.format(Date.UTC(2023, 0, 1 + d))
      : `${d}${locale.startsWith("en") ? suffix[ordinal.select(d)] : "."}`
  const update = (i: number, patch: Partial<ReportSchedule>) =>
    onChange(schedules.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  return (
    <div
      data-slot="scheduled-reports"
      className={cn("flex flex-col gap-3", className)}
    >
      {schedules.length === 0 && (
        <p className="text-sm text-muted-foreground">{labels.noSchedules}</p>
      )}
      {schedules.map((s, i) => (
        <fieldset
          key={s.id}
          className="flex flex-col gap-3 rounded-md border p-3"
        >
          <legend className="sr-only">{s.name}</legend>
          <div className="flex items-center gap-2">
            <Input
              aria-label={labels.name}
              value={s.name}
              onChange={(e) => update(i, { name: e.target.value })}
              className="min-w-0 flex-1 font-medium"
            />
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              {labels.enabled}
              <Switch
                size="sm"
                checked={s.enabled}
                onCheckedChange={(enabled) => update(i, { enabled })}
              />
            </label>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${labels.remove}: ${s.name}`}
              onClick={() => onChange(schedules.filter((_, j) => j !== i))}
            >
              <Trash2Icon />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              {labels.frequency}
              <NativeSelect
                size="sm"
                className="w-full"
                value={s.frequency}
                onChange={(e) => {
                  const frequency = e.target
                    .value as ReportSchedule["frequency"]
                  update(i, {
                    frequency,
                    day: frequency === "weekly" ? 1 : 1,
                  })
                }}
              >
                {(["daily", "weekly", "monthly"] as const).map((f) => (
                  <NativeSelectOption key={f} value={f}>
                    {labels.frequencies[f]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              {labels.day}
              <NativeSelect
                size="sm"
                className="w-full"
                disabled={s.frequency === "daily"}
                value={s.day}
                onChange={(e) => update(i, { day: Number(e.target.value) })}
              >
                {(s.frequency === "weekly"
                  ? [1, 2, 3, 4, 5, 6, 0]
                  : Array.from({ length: 28 }, (_, d) => d + 1)
                ).map((d) => (
                  <NativeSelectOption key={d} value={d}>
                    {s.frequency === "daily" ? "–" : dayName(s, d)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              {labels.time}
              <Input
                type="time"
                className="h-7"
                value={s.time}
                onChange={(e) => update(i, { time: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
              {labels.fileFormat}
              <NativeSelect
                size="sm"
                className="w-full"
                value={s.format}
                onChange={(e) =>
                  update(i, {
                    format: e.target.value as ReportSchedule["format"],
                  })
                }
              >
                {(["pdf", "png", "csv"] as const).map((f) => (
                  <NativeSelectOption key={f} value={f}>
                    {f.toUpperCase()}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            {labels.recipients}
            <Input
              value={s.recipients.join(", ")}
              placeholder={labels.recipientsHint}
              aria-describedby={`${id}-${s.id}-hint`}
              onChange={(e) =>
                update(i, {
                  recipients: e.target.value
                    .split(",")
                    .map((r) => r.trim())
                    .filter(Boolean),
                })
              }
            />
          </label>
          <p
            id={`${id}-${s.id}-hint`}
            className="text-xs text-muted-foreground"
          >
            {fill(labels.scheduleSummary, {
              frequency: labels.frequencies[s.frequency],
              when: `${s.frequency === "daily" ? "" : `${dayName(s)} `}${s.time} ${s.timeZone}`,
              count: s.recipients.length,
            })}
          </p>
        </fieldset>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() =>
          onChange([
            ...schedules,
            {
              id: `${id}-${schedules.length + 1}`,
              name: `${labels.scheduleTitle} ${schedules.length + 1}`,
              frequency: "weekly",
              day: 1,
              time: "08:00",
              timeZone,
              format: "pdf",
              recipients: [],
              enabled: true,
            },
          ])
        }
      >
        <PlusIcon data-icon="inline-start" />
        {labels.addSchedule}
      </Button>
    </div>
  )
}

function mergeLabels(custom?: Partial<ExportShareLabels>): ExportShareLabels {
  return {
    ...EXPORT_SHARE_LABELS,
    ...custom,
    formats: { ...EXPORT_SHARE_LABELS.formats, ...custom?.formats },
    accessOptions: {
      ...EXPORT_SHARE_LABELS.accessOptions,
      ...custom?.accessOptions,
    },
    themes: { ...EXPORT_SHARE_LABELS.themes, ...custom?.themes },
    frequencies: { ...EXPORT_SHARE_LABELS.frequencies, ...custom?.frequencies },
  }
}

/**
 * Exports a chart in the browser: SVG (the first `<svg>` in `root`, colours resolved), PNG (that
 * SVG drawn on a canvas at 2×, on the card's background) or CSV (from `csv`). Returns the result
 * without saving it; `exportChart(...).then(r => r && downloadExport(r))` saves it.
 */
export async function exportChart(
  format: ExportFormat,
  {
    root,
    fileName,
    csv,
  }: {
    root: Element | null
    fileName: string
    csv?: {
      columns: { key: string; label: string }[]
      rows: Record<string, unknown>[]
    }
  }
): Promise<ExportResult | null> {
  if (format === "csv") {
    if (!csv) return null
    return {
      format,
      fileName: `${fileName}.csv`,
      content: toCsv(csv.columns, csv.rows),
    }
  }
  // The chart is the largest <svg> (icons in headers are small ones).
  const chart = largestSvg(root ?? null)
  const svg = serializeSvg(chart)
  if (!svg) return null
  if (format === "svg")
    return { format, fileName: `${fileName}.svg`, content: svg }
  const box = chart?.getBoundingClientRect()
  // The first opaque background up the tree, so dark mode exports stay dark.
  let background = "#ffffff"
  for (
    let node: Element | null = chart ?? null;
    node;
    node = node.parentElement
  ) {
    const color = getComputedStyle(node).backgroundColor
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") {
      background = color
      break
    }
  }
  const png = await svgToPng(
    svg,
    Math.round(box?.width ?? 600),
    Math.round(box?.height ?? 300),
    background
  )
  return { format, fileName: `${fileName}.png`, content: png }
}

/** Saves an export result as a file. */
export function downloadExport(result: ExportResult) {
  if (result.format === "png") {
    const link = document.createElement("a")
    link.href = result.content
    link.download = result.fileName
    link.click()
    return
  }
  downloadText(
    result.fileName,
    result.content,
    result.format === "svg"
      ? "image/svg+xml;charset=utf-8"
      : "text/csv;charset=utf-8"
  )
}

/**
 * The export and share menu of a dashboard or chart: PNG, SVG and CSV export (serialised in the
 * browser from the chart in `target`, or handed to `onExport` to do it on the server), a share
 * link, an embed snippet and scheduled reports, each in its own dialog. Pass `onExport` to
 * receive every export (return `false` to skip the download); `buildShareUrl`, `buildEmbedUrl`
 * and `schedules` / `onSchedulesChange` switch on the share, embed and schedule entries.
 */
export function ExportShareMenu({
  target,
  fileName = "chart",
  csv,
  formats = ["png", "svg", "csv"],
  onExport,
  buildShareUrl,
  buildEmbedUrl,
  embedTitle,
  schedules,
  onSchedulesChange,
  locale = "en-US",
  variant = "button",
  labels: custom,
  className,
}: {
  /** The element that holds the chart's `<svg>`; a ref or a getter. */
  target?: React.RefObject<Element | null> | (() => Element | null)
  fileName?: string
  /** The data for CSV export. */
  csv?: {
    columns: { key: string; label: string }[]
    rows: Record<string, unknown>[]
  }
  formats?: ExportFormat[]
  /** Receives each export; return `false` to skip the browser download. */
  onExport?: (result: ExportResult) => void | boolean | Promise<void | boolean>
  buildShareUrl?: (options: { access: ShareAccess; filters: boolean }) => string
  buildEmbedUrl?: (options: {
    theme: "auto" | "light" | "dark"
    hideTitle: boolean
  }) => string
  embedTitle?: string
  schedules?: ReportSchedule[]
  onSchedulesChange?: (schedules: ReportSchedule[]) => void
  locale?: string
  /** A labelled button or an icon button (inside a card header). */
  variant?: "button" | "icon"
  labels?: Partial<ExportShareLabels>
  className?: string
}) {
  const labels = mergeLabels(custom)
  const [dialog, setDialog] = React.useState<
    "share" | "embed" | "schedule" | null
  >(null)
  const [message, setMessage] = React.useState("")
  const root = () =>
    typeof target === "function" ? target() : (target?.current ?? null)
  const run = async (format: ExportFormat) => {
    try {
      const result = await exportChart(format, { root: root(), fileName, csv })
      if (!result) return setMessage(labels.failed)
      const keep = await onExport?.(result)
      if (keep !== false) downloadExport(result)
      setMessage(fill(labels.exported, { file: result.fileName }))
    } catch {
      setMessage(labels.failed)
    }
  }
  const available = formats.filter((f) => f !== "csv" || csv)
  const ICONS: Record<ExportFormat, React.ElementType> = {
    png: FileImageIcon,
    svg: FileTypeIcon,
    csv: FileSpreadsheetIcon,
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            variant === "icon" ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.trigger}
                className={className}
              />
            ) : (
              <Button variant="outline" size="sm" className={className} />
            )
          }
        >
          {variant === "icon" ? (
            <Share2Icon />
          ) : (
            <>
              <DownloadIcon data-icon="inline-start" />
              {labels.trigger}
            </>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{labels.export}</DropdownMenuLabel>
            {available.map((f) => {
              const Icon = ICONS[f]
              return (
                <DropdownMenuItem key={f} onClick={() => void run(f)}>
                  <Icon />
                  {labels.formats[f]}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
          {(buildShareUrl || buildEmbedUrl || onSchedulesChange) && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>{labels.share}</DropdownMenuLabel>
                {buildShareUrl && (
                  <DropdownMenuItem onClick={() => setDialog("share")}>
                    <LinkIcon />
                    {labels.shareLink}
                  </DropdownMenuItem>
                )}
                {buildEmbedUrl && (
                  <DropdownMenuItem onClick={() => setDialog("embed")}>
                    <CodeIcon />
                    {labels.embed}
                  </DropdownMenuItem>
                )}
                {onSchedulesChange && (
                  <DropdownMenuItem onClick={() => setDialog("schedule")}>
                    <CalendarClockIcon />
                    {labels.schedule}
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="sr-only" aria-live="polite">
        {message}
      </span>
      {buildShareUrl && (
        <ShareLinkDialog
          open={dialog === "share"}
          onOpenChange={(o) => setDialog(o ? "share" : null)}
          buildUrl={buildShareUrl}
          labels={custom}
        />
      )}
      {buildEmbedUrl && (
        <EmbedDialog
          open={dialog === "embed"}
          onOpenChange={(o) => setDialog(o ? "embed" : null)}
          buildUrl={buildEmbedUrl}
          title={embedTitle}
          labels={custom}
        />
      )}
      {onSchedulesChange && (
        <Dialog
          open={dialog === "schedule"}
          onOpenChange={(o) => setDialog(o ? "schedule" : null)}
        >
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>{labels.scheduleTitle}</DialogTitle>
              <DialogDescription>
                {labels.scheduleDescription}
              </DialogDescription>
            </DialogHeader>
            <ScheduledReports
              schedules={schedules ?? []}
              onChange={onSchedulesChange}
              locale={locale}
              labels={custom}
            />
            <DialogFooter>
              <Button onClick={() => setDialog(null)}>{labels.done}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
