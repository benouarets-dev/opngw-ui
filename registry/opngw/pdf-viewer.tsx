"use client"

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  DownloadIcon,
  FileTextIcon,
  MaximizeIcon,
  MinimizeIcon,
  MinusIcon,
  PanelLeftIcon,
  PlusIcon,
  RotateCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import type {
  PageViewport,
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
} from "pdfjs-dist"
import * as React from "react"
import { flushSync } from "react-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/**
 * The texts of the PDF viewer; `{page}`, `{pages}` and `{title}` are filled in, and `{index}`
 * and `{count}` in `matches`.
 */
export interface PdfViewerLabels {
  toolbar: string
  thumbnails: string
  previous: string
  next: string
  page: string
  of: string
  zoomOut: string
  zoomIn: string
  fitWidth: string
  fitPage: string
  rotate: string
  download: string
  fullscreen: string
  exitFullscreen: string
  document: string
  pageImage: string
  loading: string
  failed: string
  search: string
  searchPlaceholder: string
  matches: string
  noMatches: string
  searching: string
  previousMatch: string
  nextMatch: string
  closeSearch: string
}

export const PDF_VIEWER_LABELS: PdfViewerLabels = {
  toolbar: "PDF controls",
  thumbnails: "Pages",
  previous: "Previous page",
  next: "Next page",
  page: "Page",
  of: "of {pages}",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  fitWidth: "Fit width",
  fitPage: "Fit page",
  rotate: "Rotate",
  download: "Download PDF",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  document: "{title}, PDF preview",
  pageImage: "{title}, page {page}",
  loading: "Loading preview…",
  failed: "The preview could not be loaded.",
  search: "Search in document",
  searchPlaceholder: "Search…",
  matches: "{index} of {count}",
  noMatches: "No matches",
  searching: "Searching…",
  previousMatch: "Previous match",
  nextMatch: "Next match",
  closeSearch: "Close search",
}

/** `width` and `page` fit the page into the viewport; a number is a fixed scale (1 = 100 %). */
/** Fit the width, fit the page, or a scale factor (1 = 100 %). */
export type PdfZoom = "width" | "page" | number
type Zoom = PdfZoom

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]
/** Space around the page inside the viewport, in CSS pixels. */
const GUTTER = 24
const THUMB_WIDTH = 96

type DocumentState =
  | { status: "loading" }
  | { status: "ready"; pdf: PDFDocumentProxy }
  | { status: "error" }

interface DocumentStore {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => DocumentState
}

const LOADING: DocumentState = { status: "loading" }
const stores = new Map<string, DocumentStore>()

/**
 * One loaded document per source, shared by every viewer that shows it. It loads on the first
 * subscriber and is destroyed shortly after the last one leaves.
 */
