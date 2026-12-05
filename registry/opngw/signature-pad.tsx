"use client"

import {
  ImageUpIcon,
  PenLineIcon,
  TypeIcon,
  Undo2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import type { SignatureImage } from "@/components/opngw/signed-pdf"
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** Arrow keys move the checked option of a radio group (selection follows focus). */
function radioArrows(event: React.KeyboardEvent<HTMLElement>) {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  }
  const step = steps[event.key]
  if (!step) return
  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      '[role="radio"]:not(:disabled)'
    )
  )
  const index = radios.indexOf(document.activeElement as HTMLElement)
  if (index < 0) return
  event.preventDefault()
  const next = radios[(index + step + radios.length) % radios.length]
  next.focus()
  next.click()
}

/** The texts of the signature pad; `{n}` is filled in. */
export interface SignaturePadLabels {
  draw: string
  type: string
  upload: string
  modes: string
  canvas: string
  canvasInitials: string
  drawHint: string
  undo: string
  clear: string
  color: string
  name: string
  initials: string
  style: string
  nameSample: string
  initialsSample: string
  styleOption: string
  choose: string
  uploadHint: string
  removeBackground: string
  threshold: string
  adopt: string
  adoptInitials: string
  adoptStamp: string
  cancel: string
  legal: string
}

export const SIGNATURE_PAD_LABELS: SignaturePadLabels = {
  draw: "Draw",
  type: "Type",
  upload: "Upload",
  modes: "How to sign",
  canvas: "Signature drawing area",
  canvasInitials: "Initials drawing area",
  drawHint:
    "Draw with a mouse, a finger or a pen. Prefer the keyboard? Use Type.",
  undo: "Undo stroke",
  clear: "Clear",
  color: "Ink colour",
  name: "Full name",
  initials: "Initials",
  style: "Style",
  nameSample: "Your name",
  initialsSample: "AB",
  styleOption: "Style {n}",
  choose: "Choose an image",
  uploadHint: "PNG or JPEG of your signature on white paper.",
  removeBackground: "Remove the background",
  threshold: "Background threshold",
  adopt: "Adopt and sign",
  adoptInitials: "Adopt initials",
  adoptStamp: "Use image",
  cancel: "Cancel",
  legal:
    "By adopting, you agree that this mark is your electronic signature or initials, as legally binding as a handwritten one.",
}

/**
 * Handwriting-like font stacks for typed signatures. Registry items cannot load fonts, so these
 * fall back through common system fonts (macOS, Windows) to `cursive`; pass your own families
 * (e.g. from next/font) via `fonts` for the same look everywhere.
 */
export const SIGNATURE_FONTS = [
  "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', cursive",
  "'Bradley Hand', 'Ink Free', 'Segoe Print', cursive",
  "'Savoye LET', 'Lucida Handwriting', 'Apple Chancery', cursive",
  "'Noteworthy', 'Comic Sans MS', 'Chalkboard SE', cursive",
]

