"use client"

import {
  AlertTriangleIcon,
  CameraIcon,
  CheckIcon,
  CropIcon,
  FileUpIcon,
  RotateCcwIcon,
  RotateCwIcon,
  ScanLineIcon,
  Trash2Icon,
  VideoIcon,
} from "lucide-react"
import * as React from "react"

import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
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
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Types
 * ---------------------------------------------------------------------------------------------- */

/** The single-value fields a recogniser can return. */
export type ReceiptFieldKey =
  | "vendor"
  | "date"
  | "totalGross"
  | "net"
  | "invoiceNumber"
  | "iban"
  | "category"
  | "paymentMethod"

/** A recognised value and how sure the recogniser is (0 to 1). */
export interface RecognizedField {
  value: string
  confidence: number
}

/** The VAT amount of one rate. */
export interface RecognizedVat extends RecognizedField {
  rate: number
}

export type RecognizedFields = Partial<
  Record<ReceiptFieldKey, RecognizedField>
> & { vat?: RecognizedVat[] }

/**
 * Where a field was read: fractions (0 to 1) of the page as passed to `onRecognize`. `field` is a
 * `ReceiptFieldKey` or `vat:<rate>`; `page` counts from 0.
 */
export interface ReceiptBox {
  field: string
  page?: number
  x: number
  y: number
  width: number
  height: number
}

export interface ReceiptRecognition {
  fields: RecognizedFields
  boxes: ReceiptBox[]
}

/** What `onSave` gets: the reviewed values (strings as typed) and the cleaned-up page images. */
export interface SavedReceipt {
  id: string
  name: string
  /** The original file. */
  file: File
  values: {
    vendor: string
    date: string
    totalGross: string
    net: string
    vat: { rate: number; amount: string }[]
    invoiceNumber: string
    iban: string
    category: string
    paymentMethod: string
  }
  /** One PNG data URL per page: cropped, rotated and filtered. */
  images: string[]
}

export type ReceiptStatus =
  "uploading" | "recognising" | "review" | "done" | "failed"

type Point = [number, number]
/** Corners in fractions of the page: top left, top right, bottom right, bottom left. */
type Quad = [Point, Point, Point, Point]
type Filter = "original" | "grey" | "scan"

const FULL: Quad = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]

interface PageState {
  /** The page as loaded (raster data URL). */
  src: string
  width: number
  height: number
  quad: Quad
  rotation: 0 | 90 | 180 | 270
  /** The processed page. */
  out: string
}

interface QueueReceipt {
  id: string
  file: File
  name: string
  status: ReceiptStatus
  pages: PageState[]
  filter: Filter
  boxes: ReceiptBox[]
  values: Record<string, string>
  confidence: Record<string, number>
  vatRates: number[]
}

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the receipt scanner. `{rate}`, `{count}` and `{n}` are filled in. */
export interface ReceiptScannerLabels {
  drop: string
  dropHint: string
  chooseFiles: string
  takePhoto: string
  liveCamera: string
  cameraTitle: string
  cameraDescription: string
  capture: string
  cancel: string
  cameraFailed: string
  samples: string
  queue: string
  emptyQueue: string
  statuses: Record<ReceiptStatus, string>
  remove: string
  review: string
  noSelection: string
  page: string
  previousPage: string
  nextPage: string
  crop: string
  applyCrop: string
  resetCrop: string
  cropHint: string
  corner: string
  corners: [string, string, string, string]
  rotateLeft: string
  rotateRight: string
  filter: string
  filters: Record<Filter, string>
  fields: Record<ReceiptFieldKey, string>
  vatAtRate: string
  lowConfidence: string
  confidence: string
  showOnReceipt: string
  save: string
  saving: string
  saved: string
  recognitionFailed: string
  retry: string
  image: string
}

export const RECEIPT_SCANNER_LABELS: ReceiptScannerLabels = {
  drop: "Drop receipts here",
  dropHint: "Images or PDFs, several at once.",
  chooseFiles: "Choose files",
  takePhoto: "Take photo",
  liveCamera: "Live camera",
  cameraTitle: "Scan with the camera",
  cameraDescription: "Hold the receipt flat inside the frame, then capture.",
  capture: "Capture",
  cancel: "Cancel",
  cameraFailed: "The camera could not be started.",
  samples: "Try a sample:",
  queue: "Receipts",
  emptyQueue: "No receipts yet.",
  statuses: {
    uploading: "Uploading",
    recognising: "Recognising",
    review: "Needs review",
    done: "Done",
    failed: "Failed",
  },
  remove: "Remove {name}",
  review: "Review",
  noSelection: "Add a receipt or pick one from the list.",
  page: "Page {n} of {count}",
  previousPage: "Previous page",
  nextPage: "Next page",
  crop: "Crop",
  applyCrop: "Apply crop",
  resetCrop: "Reset",
  cropHint:
    "Drag the four corners onto the receipt's edges (or focus a corner and use the arrow keys).",
  corner: "Corner",
  corners: ["Top left", "Top right", "Bottom right", "Bottom left"],
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  filter: "Filter",
  filters: { original: "Original", grey: "Greyscale", scan: "Scan" },
  fields: {
    vendor: "Vendor",
    date: "Date",
    totalGross: "Total (gross)",
    net: "Net",
    invoiceNumber: "Invoice number",
    iban: "IBAN",
    category: "Category",
    paymentMethod: "Payment method",
  },
  vatAtRate: "VAT {rate} %",
  lowConfidence: "Please check",
  confidence: "Confidence {n} %",
  showOnReceipt: "Show {field} on the receipt",
  save: "Save receipt",
  saving: "Saving…",
  saved: "Saved",
  recognitionFailed: "The receipt could not be read.",
  retry: "Try again",
  image: "{name}, page {n}",
}