function documentStore(src: string, workerSrc?: string): DocumentStore {
  const key = `${workerSrc ?? ""}\n${src}`
  const existing = stores.get(key)
  if (existing) return existing
  let state: DocumentState = LOADING
  let task: PDFDocumentLoadingTask | undefined
  const listeners = new Set<() => void>()
  const set = (next: DocumentState) => {
    state = next
    for (const listener of listeners) listener()
  }
  const store: DocumentStore = {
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
          .then((pdf) => set({ status: "ready", pdf }))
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

function subscribeFullscreen(listener: () => void) {
  document.addEventListener("fullscreenchange", listener)
  return () => document.removeEventListener("fullscreenchange", listener)
}

/** Renders `page` of `pdf` into `canvas` at `scale`, sharp on high-density screens. */
function renderPage(
  pdf: PDFDocumentProxy,
  page: number,
  canvas: HTMLCanvasElement,
  scale: (base: { width: number; height: number }) => number,
  rotation: number,
  done?: (scale: number, viewport: PageViewport) => void,
  failed?: () => void
) {
  let active = true
  let cancel: (() => void) | undefined
  pdf
    .getPage(page)
    .then((sheet) => {
      if (!active) return
      const base = sheet.getViewport({ scale: 1, rotation })
      const factor = scale(base)
      const viewport = sheet.getViewport({ scale: factor, rotation })
      const pixels = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.ceil(viewport.width * pixels)
      canvas.height = Math.ceil(viewport.height * pixels)
      canvas.style.width = `${Math.floor(viewport.width)}px`
      canvas.style.height = `${Math.floor(viewport.height)}px`
      const task = sheet.render({
        canvas,
        viewport,
        transform: pixels === 1 ? undefined : [pixels, 0, 0, pixels, 0, 0],
      })
      cancel = () => task.cancel()
      return task.promise.then(() => {
        if (active) done?.(factor, viewport)
      })
    })
    .catch((error: unknown) => {
      const cancelled =
        error instanceof Error && error.name === "RenderingCancelledException"
      if (active && !cancelled) failed?.()
    })
  return () => {
    active = false
    cancel?.()
  }
}

/** The text of a page and where each text item sits in it. */
interface PageText {
  text: string
  items: {
    start: number
    end: number
    transform: number[]
    width: number
    height: number
  }[]
}

const pageTexts = new WeakMap<PDFDocumentProxy, Promise<PageText>[]>()

/** The text content of a page, read once per document. */
function pageText(pdf: PDFDocumentProxy, page: number): Promise<PageText> {
  let list = pageTexts.get(pdf)
  if (!list) pageTexts.set(pdf, (list = []))
  list[page - 1] ??= pdf
    .getPage(page)
    .then((sheet) => sheet.getTextContent())
    .then((content) => {
      let text = ""
      const items: PageText["items"] = []
      for (const item of content.items) {
        if (!("str" in item)) continue
        const start = text.length
        text += item.str
        items.push({
          start,
          end: text.length,
          transform: item.transform,
          width: item.width,
          height: item.height,
        })
        if (item.hasEOL) text += " "
      }
      return { text, items }
    })
  return list[page - 1]
}

/** A search hit: its page and boxes in PDF space (`[x1, y1, x2, y2]`). */
interface PdfMatch {
  page: number
  rects: [number, number, number, number][]
}

/** Every case-insensitive occurrence of `query` in the document, page by page. */
async function findMatches(
  pdf: PDFDocumentProxy,
  query: string
): Promise<PdfMatch[]> {
  const needle = query.toLowerCase()
  const matches: PdfMatch[] = []
  for (let page = 1; page <= pdf.numPages; page++) {
    const { text, items } = await pageText(pdf, page)
    const haystack = text.toLowerCase()
    let at = haystack.indexOf(needle)
    while (at >= 0) {
      const end = at + needle.length
      const rects = items
        .filter((item) => item.end > at && item.start < end)
        .map((item) => {
          const [, , c, d, e, f] = item.transform
          const length = item.end - item.start || 1
          const from = Math.max(at, item.start) - item.start
          const to = Math.min(end, item.end) - item.start
          const height = item.height || Math.hypot(c, d)
          return [
            e + (item.width * from) / length,
            f - height * 0.22,
            e + (item.width * to) / length,
            f + height * 0.88,
          ] as [number, number, number, number]
        })
      matches.push({ page, rects })
      at = haystack.indexOf(needle, end)
    }
  }
  return matches
}

/**
 * A PDF viewer on pdf.js: page thumbnails, previous and next, a page number field, zoom (fit
 * width, fit page, 50–400 %), rotation, full screen, a download link and text search (⌘F or Ctrl+F inside the viewer;
 * Enter and Shift+Enter step through the matches, which are highlighted on the page). The
 * keyboard works on the page: ← and → (or Page Up and Down) turn pages, + and − zoom, 0 fits
 * the width. The
 * document loads in the browser from `src` (same origin or CORS-enabled); the pdf.js worker
 * comes from the `pdfjs-dist` package unless `workerSrc` names another URL.
 */
export function PdfViewer({
  src,
  title,
  badge,
  downloadHref,
  initialPage = 1,
  thumbnails: showThumbnails = true,
  workerSrc,
  search: searchable = true,
  onPageChange,
  initialZoom = "width",
  onZoomChange,
  labels: custom,
  className,
  viewportClassName,
}: {
  src: string
  /** The document's name in the toolbar and the accessible names. */
  title: string
  /** E.g. "Draft" or "Signed" next to the title. */
  badge?: React.ReactNode
  /** Defaults to `src`; `false` hides the button. */
  downloadHref?: string | false
  initialPage?: number
  /** The thumbnail rail; open at first from the `md` breakpoint up. */
  thumbnails?: boolean
  workerSrc?: string
  /** Text search in the toolbar. */
  search?: boolean
  onPageChange?: (page: number) => void
  /** The zoom to start with (e.g. one remembered from `onZoomChange`). */
  initialZoom?: PdfZoom
  onZoomChange?: (zoom: PdfZoom) => void
  labels?: Partial<PdfViewerLabels>
  className?: string
  /** Size of the page area; defaults to 72 % of the viewport height, at least 420 px. */
  viewportClassName?: string
}) {
  const labels = { ...PDF_VIEWER_LABELS, ...custom }
  const store = documentStore(src, workerSrc)
  const state = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => LOADING
  )
  const pdf = state.status === "ready" ? state.pdf : undefined
  const pages = pdf?.numPages ?? 0

  const [page, setPage] = React.useState(initialPage)
  const [zoom, setZoomState] = React.useState<Zoom>(initialZoom)
  const setZoom = (next: Zoom) => {
    setZoomState(next)
    onZoomChange?.(next)
  }
  const [rotation, setRotation] = React.useState(0)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  const [rail, setRail] = React.useState<boolean | undefined>(undefined)
  /** The scale the current page was drawn at, and for which inputs. */
  const [drawn, setDrawn] = React.useState<{
    key: string
    scale: number
    viewport: PageViewport
  }>()
  const [failedKey, setFailedKey] = React.useState<string>()
  const root = React.useRef<HTMLDivElement>(null)
  const viewport = React.useRef<HTMLDivElement>(null)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<{
    query: string
    pdf: PDFDocumentProxy
    matches: PdfMatch[]
  }>()
  const [active, setActive] = React.useState(0)
  const searchInput = React.useRef<HTMLInputElement>(null)
  const searchRun = React.useRef(0)

  const fullscreen = React.useSyncExternalStore(
    subscribeFullscreen,
    () =>
      document.fullscreenElement !== null &&
      document.fullscreenElement === root.current,
    () => false
  )

  const current = Math.min(Math.max(1, page), Math.max(1, pages))
  const renderKey = `${current}/${String(zoom)}/${rotation}/${size.width}x${size.height}`
  const ready = drawn?.key === renderKey
  const failed = state.status === "error" || failedKey === renderKey
  const scale = drawn?.scale ?? 1

  const measure = React.useCallback((element: HTMLDivElement | null) => {
    viewport.current = element
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({
        width: Math.floor(entry.contentRect.width),
        height: Math.floor(entry.contentRect.height),
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const draw = React.useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas || !pdf || size.width === 0) return
      return renderPage(
        pdf,
        current,
        canvas,
        (base) => {
          const width = (size.width - GUTTER * 2) / base.width
          if (zoom === "width") return Math.max(0.1, width)
          if (zoom === "page") {
            return Math.max(
              0.1,
              Math.min(width, (size.height - GUTTER * 2) / base.height)
            )
          }
          return zoom
        },
        rotation,
        (factor, drawnViewport) =>
          setDrawn({ key: renderKey, scale: factor, viewport: drawnViewport }),
        () => setFailedKey(renderKey)
      )
    },
    [pdf, current, zoom, rotation, size.width, size.height, renderKey]
  )

  function go(next: number) {
    const target = Math.min(Math.max(1, next), pages)
    if (target === current) return
    viewport.current?.scrollTo({ top: 0, left: 0 })
    setPage(target)
    onPageChange?.(target)
  }

  function step(direction: 1 | -1) {
    const next =
      direction > 0
        ? STEPS.find((s) => s > scale + 0.01)
        : STEPS.findLast((s) => s < scale - 0.01)
    if (next !== undefined) setZoom(next)
  }

  function toggleFullscreen() {
    if (fullscreen) void document.exitFullscreen()
    else void root.current?.requestFullscreen()
  }

  function runSearch(text: string) {
    const run = ++searchRun.current
    if (!pdf || !text.trim()) {
      setResults(undefined)
      return
    }
    void findMatches(pdf, text.trim()).then((matches) => {
      if (run !== searchRun.current) return
      setResults({ query: text, pdf, matches })
      setActive(0)
      if (matches[0]) go(matches[0].page)
    })
  }

  function stepMatch(direction: 1 | -1) {
    const matches = results?.matches ?? []
    if (matches.length === 0) return
    const next = (active + direction + matches.length) % matches.length
    setActive(next)
    go(matches[next].page)
  }

  function openSearch() {
    flushSync(() => setSearchOpen(true))
    searchInput.current?.focus()
    searchInput.current?.select()
  }

  function closeSearch() {
    searchRun.current++
    setSearchOpen(false)
    setResults(undefined)
    viewport.current?.focus()
  }

  function rootKeyDown(event: React.KeyboardEvent) {
    if (
      searchable &&
      pdf &&
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      event.key.toLowerCase() === "f"
    ) {
      event.preventDefault()
      openSearch()
    }
  }

  /** Scrolls the page area (not the whole page) so the active match is in the middle. */
  const revealMatch = React.useCallback(
    (element: HTMLDivElement | null) => {
      const box = viewport.current
      if (!element || !box) return
      const target = element.getBoundingClientRect()
      const frame = box.getBoundingClientRect()
      box.scrollBy({
        top: target.top - frame.top - frame.height / 2 + target.height / 2,
        left: target.left - frame.left - frame.width / 2 + target.width / 2,
      })
    },
    // Again whenever another match becomes active or the page is drawn anew.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, results, renderKey]
  )

  function keyDown(event: React.KeyboardEvent) {
    if (event.target instanceof HTMLInputElement) return
    const keys: Record<string, () => void> = {
      ArrowLeft: () => go(current - 1),
      PageUp: () => go(current - 1),
      ArrowRight: () => go(current + 1),
      PageDown: () => go(current + 1),
      Home: () => go(1),
      End: () => go(pages),
      "+": () => step(1),
      "=": () => step(1),
      "-": () => step(-1),
      "0": () => setZoom("width"),
    }
    const action = keys[event.key]
    if (!action || event.metaKey || event.ctrlKey || event.altKey) return
    event.preventDefault()
    action()
  }

  const fill = (text: string) =>
    text
      .replace("{title}", title)
      .replace("{page}", String(current))
      .replace("{pages}", String(pages))
  const download = downloadHref === undefined ? src : downloadHref
  const matches = results?.pdf === pdf ? (results?.matches ?? []) : []
  const searching = searchOpen && !!query.trim() && results?.query !== query
  const status = searching
    ? labels.searching
    : !query.trim()
      ? ""
      : matches.length === 0
        ? labels.noMatches
        : labels.matches
            .replace("{index}", String(active + 1))
            .replace("{count}", String(matches.length))
  const highlights =
    ready && drawn && searchOpen
      ? matches.flatMap((match, index) =>
          match.page !== current
            ? []
            : match.rects.map((rect, part) => {
                const [x1, y1] = drawn.viewport.convertToViewportPoint(
                  rect[0],
                  rect[1]
                ) as [number, number]
                const [x2, y2] = drawn.viewport.convertToViewportPoint(
                  rect[2],
                  rect[3]
                ) as [number, number]
                return {
                  key: `${index}-${part}`,
                  active: index === active,
                  first: part === 0,
                  left: Math.min(x1, x2),
                  top: Math.min(y1, y2),
                  width: Math.abs(x2 - x1),
                  height: Math.abs(y2 - y1),
                }
              })
        )
      : []

  return (
    <div
      ref={root}
      data-slot="pdf-viewer"
      onKeyDown={rootKeyDown}
      className={cn(
        "@container/pdf flex flex-col overflow-hidden rounded-xl border bg-card",
        fullscreen && "rounded-none border-0",
        className
      )}
    >
      <div
        role="toolbar"
        aria-label={labels.toolbar}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-2 py-2"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {showThumbnails && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.thumbnails}
              aria-pressed={rail ?? undefined}
              title={labels.thumbnails}
              disabled={!pdf}
              onClick={() =>
                setRail((open) =>
                  open === undefined
                    ? !window.matchMedia("(min-width: 48rem)").matches
                    : !open
                )
              }
            >
              <PanelLeftIcon aria-hidden />
            </Button>
          )}
          <FileTextIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
          <span className="truncate text-sm font-medium">{title}</span>
          {badge && <Badge variant="secondary">{badge}</Badge>}
        </div>
        {pdf && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.previous}
                disabled={current <= 1}
                onClick={() => go(current - 1)}
              >
                <ChevronLeftIcon aria-hidden />
              </Button>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span className="sr-only">{labels.page}</span>
                <input
                  key={current}
                  defaultValue={current}
                  inputMode="numeric"
                  aria-label={labels.page}
                  className="h-7 w-10 rounded-md border bg-background text-center text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      go(Number(event.currentTarget.value) || current)
                    }
                  }}
                  onBlur={(event) => {
                    const next = Number(event.currentTarget.value)
                    if (next && next !== current) go(next)
                    else event.currentTarget.value = String(current)
                  }}
                />
                {fill(labels.of)}
              </label>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.next}
                disabled={current >= pages}
                onClick={() => go(current + 1)}
              >
                <ChevronRightIcon aria-hidden />
              </Button>
            </div>
            <span aria-hidden className="h-5 w-px bg-border" />
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.zoomOut}
                disabled={scale <= STEPS[0] + 0.01}
                onClick={() => step(-1)}
              >
                <MinusIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-14 tabular-nums"
                aria-label={zoom === "width" ? labels.fitPage : labels.fitWidth}
                title={zoom === "width" ? labels.fitPage : labels.fitWidth}
                onClick={() => setZoom(zoom === "width" ? "page" : "width")}
              >
                {Math.round(scale * 100)} %
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.zoomIn}
                disabled={scale >= STEPS[STEPS.length - 1] - 0.01}
                onClick={() => step(1)}
              >
                <PlusIcon aria-hidden />
              </Button>
            </div>
            <span aria-hidden className="h-5 w-px bg-border" />
            {searchable &&
              (searchOpen ? (
                <div
                  role="search"
                  className="flex items-center gap-1"
                  aria-label={labels.search}
                >
                  <div className="relative flex items-center">
                    <SearchIcon
                      aria-hidden
                      className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
                    />
                    <input
                      ref={searchInput}
                      type="search"
                      value={query}
                      aria-label={labels.search}
                      placeholder={labels.searchPlaceholder}
                      className="h-7 w-32 rounded-md border bg-background pr-2 pl-7 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
                      onChange={(event) => {
                        setQuery(event.target.value)
                        runSearch(event.target.value)
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault()
                          stepMatch(event.shiftKey ? -1 : 1)
                        } else if (event.key === "Escape") {
                          event.preventDefault()
                          closeSearch()
                        }
                      }}
                    />
                  </div>
                  <span
                    role="status"
                    className="min-w-16 text-xs text-muted-foreground tabular-nums"
                  >
                    {status}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.previousMatch}
                    title={labels.previousMatch}
                    disabled={matches.length === 0}
                    onClick={() => stepMatch(-1)}
                  >
                    <ChevronUpIcon aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.nextMatch}
                    title={labels.nextMatch}
                    disabled={matches.length === 0}
                    onClick={() => stepMatch(1)}
                  >
                    <ChevronDownIcon aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.closeSearch}
                    title={labels.closeSearch}
                    onClick={closeSearch}
                  >
                    <XIcon aria-hidden />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.search}
                  title={labels.search}
                  aria-keyshortcuts="Meta+F Control+F"
                  onClick={openSearch}
                >
                  <SearchIcon aria-hidden />
                </Button>
              ))}
            {searchable && <span aria-hidden className="h-5 w-px bg-border" />}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.rotate}
                title={labels.rotate}
                onClick={() => setRotation((r) => (r + 90) % 360)}
              >
                <RotateCwIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={
                  fullscreen ? labels.exitFullscreen : labels.fullscreen
                }
                title={fullscreen ? labels.exitFullscreen : labels.fullscreen}
                onClick={toggleFullscreen}
              >
                {fullscreen ? (
                  <MinimizeIcon aria-hidden />
                ) : (
                  <MaximizeIcon aria-hidden />
                )}
              </Button>
              {download && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.download}
                  title={labels.download}
                  nativeButton={false}
                  render={<a href={download} download />}
                >
                  <DownloadIcon aria-hidden />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      <div
        className={cn(
          "flex min-h-0",
          fullscreen
            ? "flex-1"
            : (viewportClassName ?? "h-[72vh] min-h-[420px]")
        )}
      >
        {showThumbnails && pdf && (
          <nav
            aria-label={labels.thumbnails}
            className={cn(
              "w-36 shrink-0 [scrollbar-width:thin] overflow-y-auto border-r bg-muted/30 p-3",
              rail === undefined
                ? "hidden @2xl/pdf:block"
                : rail
                  ? "block"
                  : "hidden"
            )}
          >
            <ol className="flex flex-col items-center gap-3">
              {Array.from({ length: pages }, (_, i) => (
                <li key={i}>
                  <Thumbnail
                    pdf={pdf}
                    page={i + 1}
                    rotation={rotation}
                    current={i + 1 === current}
                    label={labels.pageImage
                      .replace("{title}", title)
                      .replace("{page}", String(i + 1))}
                    onSelect={() => go(i + 1)}
                  />
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div
          ref={measure}
          tabIndex={0}
          role="document"
          aria-label={fill(labels.document)}
          aria-busy={!ready && !failed}
          onKeyDown={keyDown}
          className="relative min-w-0 flex-1 [scrollbar-gutter:stable] overflow-auto bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {pdf && (
            <div
              className={cn(
                "flex min-h-full w-max min-w-full justify-center",
                !ready && "invisible"
              )}
              style={{ padding: GUTTER }}
            >
              <div className="relative shrink-0 self-start">
                <canvas
                  ref={draw}
                  role="img"
                  aria-label={fill(labels.pageImage)}
                  className="block rounded-sm bg-white shadow-md"
                />
                {highlights.map((box) => (
                  <div
                    key={box.key}
                    ref={box.active && box.first ? revealMatch : undefined}
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute rounded-[2px] mix-blend-multiply",
                      box.active
                        ? "bg-chart-2/55 ring-2 ring-chart-2"
                        : "bg-chart-4/40"
                    )}
                    style={{
                      left: box.left,
                      top: box.top,
                      width: box.width,
                      height: box.height,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          {failed ? (
            <p
              role="alert"
              className="absolute inset-x-0 top-0 px-4 py-12 text-center text-sm text-muted-foreground"
            >
              {labels.failed}
            </p>
          ) : (
            !ready && (
              <p
                role="status"
                className="absolute inset-x-0 top-0 flex items-center justify-center gap-2 px-4 py-12 text-sm text-muted-foreground"
              >
                <Spinner />
                {labels.loading}
              </p>
            )
          )}
        </div>
      </div>
    </div>
  )
}

/** A page in the thumbnail rail, drawn once it scrolls into view. */
function Thumbnail({
  pdf,
  page,
  rotation,
  current,
  label,
  onSelect,
}: {
  pdf: PDFDocumentProxy
  page: number
  rotation: number
  current: boolean
  label: string
  onSelect: () => void
}) {
  const draw = React.useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return
      let stop: (() => void) | undefined
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || stop) return
        observer.disconnect()
        stop = renderPage(
          pdf,
          page,
          canvas,
          (base) => THUMB_WIDTH / base.width,
          rotation
        )
      })
      observer.observe(canvas)
      return () => {
        observer.disconnect()
        stop?.()
      }
    },
    [pdf, page, rotation]
  )
  const scrollIntoView = React.useCallback(
    (button: HTMLButtonElement | null) => {
      if (current) button?.scrollIntoView({ block: "nearest" })
    },
    [current]
  )
  return (
    <button
      ref={scrollIntoView}
      type="button"
      aria-current={current ? "page" : undefined}
      aria-label={label}
      onClick={onSelect}
      className="group/thumb flex flex-col items-center gap-1 rounded-md outline-none"
    >
      <canvas
        ref={draw}
        aria-hidden
        style={{ width: THUMB_WIDTH, minHeight: THUMB_WIDTH * 1.3 }}
        className={cn(
          "rounded-sm bg-white shadow-sm ring-offset-2 ring-offset-background transition-shadow group-hover/thumb:ring-2 group-hover/thumb:ring-border group-focus-visible/thumb:ring-2 group-focus-visible/thumb:ring-ring",
          current && "ring-2 ring-primary group-hover/thumb:ring-primary"
        )}
      />
      <span
        className={cn(
          "text-xs text-muted-foreground tabular-nums",
          current && "font-medium text-foreground"
        )}
      >
        {page}
      </span>
    </button>
  )
}