/** Ink colours; the paper is always white. */
export const SIGNATURE_COLORS = [
  { value: "#111827", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#065f46", label: "Green" },
]

export type SignaturePadMode = "draw" | "type" | "upload"

interface Point {
  x: number
  y: number
  /** Line width at this point. */
  w: number
}

interface Stroke {
  color: string
  points: Point[]
}

/** Draws strokes smoothly: quadratic curves through the midpoints, width varying per segment. */
function paint(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  scale = 1,
  dx = 0,
  dy = 0
) {
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  for (const stroke of strokes) {
    const p = stroke.points.map((pt) => ({
      x: (pt.x + dx) * scale,
      y: (pt.y + dy) * scale,
      w: pt.w * scale,
    }))
    ctx.strokeStyle = stroke.color
    ctx.fillStyle = stroke.color
    if (p.length === 1) {
      ctx.beginPath()
      ctx.arc(p[0].x, p[0].y, p[0].w / 2, 0, Math.PI * 2)
      ctx.fill()
      continue
    }
    for (let i = 1; i < p.length; i++) {
      const a = i > 1 ? mid(p[i - 2], p[i - 1]) : p[0]
      const b = mid(p[i - 1], p[i])
      const end = i === p.length - 1 ? p[i] : b
      ctx.beginPath()
      ctx.lineWidth = (p[i - 1].w + p[i].w) / 2
      ctx.moveTo(a.x, a.y)
      ctx.quadraticCurveTo(p[i - 1].x, p[i - 1].y, end.x, end.y)
      ctx.stroke()
    }
  }
}

function mid(a: { x: number; y: number }, b: { x: number; y: number }) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

const round = (n: number) => Math.round(n * 10) / 10

/** SVG path data of the strokes' centre lines, same curves as `paint`. */
function svgPath(strokes: Stroke[], scale: number, dx: number, dy: number) {
  return strokes
    .map((stroke) => {
      const p = stroke.points.map((pt) => ({
        x: round((pt.x + dx) * scale),
        y: round((pt.y + dy) * scale),
      }))
      if (p.length === 1) return `M${p[0].x} ${p[0].y}h0`
      let d = `M${p[0].x} ${p[0].y}`
      for (let i = 1; i < p.length; i++) {
        const end = i === p.length - 1 ? p[i] : mid(p[i - 1], p[i])
        d += `Q${p[i - 1].x} ${p[i - 1].y} ${round(end.x)} ${round(end.y)}`
      }
      return d
    })
    .join("")
}

/** Crops a canvas to its non-transparent pixels plus `pad`. */
function trim(source: HTMLCanvasElement, pad = 6): HTMLCanvasElement | null {
  const ctx = source.getContext("2d")
  if (!ctx) return null
  const { width, height } = source
  const data = ctx.getImageData(0, 0, width, height).data
  let x0 = width
  let y0 = height
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) return null
  x0 = Math.max(0, x0 - pad)
  y0 = Math.max(0, y0 - pad)
  x1 = Math.min(width - 1, x1 + pad)
  y1 = Math.min(height - 1, y1 + pad)
  const out = document.createElement("canvas")
  out.width = x1 - x0 + 1
  out.height = y1 - y0 + 1
  out.getContext("2d")?.drawImage(source, -x0, -y0)
  return out
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 3)
}

/**
 * Adopting a signature, initials or a seal image, like the "adopt your signature" step of DocuSign
 * or Adobe Sign.
 *
 * - **Draw**: pointer events with coalesced points, curves through midpoints, a width that follows
 *   pen pressure (or slows and thickens like ink for mouse and touch), undo, clear and ink colour.
 * - **Type**: the name (or initials) in handwriting-like font families from `fonts`; this is the
 *   keyboard path, as a radio group of styles.
 * - **Upload**: an image whose light background is made transparent below a threshold.
 *
 * `onAdopt` receives a trimmed PNG data URL with a transparent background, its pixel size and,
 * for drawings, SVG path data of the strokes.
 */