export const DEFAULT_RECEIPT_CATEGORIES: SelectOption[] = [
  { value: "office", label: "Office supplies" },
  { value: "travel", label: "Travel" },
  { value: "meals", label: "Meals and entertainment" },
  { value: "fuel", label: "Fuel" },
  { value: "software", label: "Software and subscriptions" },
  { value: "telecom", label: "Phone and internet" },
  { value: "rent", label: "Rent" },
  { value: "other", label: "Other" },
]

export const DEFAULT_PAYMENT_METHODS: SelectOption[] = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "transfer", label: "Bank transfer" },
  { value: "direct-debit", label: "Direct debit" },
  { value: "paypal", label: "PayPal" },
]

const STATUS_TONES: Record<ReceiptStatus, Tone> = {
  uploading: "info",
  recognising: "info",
  review: "warning",
  done: "success",
  failed: "danger",
}

const TEXT_FIELDS: ReceiptFieldKey[] = [
  "vendor",
  "date",
  "invoiceNumber",
  "totalGross",
  "net",
  "iban",
]

/* ------------------------------------------------------------------------------------------------
 * Geometry and image processing
 * ---------------------------------------------------------------------------------------------- */

type Matrix = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
]

/** The projective map of the unit square onto `quad` (Heckbert). */
function squareToQuad(quad: Quad): Matrix {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad
  const sx = x0 - x1 + x2 - x3
  const sy = y0 - y1 + y2 - y3
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) {
    return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0, 1]
  }
  const dx1 = x1 - x2
  const dx2 = x3 - x2
  const dy1 = y1 - y2
  const dy2 = y3 - y2
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9
  const g = (sx * dy2 - dx2 * sy) / den
  const h = (dx1 * sy - sx * dy1) / den
  return [
    x1 - x0 + g * x1,
    x3 - x0 + h * x3,
    x0,
    y1 - y0 + g * y1,
    y3 - y0 + h * y3,
    y0,
    g,
    h,
    1,
  ]
}

function invert(m: Matrix): Matrix {
  const [a, b, c, d, e, f, g, h, i] = m
  const A = e * i - f * h
  const B = -(d * i - f * g)
  const C = d * h - e * g
  const det = a * A + b * B + c * C || 1e-12
  return [
    A / det,
    -(b * i - c * h) / det,
    (b * f - c * e) / det,
    B / det,
    (a * i - c * g) / det,
    -(a * f - c * d) / det,
    C / det,
    -(a * h - b * g) / det,
    (a * e - b * d) / det,
  ]
}

function apply(m: Matrix, [x, y]: Point): Point {
  const w = m[6] * x + m[7] * y + m[8]
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]
}

/** A point of the unit square after turning the page by `rotation` degrees clockwise. */
function rotatePoint([x, y]: Point, rotation: number): Point {
  if (rotation === 90) return [1 - y, x]
  if (rotation === 180) return [1 - x, 1 - y]
  if (rotation === 270) return [y, 1 - x]
  return [x, y]
}

/** A recognised box (fractions of the source page) on the processed page, or null if cut off. */
function mapBox(box: ReceiptBox, page: PageState) {
  const toSquare = invert(squareToQuad(page.quad))
  const corners: Point[] = [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x + box.width, box.y + box.height],
    [box.x, box.y + box.height],
  ].map((p) => rotatePoint(apply(toSquare, p as Point), page.rotation))
  const xs = corners.map((p) => p[0])
  const ys = corners.map((p) => p[1])
  const left = Math.max(0, Math.min(...xs))
  const top = Math.max(0, Math.min(...ys))
  const right = Math.min(1, Math.max(...xs))
  const bottom = Math.min(1, Math.max(...ys))
  if (right <= left || bottom <= top) return null
  return { left, top, width: right - left, height: bottom - top }
}

const MAX_SIDE = 1600

function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

/**
 * Warps the quad of the page onto a rectangle (inverse mapping with bilinear sampling), applies the
 * filter, then turns the result by the page's rotation; returns a PNG data URL.
 */
