"use client"

import {
  CalendarIcon,
  CircleDotIcon,
  ListIcon,
  MailIcon,
  PaperclipIcon,
  PenLineIcon,
  SquareCheckIcon,
  StampIcon,
  TypeIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react"
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist"
import * as React from "react"

import type {
  SigningField,
  SigningFieldType,
  SigningPageSize,
} from "@/components/opngw/signed-pdf"
import {
  fieldFontSize,
  SIGNING_FIELD_TYPES,
} from "@/components/opngw/signed-pdf"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** The texts of the document pages; `{page}` and `{pages}` are filled in. */
export interface SigningDocumentLabels {
  loading: string
  failed: string
  page: string
}

export const SIGNING_DOCUMENT_LABELS: SigningDocumentLabels = {
  loading: "Loading document…",
  failed: "The document could not be loaded.",
  page: "Page {page} of {pages}",
}

/** Icons of the field types, of the editor and the signer view. */
export const SIGNING_FIELD_ICONS: Record<SigningFieldType, LucideIcon> = {
  signature: PenLineIcon,
  initials: TypeIcon,
  date: CalendarIcon,
  name: UserIcon,
  email: MailIcon,
  text: TypeIcon,
  checkbox: SquareCheckIcon,
  radio: CircleDotIcon,
  dropdown: ListIcon,
  attachment: PaperclipIcon,
  stamp: StampIcon,
}

/** The loading state of a document and, once loaded, its page sizes in PDF points. */
export type SigningDocumentState =
  | { status: "loading" }
  | { status: "ready"; pdf: PDFDocumentProxy; pages: SigningPageSize[] }
  | { status: "error" }

interface Store {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => SigningDocumentState
}

const LOADING: SigningDocumentState = { status: "loading" }
const stores = new Map<string, Store>()

function documentStore(src: string, workerSrc?: string): Store {
  const key = `${workerSrc ?? ""}\n${src}`
  const existing = stores.get(key)
  if (existing) return existing
  let state: SigningDocumentState = LOADING
  let task: PDFDocumentLoadingTask | undefined
  const listeners = new Set<() => void>()
  const set = (next: SigningDocumentState) => {
    state = next
    listeners.forEach((listener) => listener())
  }
  const store: Store = {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      if (!task && state === LOADING) {
        import("pdfjs-dist")
          .then(({ getDocument, GlobalWorkerOptions }) => {
            GlobalWorkerOptions.workerSrc =
              workerSrc ??
              new URL(
                "pdfjs-dist/build/pdf.worker.min.mjs",
                import.meta.url
              ).toString()
            task = getDocument({ url: src })
            return task.promise
          })
          .then(async (pdf) => {
            const pages = await Promise.all(
              Array.from({ length: pdf.numPages }, (_, i) =>
                pdf.getPage(i + 1).then((page) => {
                  const viewport = page.getViewport({ scale: 1, rotation: 0 })
                  return { width: viewport.width, height: viewport.height }
                })
              )
            )
            set({ status: "ready", pdf, pages })
          })
          .catch(() => set({ status: "error" }))
      }
      return () => {
        listeners.delete(listener)
        // A remount (or React's strict-mode check) subscribes again right away.
        setTimeout(() => {
          if (listeners.size > 0 || stores.get(key) !== store) return
          stores.delete(key)
          void task?.destroy().catch(() => {})
        }, 1000)
      }
    },
  }
  stores.set(key, store)
  return store
}

/**
 * Loads a PDF with pdf.js, once per `src` for all components that show it, and reports its page
 * sizes in PDF points (crop box, rotation 0). The worker comes from `pdfjs-dist` unless
 * `workerSrc` names another URL.
 */
export function useSigningDocument(
  src: string,
  workerSrc?: string
): SigningDocumentState {
  const store = documentStore(src, workerSrc)
  return React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => LOADING
  )
}

/** Position and size of a field as percentages of its page, for an absolutely placed overlay. */
export function fieldBox(
  field: Pick<SigningField, "x" | "y" | "width" | "height">,
  page: SigningPageSize
): React.CSSProperties {
  return {
    left: `${(field.x / page.width) * 100}%`,
    top: `${(field.y / page.height) * 100}%`,
    width: `${(field.width / page.width) * 100}%`,
    height: `${(field.height / page.height) * 100}%`,
  }
}

/**
 * A CSS length for `points` on a page, relative to the page's rendered width (`cqw`); the page
 * element is a size container, so text scales with the zoom like the PDF does.
 */
export function pagePoints(points: number, page: SigningPageSize): string {
  return `${(points / page.width) * 100}cqw`
}

/** The CSS font size of a field's value at any zoom. */
export function fieldFont(field: SigningField, page: SigningPageSize): string {
  return pagePoints(fieldFontSize(field), page)
}

/**
 * Renders page `number` into `canvas` at the canvas' CSS width, sharp on dense screens, and again
 * when that width changes. Renders only while the page is near the viewport.
 */
const canvasRefs = new WeakMap<
  PDFDocumentProxy,
  Map<number, (canvas: HTMLCanvasElement | null) => (() => void) | undefined>
>()

/** The ref callback of a page canvas, stable per document and page, so renders keep it. */
function pageCanvas(pdf: PDFDocumentProxy, number: number) {
  let refs = canvasRefs.get(pdf)
  if (!refs) canvasRefs.set(pdf, (refs = new Map()))
  let ref = refs.get(number)
  if (!ref) refs.set(number, (ref = canvasRef(pdf, number)))
  return ref
}