export function SignaturePad({
  variant = "signature",
  name = "",
  modes = ["draw", "type", "upload"],
  defaultMode,
  fonts = SIGNATURE_FONTS,
  colors = SIGNATURE_COLORS,
  defaultThreshold = 200,
  onAdopt,
  onCancel,
  labels: custom,
  className,
}: {
  /** Initials use a smaller pad and default to the initials of `name`. */
  variant?: "signature" | "initials" | "stamp"
  /** The signer's name, the default text of Type. */
  name?: string
  modes?: SignaturePadMode[]
  defaultMode?: SignaturePadMode
  /** CSS font families of Type, in order. */
  fonts?: string[]
  colors?: { value: string; label: string }[]
  /** Luminance (0–255) above which an uploaded pixel becomes transparent. */
  defaultThreshold?: number
  onAdopt: (image: SignatureImage) => void
  onCancel?: () => void
  labels?: Partial<SignaturePadLabels>
  className?: string
}) {
  const labels = { ...SIGNATURE_PAD_LABELS, ...custom }
  const initials = variant === "initials"
  const uid = React.useId()
  const [mode, setMode] = React.useState<SignaturePadMode>(
    defaultMode ?? modes[0] ?? "draw"
  )
  const [color, setColor] = React.useState(colors[0]?.value ?? "#111827")

  // Draw
  const [strokes, setStrokes] = React.useState<Stroke[]>([])
  const strokesRef = React.useRef<Stroke[]>([])
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const current = React.useRef<{
    stroke: Stroke
    last: { x: number; y: number; t: number }
  } | null>(null)

  const redraw = (list: Stroke[]) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const pixels =
      canvas.width / Math.max(1, canvas.getBoundingClientRect().width)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    paint(ctx, list, pixels)
  }
  const commit = (list: Stroke[]) => {
    strokesRef.current = list
    setStrokes(list)
    redraw(list)
  }

  const attachCanvas = React.useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
    if (!canvas) return
    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect()
      const pixels = Math.min(window.devicePixelRatio || 1, 3)
      canvas.width = Math.round(rect.width * pixels)
      canvas.height = Math.round(rect.height * pixels)
      const ctx = canvas.getContext("2d")
      if (ctx) paint(ctx, strokesRef.current, pixels)
    })
    resize.observe(canvas)
    return () => {
      resize.disconnect()
      canvasRef.current = null
    }
  }, [])

  const base = initials ? 2.2 : 2.6
  const point = (
    event: {
      clientX: number
      clientY: number
      pressure: number
      pointerType: string
      timeStamp: number
    },
    rect: DOMRect,
    previous?: { x: number; y: number; t: number; w: number }
  ): Point & { t: number } => {
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const t = event.timeStamp
    let w: number
    if (event.pointerType === "pen" && event.pressure > 0) {
      w = base * (0.35 + event.pressure * 1.3)
    } else if (previous) {
      const speed =
        Math.hypot(x - previous.x, y - previous.y) / Math.max(1, t - previous.t)
      const target = Math.max(
        base * 0.45,
        Math.min(base * 1.4, base * (1.5 - speed * 0.6))
      )
      w = previous.w * 0.6 + target * 0.4
    } else {
      w = base
    }
    return { x, y, w, t }
  }

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.getBoundingClientRect()
    const p = point(event, rect)
    current.current = {
      stroke: { color, points: [{ x: p.x, y: p.y, w: p.w }] },
      last: p,
    }
    redraw([...strokesRef.current, current.current.stroke])
  }
  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const active = current.current
    if (!active) return
    const rect = event.currentTarget.getBoundingClientRect()
    const events = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const e of events.length ? events : [event.nativeEvent]) {
      const prev = active.stroke.points[active.stroke.points.length - 1]
      const p = point(e, rect, { ...active.last, w: prev.w })
      if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1.2) continue
      active.stroke.points.push({ x: p.x, y: p.y, w: p.w })
      active.last = p
    }
    redraw([...strokesRef.current, active.stroke])
  }
  const onPointerUp = () => {
    const active = current.current
    if (!active) return
    current.current = null
    commit([...strokesRef.current, active.stroke])
  }

  // Type
  const [text, setText] = React.useState(initials ? initialsOf(name) : name)
  const [font, setFont] = React.useState(0)

  // Upload
  const [upload, setUpload] = React.useState<{
    bitmap: ImageBitmap
    preview: string | null
  } | null>(null)
  const [threshold, setThreshold] = React.useState(defaultThreshold)
  const [removeBackground, setRemoveBackground] = React.useState(true)

  const processUpload = (
    bitmap: ImageBitmap,
    limit: number,
    remove: boolean
  ): HTMLCanvasElement | null => {
    const scale = Math.min(1, 1000 / bitmap.width, 500 / bitmap.height)
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    if (remove) {
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const d = image.data
      for (let i = 0; i < d.length; i += 4) {
        const luminance = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
        if (luminance >= limit) d[i + 3] = 0
        else if (luminance > limit - 40) {
          // Soften the edge of the ink.
          d[i + 3] = Math.round(d[i + 3] * ((limit - luminance) / 40))
        }
      }
      ctx.putImageData(image, 0, 0)
    }
    return trim(canvas, 2) ?? canvas
  }
  const refreshUpload = (
    bitmap: ImageBitmap,
    limit: number,
    remove: boolean
  ) => {
    const canvas = processUpload(bitmap, limit, remove)
    setUpload({ bitmap, preview: canvas?.toDataURL("image/png") ?? null })
  }

  const exportImage = async (): Promise<SignatureImage | null> => {
    if (mode === "draw") {
      const list = strokesRef.current
      if (!list.length) return null
      const all = list.flatMap((s) => s.points)
      const maxW = Math.max(...all.map((p) => p.w))
      const pad = maxW + 4
      const minX = Math.min(...all.map((p) => p.x)) - pad
      const minY = Math.min(...all.map((p) => p.y)) - pad
      const maxX = Math.max(...all.map((p) => p.x)) + pad
      const maxY = Math.max(...all.map((p) => p.y)) + pad
      const scale = 2
      const canvas = document.createElement("canvas")
      canvas.width = Math.ceil((maxX - minX) * scale)
      canvas.height = Math.ceil((maxY - minY) * scale)
      const ctx = canvas.getContext("2d")
      if (!ctx) return null
      paint(ctx, list, scale, -minX, -minY)
      return {
        kind: "drawn",
        dataUrl: canvas.toDataURL("image/png"),
        width: canvas.width,
        height: canvas.height,
        path: svgPath(list, scale, -minX, -minY),
      }
    }
    if (mode === "type") {
      const value = text.trim()
      if (!value) return null
      const family = fonts[font] ?? fonts[0] ?? "cursive"
      const size = 96
      await document.fonts?.load(`${size}px ${family}`, value).catch(() => [])
      const canvas = document.createElement("canvas")
      const measure = canvas.getContext("2d")
      if (!measure) return null
      measure.font = `${size}px ${family}`
      const width = Math.ceil(measure.measureText(value).width + size)
      canvas.width = width
      canvas.height = Math.ceil(size * 1.8)
      const ctx = canvas.getContext("2d")
      if (!ctx) return null
      ctx.font = `${size}px ${family}`
      ctx.fillStyle = color
      ctx.textBaseline = "middle"
      ctx.fillText(value, size / 2, canvas.height / 2)
      const trimmed = trim(canvas, 8) ?? canvas
      return {
        kind: "typed",
        dataUrl: trimmed.toDataURL("image/png"),
        width: trimmed.width,
        height: trimmed.height,
        text: value,
        font: family,
      }
    }
    if (!upload) return null
    const canvas = processUpload(upload.bitmap, threshold, removeBackground)
    if (!canvas) return null
    return {
      kind: "uploaded",
      dataUrl: canvas.toDataURL("image/png"),
      width: canvas.width,
      height: canvas.height,
    }
  }

  const ready =
    mode === "draw"
      ? strokes.length > 0
      : mode === "type"
        ? text.trim() !== ""
        : upload?.preview != null
  const [busy, setBusy] = React.useState(false)
  const adopt = async () => {
    setBusy(true)
    try {
      const image = await exportImage()
      if (image) onAdopt(image)
    } finally {
      setBusy(false)
    }
  }

  const padHeight = initials ? "h-32" : "h-40"
  const colorPicker = (
    <div
      role="radiogroup"
      aria-label={labels.color}
      className="flex items-center gap-1.5"
      onKeyDown={radioArrows}
    >
      {colors.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={color === option.value}
          tabIndex={color === option.value ? 0 : -1}
          aria-label={option.label}
          title={option.label}
          onClick={() => setColor(option.value)}
          className={cn(
            "size-5 rounded-full ring-offset-2 ring-offset-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            color === option.value && "ring-2 ring-foreground/60"
          )}
          style={{ background: option.value }}
        />
      ))}
    </div>
  )

  return (
    <div
      data-slot="signature-pad"
      className={cn("flex flex-col gap-3", className)}
    >
      <UnderlineTabs
        value={mode}
        onValueChange={(value) => setMode(value as SignaturePadMode)}
      >
        {modes.length > 1 && (
          <UnderlineTabsList aria-label={labels.modes}>
            {modes.includes("draw") && (
              <UnderlineTabsTrigger value="draw">
                <PenLineIcon aria-hidden /> {labels.draw}
              </UnderlineTabsTrigger>
            )}
            {modes.includes("type") && (
              <UnderlineTabsTrigger value="type">
                <TypeIcon aria-hidden /> {labels.type}
              </UnderlineTabsTrigger>
            )}
            {modes.includes("upload") && (
              <UnderlineTabsTrigger value="upload">
                <ImageUpIcon aria-hidden /> {labels.upload}
              </UnderlineTabsTrigger>
            )}
          </UnderlineTabsList>
        )}
        {modes.includes("draw") && (
          <UnderlineTabsContent value="draw" className="flex flex-col gap-2">
            <div
              className={cn(
                "relative overflow-hidden rounded-lg border bg-white",
                padHeight
              )}
            >
              <canvas
                ref={attachCanvas}
                role="img"
                aria-label={initials ? labels.canvasInitials : labels.canvas}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="absolute inset-0 size-full cursor-crosshair touch-none"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute right-6 bottom-8 left-6 border-b border-dashed border-slate-300"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {colorPicker}
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!strokes.length}
                  onClick={() => commit(strokes.slice(0, -1))}
                >
                  <Undo2Icon aria-hidden /> {labels.undo}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!strokes.length}
                  onClick={() => commit([])}
                >
                  <XIcon aria-hidden /> {labels.clear}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{labels.drawHint}</p>
          </UnderlineTabsContent>
        )}
        {modes.includes("type") && (
          <UnderlineTabsContent value="type" className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${uid}-text`}>
                {initials ? labels.initials : labels.name}
              </Label>
              <Input
                id={`${uid}-text`}
                value={text}
                maxLength={initials ? 4 : 80}
                autoComplete={initials ? "off" : "name"}
                onChange={(event) => setText(event.target.value)}
              />
            </div>
            <div
              role="radiogroup"
              aria-label={labels.style}
              className="grid gap-2 sm:grid-cols-2"
              onKeyDown={(event) => {
                const step =
                  event.key === "ArrowDown" || event.key === "ArrowRight"
                    ? 1
                    : event.key === "ArrowUp" || event.key === "ArrowLeft"
                      ? -1
                      : 0
                if (!step) return
                event.preventDefault()
                const next = (font + step + fonts.length) % fonts.length
                setFont(next)
                const group = event.currentTarget
                group
                  .querySelectorAll<HTMLElement>('[role="radio"]')
                  [next]?.focus()
              }}
            >
              {fonts.map((family, i) => (
                <button
                  key={family}
                  type="button"
                  role="radio"
                  aria-checked={font === i}
                  aria-label={labels.styleOption.replace("{n}", String(i + 1))}
                  tabIndex={font === i ? 0 : -1}
                  onClick={() => setFont(i)}
                  className={cn(
                    "flex h-16 items-center overflow-hidden rounded-lg border bg-white px-3 text-left whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    font === i && "border-primary ring-2 ring-primary/30"
                  )}
                  style={{
                    fontFamily: family,
                    color,
                    fontSize: initials ? 30 : 26,
                  }}
                >
                  {text ||
                    (initials ? labels.initialsSample : labels.nameSample)}
                </button>
              ))}
            </div>
            {colorPicker}
          </UnderlineTabsContent>
        )}
        {modes.includes("upload") && (
          <UnderlineTabsContent value="upload" className="flex flex-col gap-3">
            <label
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-white p-3 text-center text-sm text-slate-600 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
                padHeight
              )}
            >
              {upload?.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={upload.preview}
                  alt=""
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <>
                  <ImageUpIcon aria-hidden className="size-6 text-slate-400" />
                  <span className="font-medium">{labels.choose}</span>
                  <span className="text-xs text-slate-500">
                    {labels.uploadHint}
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                aria-label={labels.choose}
                onChange={async (event) => {
                  const file = event.currentTarget.files?.[0]
                  if (!file) return
                  const bitmap = await createImageBitmap(file).catch(() => null)
                  if (bitmap) refreshUpload(bitmap, threshold, removeBackground)
                }}
              />
            </label>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor={`${uid}-remove`}>{labels.removeBackground}</Label>
              <Switch
                id={`${uid}-remove`}
                checked={removeBackground}
                onCheckedChange={(checked) => {
                  setRemoveBackground(checked)
                  if (upload) refreshUpload(upload.bitmap, threshold, checked)
                }}
              />
            </div>
            {removeBackground && (
              <div className="flex flex-col gap-2">
                <span id={`${uid}-threshold`} className="text-sm font-medium">
                  {labels.threshold}
                </span>
                <Slider
                  locale="en-US"
                  aria-labelledby={`${uid}-threshold`}
                  min={120}
                  max={250}
                  value={[threshold]}
                  onValueChange={(value) => {
                    const next = Array.isArray(value) ? value[0] : value
                    setThreshold(next)
                    if (upload)
                      refreshUpload(upload.bitmap, next, removeBackground)
                  }}
                />
              </div>
            )}
          </UnderlineTabsContent>
        )}
      </UnderlineTabs>
      {variant !== "stamp" && (
        <p className="text-xs text-muted-foreground">{labels.legal}</p>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {labels.cancel}
          </Button>
        )}
        <Button type="button" disabled={!ready || busy} onClick={adopt}>
          {variant === "initials"
            ? labels.adoptInitials
            : variant === "stamp"
              ? labels.adoptStamp
              : labels.adopt}
        </Button>
      </div>
    </div>
  )
}

/** `SignaturePad` in a dialog; closing or adopting closes it. */
export function SignaturePadDialog({
  open,
  onOpenChange,
  title,
  description,
  onAdopt,
  ...props
}: React.ComponentProps<typeof SignaturePad> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {open && (
          <SignaturePad
            {...props}
            onAdopt={(image) => {
              onAdopt(image)
              onOpenChange(false)
            }}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