async function processPage(page: PageState, filter: Filter): Promise<string> {
  const image = await loadImage(page.src)
  const sw = page.width
  const sh = page.height
  const source = document.createElement("canvas")
  source.width = sw
  source.height = sh
  const sctx = source.getContext("2d", { willReadFrequently: true })!
  sctx.drawImage(image, 0, 0, sw, sh)
  const pixels = sctx.getImageData(0, 0, sw, sh).data

  const q = page.quad.map(([x, y]) => [x * sw, y * sh]) as Quad
  const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
  let w = Math.round(Math.max(dist(q[0], q[1]), dist(q[3], q[2])))
  let h = Math.round(Math.max(dist(q[0], q[3]), dist(q[1], q[2])))
  const shrink = Math.min(1, MAX_SIDE / Math.max(w, h))
  w = Math.max(1, Math.round(w * shrink))
  h = Math.max(1, Math.round(h * shrink))

  const target = document.createElement("canvas")
  target.width = w
  target.height = h
  const tctx = target.getContext("2d")!
  const out = tctx.createImageData(w, h)
  const data = out.data
  const m = squareToQuad(q)
  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / h
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w
      const z = m[6] * u + m[7] * v + m[8]
      const sx = Math.min(
        sw - 1.001,
        Math.max(0, (m[0] * u + m[1] * v + m[2]) / z - 0.5)
      )
      const sy = Math.min(
        sh - 1.001,
        Math.max(0, (m[3] * u + m[4] * v + m[5]) / z - 0.5)
      )
      const x0 = sx | 0
      const y0 = sy | 0
      const fx = sx - x0
      const fy = sy - y0
      const p00 = (y0 * sw + x0) * 4
      const p10 = p00 + 4
      const p01 = p00 + sw * 4
      const p11 = p01 + 4
      const o = (j * w + i) * 4
      for (let k = 0; k < 3; k++) {
        const top = pixels[p00 + k] * (1 - fx) + pixels[p10 + k] * fx
        const bottom = pixels[p01 + k] * (1 - fx) + pixels[p11 + k] * fx
        data[o + k] = top * (1 - fy) + bottom * fy
      }
      data[o + 3] = 255
    }
  }
  if (filter !== "original") {
    for (let o = 0; o < data.length; o += 4) {
      let l = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]
      if (filter === "scan") {
        // Paper to white, ink to black: levels 70..200 stretched, then a soft S-curve.
        l = Math.min(1, Math.max(0, (l - 70) / 130))
        l = l * l * (3 - 2 * l) * 255
      }
      data[o] = data[o + 1] = data[o + 2] = l
    }
  }
  tctx.putImageData(out, 0, 0)
  if (page.rotation === 0) return target.toDataURL("image/png")
  const turned = document.createElement("canvas")
  const sideways = page.rotation === 90 || page.rotation === 270
  turned.width = sideways ? h : w
  turned.height = sideways ? w : h
  const rctx = turned.getContext("2d")!
  rctx.translate(turned.width / 2, turned.height / 2)
  rctx.rotate((page.rotation * Math.PI) / 180)
  rctx.drawImage(target, -w / 2, -h / 2)
  return turned.toDataURL("image/png")
}

/** Rasterises an image or every page of a PDF (at most `maxPages`). */
async function loadPages(
  file: File,
  maxPages: number,
  workerSrc?: string
): Promise<PageState[]> {
  const raster = (canvas: HTMLCanvasElement): PageState => {
    const src = canvas.toDataURL("image/jpeg", 0.92)
    return {
      src,
      width: canvas.width,
      height: canvas.height,
      quad: FULL,
      rotation: 0,
      out: src,
    }
  }
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist")
    GlobalWorkerOptions.workerSrc =
      workerSrc ??
      new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()
    const task = getDocument({ data: await file.arrayBuffer() })
    const pdf = await task.promise
    const pages: PageState[] = []
    try {
      for (let n = 1; n <= Math.min(pdf.numPages, maxPages); n++) {
        const page = await pdf.getPage(n)
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({
          scale: MAX_SIDE / Math.max(base.width, base.height),
        })
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(viewport.width)
        canvas.height = Math.round(viewport.height)
        await page.render({ canvas, viewport }).promise
        pages.push(raster(canvas))
      }
    } finally {
      void task.destroy()
    }
    return pages
  }
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(image.naturalWidth || 1, image.naturalHeight || 1)
    )
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round((image.naturalWidth || 800) * scale))
    canvas.height = Math.max(
      1,
      Math.round((image.naturalHeight || 1100) * scale)
    )
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return [raster(canvas)]
  } finally {
    URL.revokeObjectURL(url)
  }
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)
}

const subscribeNever = () => () => {}

/* ------------------------------------------------------------------------------------------------
 * Scanner
 * ---------------------------------------------------------------------------------------------- */

export interface ReceiptScannerProps {
  /** Reads a receipt: the fields with their confidence and where they were found. */
  onRecognize: (file: File) => Promise<ReceiptRecognition>
  /** Stores the original file first (status “Uploading”). */
  onUpload?: (file: File) => Promise<void>
  /** Books a reviewed receipt; it is then marked done. */
  onSave?: (receipt: SavedReceipt) => void | Promise<void>
  categories?: SelectOption[]
  paymentMethods?: SelectOption[]
  /** Fields below this confidence are marked for review. */
  confidenceThreshold?: number
  /** The file input's `accept`. */
  accept?: string
  /** PDF pages beyond this are ignored. */
  maxPages?: number
  /** Buttons that load sample files (e.g. for onboarding or demos). */
  samples?: { label: string; url: string; name?: string }[]
  /** The pdf.js worker used to rasterise PDFs. */
  workerSrc?: string
  labels?: Partial<
    Omit<ReceiptScannerLabels, "statuses" | "filters" | "fields">
  > & {
    statuses?: Partial<ReceiptScannerLabels["statuses"]>
    filters?: Partial<ReceiptScannerLabels["filters"]>
    fields?: Partial<ReceiptScannerLabels["fields"]>
  }
  className?: string
}