function canvasRef(pdf: PDFDocumentProxy, number: number) {
  return (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return
    let width = 0
    let visible = false
    let cancel: (() => void) | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    const draw = () => {
      const target = Math.round(canvas.getBoundingClientRect().width)
      if (!visible || target < 1 || Math.abs(target - width) < 2) return
      width = target
      cancel?.()
      let active = true
      let task: { cancel: () => void } | undefined
      cancel = () => {
        active = false
        task?.cancel()
      }
      pdf
        .getPage(number)
        .then((page) => {
          if (!active) return
          const base = page.getViewport({ scale: 1, rotation: 0 })
          const viewport = page.getViewport({
            scale: target / base.width,
            rotation: 0,
          })
          const pixels = Math.min(window.devicePixelRatio || 1, 2)
          const offscreen = document.createElement("canvas")
          offscreen.width = Math.ceil(viewport.width * pixels)
          offscreen.height = Math.ceil(viewport.height * pixels)
          const render = page.render({
            canvas: offscreen,
            viewport,
            transform: pixels === 1 ? undefined : [pixels, 0, 0, pixels, 0, 0],
          })
          task = render
          return render.promise.then(() => {
            if (!active) return
            // Swap in the finished bitmap at once, so zooming never flashes white.
            canvas.width = offscreen.width
            canvas.height = offscreen.height
            canvas.getContext("2d")?.drawImage(offscreen, 0, 0)
          })
        })
        .catch(() => {})
    }
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(draw, width ? 120 : 0)
    }
    const resize = new ResizeObserver(schedule)
    const intersect = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) schedule()
      },
      { rootMargin: "600px 0px" }
    )
    resize.observe(canvas)
    intersect.observe(canvas)
    return () => {
      clearTimeout(timer)
      cancel?.()
      resize.disconnect()
      intersect.disconnect()
    }
  }
}

/**
 * The pages of a PDF as white sheets, each with an overlay layer for fields. A page is a size
 * container (`cqw` units scale with it); use `fieldBox` and `fieldFont` to place content in PDF
 * points.
 */
export function SigningPages({
  src,
  workerSrc,
  zoom = 1,
  renderPage,
  pageProps,
  labels: custom,
  className,
}: {
  src: string
  workerSrc?: string
  /** CSS pixels per PDF point; pages never grow wider than their container. */
  zoom?: number
  /** The overlay of a page: fields, drop targets, highlights. */
  renderPage?: (page: number, size: SigningPageSize) => React.ReactNode
  /** Extra props of each page element (e.g. pointer handlers for dropping). */
  pageProps?: (
    page: number,
    size: SigningPageSize
  ) => React.HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string>
  labels?: Partial<SigningDocumentLabels>
  className?: string
}) {
  const labels = { ...SIGNING_DOCUMENT_LABELS, ...custom }
  const state = useSigningDocument(src, workerSrc)
  if (state.status !== "ready") {
    return (
      <div
        role="status"
        className={cn(
          "flex min-h-64 flex-col items-center justify-center gap-2 text-sm text-muted-foreground",
          className
        )}
      >
        {state.status === "loading" && <Spinner />}
        {state.status === "loading" ? labels.loading : labels.failed}
      </div>
    )
  }
  return (
    <div
      data-slot="signing-pages"
      className={cn("flex flex-col items-center gap-4", className)}
    >
      {state.pages.map((size, i) => {
        const extra = pageProps?.(i + 1, size)
        return (
          <div
            key={i}
            data-signing-page={i + 1}
            aria-label={labels.page
              .replace("{page}", String(i + 1))
              .replace("{pages}", String(state.pages.length))}
            role="group"
            {...extra}
            style={{
              width: size.width * zoom,
              aspectRatio: `${size.width} / ${size.height}`,
              containerType: "inline-size",
              ...extra?.style,
            }}
            className={cn(
              "relative max-w-full shrink-0 bg-white shadow-sm ring-1 ring-black/10",
              extra?.className
            )}
          >
            <canvas
              ref={pageCanvas(state.pdf, i + 1)}
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full select-none"
            />
            {renderPage?.(i + 1, size)}
          </div>
        )
      })}
    </div>
  )
}

/** A text tag found in the document, e.g. `{{signature:1}}`, in PDF points. */
export interface SigningTextTag {
  type: SigningFieldType
  /** 1-based recipient number from the tag. */
  recipient: number
  page: number
  x: number
  /** Top of the field that should replace the tag, so its bottom sits on the tag's baseline. */
  y: number
  /** The tag as written. */
  tag: string
}

const TAG = new RegExp(
  `\\{\\{\\s*(${SIGNING_FIELD_TYPES.join("|")})\\s*:\\s*(\\d+)\\s*\\}\\}`,
  "g"
)

/**
 * Finds `{{type:n}}` text tags (`{{signature:1}}`, `{{date:2}}`, …) in the text layer of every
 * page with pdf.js `getTextContent`. Tags are often printed tiny or in white, so they stay
 * invisible while marking where a field goes. `height` is the height of the field that will
 * replace a tag, to align its bottom with the tag's baseline.
 */
export async function findTextTags(
  pdf: PDFDocumentProxy,
  height: (type: SigningFieldType) => number
): Promise<SigningTextTag[]> {
  const found: SigningTextTag[] = []
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number)
    const [left, , , top] = page.view
    const content = await page.getTextContent()
    for (const item of content.items) {
      if (!("str" in item) || !item.str.includes("{{")) continue
      for (const match of item.str.matchAll(TAG)) {
        const type = match[1] as SigningFieldType
        const offset = item.str.length
          ? (item.width * (match.index ?? 0)) / item.str.length
          : 0
        const baseline = top - item.transform[5]
        found.push({
          type,
          recipient: Number(match[2]),
          page: number,
          x: item.transform[4] - left + offset,
          y: baseline - height(type) + item.height * 0.5,
          tag: match[0],
        })
      }
    }
  }
  return found
}