/**
 * Captures receipts like a scanner app: drop or pick images and PDFs (several pages), take a photo
 * (`capture="environment"`) or use the live camera. Each receipt runs through a queue — uploading,
 * recognising (`onRecognize`), needs review, done. In review the page shows with boxes on the
 * recognised fields (clicking a box focuses its field, focusing a field highlights its box); the
 * form beside it marks fields of low confidence. Pages can be cropped with four corner handles
 * (a perspective correction), rotated and turned into a high-contrast “scan”; the boxes follow.
 * Save hands the values and the cleaned-up images to `onSave`.
 */
export function ReceiptScanner({
  onRecognize,
  onUpload,
  onSave,
  categories = DEFAULT_RECEIPT_CATEGORIES,
  paymentMethods = DEFAULT_PAYMENT_METHODS,
  confidenceThreshold = 0.8,
  accept = "image/*,application/pdf",
  maxPages = 10,
  samples,
  workerSrc,
  labels: custom,
  className,
}: ReceiptScannerProps) {
  const labels: ReceiptScannerLabels = {
    ...RECEIPT_SCANNER_LABELS,
    ...custom,
    statuses: { ...RECEIPT_SCANNER_LABELS.statuses, ...custom?.statuses },
    filters: { ...RECEIPT_SCANNER_LABELS.filters, ...custom?.filters },
    fields: { ...RECEIPT_SCANNER_LABELS.fields, ...custom?.fields },
  }
  const [receipts, setReceipts] = React.useState<QueueReceipt[]>([])
  const [selected, setSelected] = React.useState<string>()
  const [over, setOver] = React.useState(false)
  const [camera, setCamera] = React.useState(false)
  const liveCamera = React.useSyncExternalStore(
    subscribeNever,
    () => !!navigator.mediaDevices?.getUserMedia,
    () => false
  )
  const id = React.useId()

  const patch = (
    receiptId: string,
    changes:
      Partial<QueueReceipt> | ((receipt: QueueReceipt) => Partial<QueueReceipt>)
  ) =>
    setReceipts((all) =>
      all.map((r) =>
        r.id === receiptId
          ? { ...r, ...(typeof changes === "function" ? changes(r) : changes) }
          : r
      )
    )

  async function recognise(receiptId: string, file: File) {
    patch(receiptId, { status: "recognising" })
    try {
      const result = await onRecognize(file)
      const values: Record<string, string> = {}
      const confidence: Record<string, number> = {}
      for (const [key, field] of Object.entries(result.fields)) {
        if (key === "vat" || !field || Array.isArray(field)) continue
        values[key] = field.value
        confidence[key] = field.confidence
      }
      const vatRates: number[] = []
      for (const vat of result.fields.vat ?? []) {
        values[`vat:${vat.rate}`] = vat.value
        confidence[`vat:${vat.rate}`] = vat.confidence
        vatRates.push(vat.rate)
      }
      if (
        values.category &&
        !categories.some((c) => c.value === values.category)
      ) {
        const match = categories.find(
          (c) => c.label.toLowerCase() === values.category.toLowerCase()
        )
        if (match) values.category = match.value
      }
      if (values.paymentMethod) {
        const match = paymentMethods.find(
          (m) =>
            m.value === values.paymentMethod ||
            m.label.toLowerCase() === values.paymentMethod.toLowerCase()
        )
        if (match) values.paymentMethod = match.value
      }
      patch(receiptId, {
        status: "review",
        boxes: result.boxes,
        values,
        confidence,
        vatRates,
      })
    } catch {
      patch(receiptId, { status: "failed" })
    }
  }

  async function add(files: File[]) {
    const list = files.filter(
      (f) => f.type.startsWith("image/") || /pdf$/i.test(f.type || f.name)
    )
    if (list.length === 0) return
    const added: QueueReceipt[] = list.map((file) => ({
      id: newId(),
      file,
      name: file.name,
      status: "uploading",
      pages: [],
      filter: "original",
      boxes: [],
      values: {},
      confidence: {},
      vatRates: [],
    }))
    setReceipts((all) => [...all, ...added])
    setSelected((current) => current ?? added[0].id)
    await Promise.all(
      added.map(async (receipt) => {
        try {
          const [pages] = await Promise.all([
            loadPages(receipt.file, maxPages, workerSrc),
            onUpload?.(receipt.file),
          ])
          patch(receipt.id, { pages })
        } catch {
          patch(receipt.id, { status: "failed" })
          return
        }
        await recognise(receipt.id, receipt.file)
      })
    )
  }

  async function addSample(sample: { url: string; name?: string }) {
    const response = await fetch(sample.url)
    const blob = await response.blob()
    const name = sample.name ?? sample.url.split("/").pop() ?? "receipt"
    void add([new File([blob], name, { type: blob.type })])
  }

  function remove(receiptId: string) {
    setReceipts((all) => all.filter((r) => r.id !== receiptId))
    if (selected === receiptId) setSelected(undefined)
  }

  const current = receipts.find((r) => r.id === selected)

  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          void add([...event.dataTransfer.files])
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
          over && "border-primary bg-primary/5"
        )}
      >
        <FileUpIcon className="size-6 text-muted-foreground" aria-hidden />
        <div>
          <p className="text-sm font-medium">{labels.drop}</p>
          <p className="text-xs text-muted-foreground">{labels.dropHint}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<label />}
            nativeButton={false}
          >
            <FileUpIcon /> {labels.chooseFiles}
            <input
              type="file"
              multiple
              accept={accept}
              className="sr-only"
              onChange={(event) => {
                const files = [...(event.target.files ?? [])]
                event.target.value = ""
                void add(files)
              }}
            />
          </Button>
          <Button
            variant="outline"
            size="sm"
            render={<label />}
            nativeButton={false}
          >
            <CameraIcon /> {labels.takePhoto}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(event) => {
                const files = [...(event.target.files ?? [])]
                event.target.value = ""
                void add(files)
              }}
            />
          </Button>
          {liveCamera && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCamera(true)}
            >
              <VideoIcon /> {labels.liveCamera}
            </Button>
          )}
        </div>
        {samples && samples.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
            {labels.samples}
            {samples.map((sample) => (
              <Button
                key={sample.url}
                type="button"
                variant="link"
                size="xs"
                onClick={() => void addSample(sample)}
              >
                {sample.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <section aria-labelledby={`${id}-queue`} className="min-w-0">
          <h3 id={`${id}-queue`} className="mb-2 text-sm font-semibold">
            {labels.queue}{" "}
            <span className="font-normal text-muted-foreground">
              {receipts.length}
            </span>
          </h3>
          {receipts.length === 0 ? (
            <p className="rounded-lg border px-3 py-6 text-center text-sm text-muted-foreground">
              {labels.emptyQueue}
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {receipts.map((receipt) => {
                const busy =
                  receipt.status === "uploading" ||
                  receipt.status === "recognising"
                return (
                  <li key={receipt.id} className="relative">
                    <button
                      type="button"
                      aria-current={receipt.id === selected || undefined}
                      onClick={() => setSelected(receipt.id)}
                      className="flex w-full items-center gap-3 rounded-lg border p-2 pr-9 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring aria-[current]:border-primary aria-[current]:bg-muted/60"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded bg-white">
                        {receipt.pages[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={receipt.pages[0].out}
                            alt=""
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Spinner className="size-4 text-neutral-400" />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-sm font-medium">
                          {receipt.values.vendor || receipt.name}
                        </span>
                        <StatusBadge
                          tone={STATUS_TONES[receipt.status]}
                          pulse={busy}
                          className="w-fit"
                        >
                          {labels.statuses[receipt.status]}
                        </StatusBadge>
                      </span>
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      className="absolute top-2 right-2"
                      aria-label={labels.remove.replace("{name}", receipt.name)}
                      onClick={() => remove(receipt.id)}
                    >
                      <Trash2Icon />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {current ? (
          <ReceiptReview
            key={current.id}
            receipt={current}
            labels={labels}
            categories={categories}
            paymentMethods={paymentMethods}
            threshold={confidenceThreshold}
            onChange={(changes) => patch(current.id, changes)}
            onRetry={() => void recognise(current.id, current.file)}
            onSave={
              onSave
                ? async (saved) => {
                    await onSave(saved)
                    patch(current.id, { status: "done" })
                    const next = receipts.find(
                      (r) => r.id !== current.id && r.status === "review"
                    )
                    if (next) setSelected(next.id)
                  }
                : undefined
            }
          />
        ) : (
          <div className="flex min-h-64 items-center justify-center rounded-lg border text-sm text-muted-foreground">
            {labels.noSelection}
          </div>
        )}
      </div>

      <Dialog open={camera} onOpenChange={setCamera}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{labels.cameraTitle}</DialogTitle>
            <DialogDescription>{labels.cameraDescription}</DialogDescription>
          </DialogHeader>
          {camera && (
            <LiveCamera
              labels={labels}
              onCapture={(file) => {
                setCamera(false)
                void add([file])
              }}
              onCancel={() => setCamera(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Live camera
 * ---------------------------------------------------------------------------------------------- */

function LiveCamera({
  labels,
  onCapture,
  onCancel,
}: {
  labels: ReceiptScannerLabels
  onCapture: (file: File) => void
  onCancel: () => void
}) {
  const video = React.useRef<HTMLVideoElement | null>(null)
  const [state, setState] = React.useState<"starting" | "live" | "failed">(
    "starting"
  )

  /** Starts the stream when the video mounts and stops it when it leaves. */
  const attach = React.useCallback((element: HTMLVideoElement | null) => {
    video.current = element
    if (!element) return
    let stream: MediaStream | undefined
    let gone = false
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
        audio: false,
      })
      .then((media) => {
        if (gone) {
          media.getTracks().forEach((t) => t.stop())
          return
        }
        stream = media
        element.srcObject = media
        return element.play().then(() => setState("live"))
      })
      .catch(() => setState("failed"))
    return () => {
      gone = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  function capture() {
    const element = video.current
    if (!element || !element.videoWidth) return
    const canvas = document.createElement("canvas")
    canvas.width = element.videoWidth
    canvas.height = element.videoHeight
    canvas.getContext("2d")?.drawImage(element, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (blob)
          onCapture(
            new File([blob], `receipt-${Date.now()}.jpg`, {
              type: "image/jpeg",
            })
          )
      },
      "image/jpeg",
      0.92
    )
  }

  return (
    <>
      <div className="relative flex aspect-[3/4] max-h-[60svh] items-center justify-center overflow-hidden rounded-lg bg-black sm:aspect-video">
        <video
          ref={attach}
          playsInline
          muted
          className="h-full w-full object-contain"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[8%] rounded-lg border-2 border-white/70"
        />
        {state === "starting" && (
          <Spinner className="absolute size-6 text-white" />
        )}
        {state === "failed" && (
          <p
            role="alert"
            className="absolute inset-x-4 text-center text-sm text-white"
          >
            {labels.cameraFailed}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="button" disabled={state !== "live"} onClick={capture}>
          <CameraIcon /> {labels.capture}
        </Button>
      </DialogFooter>
    </>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Review
 * ---------------------------------------------------------------------------------------------- */

function ReceiptReview({
  receipt,
  labels,
  categories,
  paymentMethods,
  threshold,
  onChange,
  onRetry,
  onSave,
}: {
  receipt: QueueReceipt
  labels: ReceiptScannerLabels
  categories: SelectOption[]
  paymentMethods: SelectOption[]
  threshold: number
  onChange: (changes: Partial<QueueReceipt>) => void
  onRetry: () => void
  onSave?: (receipt: SavedReceipt) => Promise<void>
}) {
  const id = React.useId()
  const [pageIndex, setPageIndex] = React.useState(0)
  const [active, setActive] = React.useState<string>()
  const [crop, setCrop] = React.useState<Quad>()
  const [working, setWorking] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const pages = receipt.pages
  const index = Math.min(pageIndex, Math.max(0, pages.length - 1))
  const page = pages[index]
  const busy =
    receipt.status === "uploading" || receipt.status === "recognising"
  const fieldId = (key: string) => `${id}-${key.replace(":", "-")}`

  const boxes = page
    ? receipt.boxes
        .filter((box) => (box.page ?? 0) === index)
        .map((box) => ({ field: box.field, rect: mapBox(box, page) }))
        .filter((b) => b.rect)
    : []

  async function reprocess(next: PageState[], filter = receipt.filter) {
    setWorking(true)
    try {
      const done = await Promise.all(
        next.map(async (p) => ({ ...p, out: await processPage(p, filter) }))
      )
      onChange({ pages: done, filter })
    } finally {
      setWorking(false)
    }
  }

  function rotate(delta: 90 | -90) {
    if (!page) return
    const rotation = (((page.rotation + delta) % 360) + 360) % 360
    void reprocess(
      pages.map((p, i) =>
        i === index ? { ...p, rotation: rotation as PageState["rotation"] } : p
      )
    )
  }

  function applyCrop() {
    if (!page || !crop) return
    const quad = crop
    setCrop(undefined)
    void reprocess(pages.map((p, i) => (i === index ? { ...p, quad } : p)))
  }

  function focusField(field: string) {
    setActive(field)
    document.getElementById(fieldId(field))?.focus()
  }

  function setValue(key: string, value: string) {
    onChange({ values: { ...receipt.values, [key]: value } })
  }

  async function save() {
    if (!onSave) return
    setSaving(true)
    try {
      const v = receipt.values
      await onSave({
        id: receipt.id,
        name: receipt.name,
        file: receipt.file,
        values: {
          vendor: v.vendor ?? "",
          date: v.date ?? "",
          totalGross: v.totalGross ?? "",
          net: v.net ?? "",
          vat: receipt.vatRates.map((rate) => ({
            rate,
            amount: v[`vat:${rate}`] ?? "",
          })),
          invoiceNumber: v.invoiceNumber ?? "",
          iban: v.iban ?? "",
          category: v.category ?? "",
          paymentMethod: v.paymentMethod ?? "",
        },
        images: pages.map((p) => p.out),
      })
    } finally {
      setSaving(false)
    }
  }

  const fieldLabel = (key: string) =>
    key.startsWith("vat:")
      ? labels.vatAtRate.replace("{rate}", key.slice(4))
      : labels.fields[key as ReceiptFieldKey]

  const row = (key: string, control: React.ReactNode) => {
    const confidence = receipt.confidence[key]
    const low = confidence !== undefined && confidence < threshold
    const hasBox = receipt.boxes.some((b) => b.field === key)
    return (
      <div key={key} className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={fieldId(key)}>{fieldLabel(key)}</Label>
          <span className="flex items-center gap-1.5 text-xs">
            {confidence !== undefined && (
              <span
                id={`${fieldId(key)}-confidence`}
                className={cn(
                  "inline-flex items-center gap-1",
                  low
                    ? "font-medium text-amber-700 dark:text-amber-400"
                    : "text-muted-foreground"
                )}
              >
                {low && <AlertTriangleIcon className="size-3.5" aria-hidden />}
                {low
                  ? labels.lowConfidence
                  : labels.confidence.replace(
                      "{n}",
                      String(Math.round(confidence * 100))
                    )}
              </span>
            )}
            {hasBox && (
              <button
                type="button"
                aria-label={labels.showOnReceipt.replace(
                  "{field}",
                  fieldLabel(key)
                )}
                onClick={() => {
                  const box = receipt.boxes.find((b) => b.field === key)
                  if (box) setPageIndex(box.page ?? 0)
                  setActive(key)
                }}
                className="rounded p-0.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ScanLineIcon className="size-3.5" />
              </button>
            )}
          </span>
        </div>
        <div
          className={cn(
            "rounded-lg",
            low && "ring-2 ring-amber-500/50",
            active === key && "ring-2 ring-primary"
          )}
          onFocus={() => {
            setActive(key)
            const box = receipt.boxes.find((b) => b.field === key)
            if (box && (box.page ?? 0) !== index) setPageIndex(box.page ?? 0)
          }}
        >
          {control}
        </div>
      </div>
    )
  }

  const input = (key: string) => {
    const low =
      receipt.confidence[key] !== undefined &&
      receipt.confidence[key] < threshold
    return row(
      key,
      <Input
        id={fieldId(key)}
        value={receipt.values[key] ?? ""}
        aria-invalid={low || undefined}
        aria-describedby={
          receipt.confidence[key] !== undefined
            ? `${fieldId(key)}-confidence`
            : undefined
        }
        onChange={(event) => setValue(key, event.target.value)}
        inputMode={
          key === "totalGross" || key === "net" || key.startsWith("vat:")
            ? "decimal"
            : undefined
        }
      />
    )
  }

  return (
    <section
      aria-label={labels.review}
      className="grid min-w-0 gap-4 rounded-lg border p-3 md:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {crop ? (
            <>
              <Button type="button" size="sm" onClick={applyCrop}>
                <CheckIcon /> {labels.applyCrop}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCrop(FULL)}
              >
                {labels.resetCrop}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCrop(undefined)}
              >
                {labels.cancel}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!page || working}
                onClick={() => page && setCrop(page.quad)}
              >
                <CropIcon /> {labels.crop}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={labels.rotateLeft}
                disabled={!page || working}
                onClick={() => rotate(-90)}
              >
                <RotateCcwIcon />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={labels.rotateRight}
                disabled={!page || working}
                onClick={() => rotate(90)}
              >
                <RotateCwIcon />
              </Button>
              <div
                role="radiogroup"
                aria-label={labels.filter}
                className="inline-flex rounded-lg border p-0.5"
              >
                {(["original", "grey", "scan"] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    role="radio"
                    aria-checked={receipt.filter === filter}
                    disabled={!page || working}
                    onClick={() => void reprocess(pages, filter)}
                    className="rounded-md px-2.5 py-0.5 text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 aria-checked:bg-muted aria-checked:font-medium aria-checked:text-foreground"
                  >
                    {labels.filters[filter]}
                  </button>
                ))}
              </div>
              {working && <Spinner className="size-4" />}
            </>
          )}
          {pages.length > 1 && (
            <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.previousPage}
                disabled={index === 0}
                onClick={() => setPageIndex(index - 1)}
              >
                ‹
              </Button>
              {labels.page
                .replace("{n}", String(index + 1))
                .replace("{count}", String(pages.length))}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.nextPage}
                disabled={index === pages.length - 1}
                onClick={() => setPageIndex(index + 1)}
              >
                ›
              </Button>
            </div>
          )}
        </div>
        {crop && (
          <p className="text-xs text-muted-foreground">{labels.cropHint}</p>
        )}

        <div className="flex min-h-80 items-start justify-center overflow-auto rounded-md bg-muted/60 p-3">
          {!page ? (
            <Spinner className="my-24 size-6 text-muted-foreground" />
          ) : crop ? (
            <CropEditor
              page={page}
              quad={crop}
              onQuad={setCrop}
              labels={labels}
            />
          ) : (
            <div className="relative w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={page.out}
                alt={labels.image
                  .replace("{name}", receipt.name)
                  .replace("{n}", String(index + 1))}
                className="block max-h-[70svh] w-auto max-w-full bg-white shadow-md"
              />
              {boxes.map(({ field, rect }) => (
                <button
                  key={field}
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  title={fieldLabel(field)}
                  onClick={() => focusField(field)}
                  className={cn(
                    "absolute rounded-[3px] border-2 transition-colors",
                    active === field
                      ? "border-primary bg-primary/25"
                      : receipt.confidence[field] !== undefined &&
                          receipt.confidence[field] < threshold
                        ? "border-amber-500/80 bg-amber-400/15 hover:bg-amber-400/30"
                        : "border-sky-500/70 bg-sky-400/10 hover:bg-sky-400/25"
                  )}
                  style={{
                    left: `${rect!.left * 100}%`,
                    top: `${rect!.top * 100}%`,
                    width: `${rect!.width * 100}%`,
                    height: `${rect!.height * 100}%`,
                  }}
                />
              ))}
              {busy && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                  <span className="inline-flex items-center gap-2 rounded-md bg-background px-3 py-1.5 text-sm shadow">
                    <Spinner /> {labels.statuses[receipt.status]}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <form
        className="flex min-w-0 flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        {receipt.status === "failed" && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive"
          >
            {labels.recognitionFailed}
            <Button type="button" variant="outline" size="xs" onClick={onRetry}>
              {labels.retry}
            </Button>
          </div>
        )}
        <fieldset disabled={busy} className="flex flex-col gap-3">
          {TEXT_FIELDS.slice(0, 5).map(input)}
          {receipt.vatRates.map((rate) => input(`vat:${rate}`))}
          {input("iban")}
          {row(
            "category",
            <SelectBox
              id={fieldId("category")}
              searchable
              options={categories}
              value={receipt.values.category || null}
              onValueChange={(value) => setValue("category", value ?? "")}
            />
          )}
          {row(
            "paymentMethod",
            <NativeSelect
              id={fieldId("paymentMethod")}
              className="w-full"
              value={receipt.values.paymentMethod ?? ""}
              onChange={(event) =>
                setValue("paymentMethod", event.target.value)
              }
            >
              <NativeSelectOption value="">—</NativeSelectOption>
              {receipt.values.paymentMethod &&
                !paymentMethods.some(
                  (m) => m.value === receipt.values.paymentMethod
                ) && (
                  <NativeSelectOption value={receipt.values.paymentMethod}>
                    {receipt.values.paymentMethod}
                  </NativeSelectOption>
                )}
              {paymentMethods.map((method) => (
                <NativeSelectOption key={method.value} value={method.value}>
                  {method.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </fieldset>
        {onSave && (
          <Button
            type="submit"
            className="mt-1"
            disabled={busy || saving || receipt.status === "done"}
          >
            {saving ? <Spinner /> : <CheckIcon />}
            {receipt.status === "done"
              ? labels.saved
              : saving
                ? labels.saving
                : labels.save}
          </Button>
        )}
      </form>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Crop
 * ---------------------------------------------------------------------------------------------- */

/** The source page with a quad of four draggable (and arrow-key movable) corners. */
function CropEditor({
  page,
  quad,
  onQuad,
  labels,
}: {
  page: PageState
  quad: Quad
  onQuad: (quad: Quad) => void
  labels: ReceiptScannerLabels
}) {
  const frame = React.useRef<HTMLDivElement>(null)
  const mask = `${React.useId()}-mask`
  const [dragging, setDragging] = React.useState<number>()

  function moveCorner(corner: number, point: Point) {
    const next = quad.map((p, i) =>
      i === corner
        ? ([
            Math.min(1, Math.max(0, point[0])),
            Math.min(1, Math.max(0, point[1])),
          ] as Point)
        : p
    ) as Quad
    onQuad(next)
  }

  function pointer(event: React.PointerEvent) {
    const box = frame.current?.getBoundingClientRect()
    if (!box) return null
    return [
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    ] as Point
  }

  const points = quad.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")

  return (
    <div ref={frame} className="relative w-fit touch-none select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={page.src}
        alt=""
        draggable={false}
        className="block max-h-[70svh] w-auto max-w-full bg-white"
      />
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <mask id={mask}>
            <rect width="100" height="100" fill="white" />
            <polygon points={points} fill="black" />
          </mask>
        </defs>
        <rect
          width="100"
          height="100"
          fill="rgb(0 0 0 / 0.45)"
          mask={`url(#${mask})`}
        />
        <polygon
          points={points}
          fill="none"
          stroke="white"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 2 }}
        />
      </svg>
      {quad.map(([x, y], corner) => (
        <button
          key={corner}
          type="button"
          aria-label={`${labels.corner}: ${labels.corners[corner]}`}
          className={cn(
            "absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-white bg-primary shadow-md outline-none focus-visible:ring-4 focus-visible:ring-ring",
            dragging === corner && "cursor-grabbing"
          )}
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            setDragging(corner)
          }}
          onPointerMove={(event) => {
            if (dragging !== corner) return
            const point = pointer(event)
            if (point) moveCorner(corner, point)
          }}
          onPointerUp={() => setDragging(undefined)}
          onPointerCancel={() => setDragging(undefined)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 0.05 : 0.01
            const delta: Record<string, Point> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, -step],
              ArrowDown: [0, step],
            }
            const d = delta[event.key]
            if (!d) return
            event.preventDefault()
            moveCorner(corner, [x + d[0], y + d[1]])
          }}
        />
      ))}
    </div>
  )
}
