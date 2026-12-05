"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  MinusIcon,
  PlusIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** An image of the gallery. */
export interface LightboxImage {
  src: string
  /** Describes the image; required for screen readers. */
  alt: string
  /** A smaller file for the grid; defaults to `src`. */
  thumbnail?: string
  caption?: React.ReactNode
  /** Defaults to `src`; `false` hides the download link. */
  downloadHref?: string | false
  width?: number
  height?: number
}

/** The texts of the lightbox; `{index}`, `{count}` and `{alt}` are filled in. */
export interface ImageLightboxLabels {
  gallery: string
  open: string
  counter: string
  previous: string
  next: string
  zoomIn: string
  zoomOut: string
  resetZoom: string
  download: string
  close: string
}

export const IMAGE_LIGHTBOX_LABELS: ImageLightboxLabels = {
  gallery: "Images",
  open: "Open {alt}",
  counter: "{index} of {count}",
  previous: "Previous image",
  next: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetZoom: "Reset zoom",
  download: "Download",
  close: "Close",
}

const MIN_ZOOM = 1
const MAX_ZOOM = 5

const clamp = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))

/**
 * A grid of thumbnails that opens a full-screen viewer: previous and next (buttons, ← and →,
 * or a swipe), zoom with the buttons, + and −, the wheel or a pinch, dragging to pan when
 * zoomed in, 0 to reset, a caption, "3 of 8" and a download link. The viewer is a modal dialog
 * that traps the focus and closes on Esc. `index` and `onIndexChange` control which image is
 * open (`null` for none).
 */
export function ImageLightbox({
  images,
  index: indexProp,
  onIndexChange,
  loop = true,
  labels: custom,
  className,
  thumbnailClassName,
}: {
  images: LightboxImage[]
  /** The open image; `null` closes the viewer. */
  index?: number | null
  onIndexChange?: (index: number | null) => void
  /** Wraps from the last image to the first and back. */
  loop?: boolean
  labels?: Partial<ImageLightboxLabels>
  /** The grid; defaults to two to four columns. */
  className?: string
  thumbnailClassName?: string
}) {
  const labels = { ...IMAGE_LIGHTBOX_LABELS, ...custom }
  const [inner, setInner] = React.useState<number | null>(null)
  const index = indexProp !== undefined ? indexProp : inner
  const [zoom, setZoom] = React.useState(1)
  const [pan, setPan] = React.useState({ x: 0, y: 0 })
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())
  const gesture = React.useRef<{
    distance?: number
    zoom: number
    startX?: number
  }>({ zoom: 1 })

  const count = images.length
  const image = index !== null ? images[index] : undefined

  function show(next: number | null) {
    setZoom(1)
    setPan({ x: 0, y: 0 })
    if (indexProp === undefined) setInner(next)
    onIndexChange?.(next)
  }

  function step(direction: 1 | -1) {
    if (index === null) return
    const next = index + direction
    if (next < 0 || next >= count) {
      if (loop) show((next + count) % count)
      return
    }
    show(next)
  }

  function zoomTo(next: number) {
    const value = clamp(Math.round(next * 100) / 100)
    setZoom(value)
    if (value === 1) setPan({ x: 0, y: 0 })
  }

  const fill = (text: string, i = index ?? 0, alt = image?.alt ?? "") =>
    text
      .replace("{index}", String(i + 1))
      .replace("{count}", String(count))
      .replace("{alt}", alt)

  // React's wheel handler is passive; zooming needs preventDefault, so listen natively.
  const wheel = React.useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const listener = (event: WheelEvent) => {
      event.preventDefault()
      const factor = Math.exp(-event.deltaY / (event.ctrlKey ? 100 : 400))
      setZoom((z) => {
        const value = clamp(z * factor)
        if (value === 1) setPan({ x: 0, y: 0 })
        return value
      })
    }
    element.addEventListener("wheel", listener, { passive: false })
    return () => element.removeEventListener("wheel", listener)
  }, [])

  function pointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
    const points = [...pointers.current.values()]
    gesture.current =
      points.length === 2
        ? {
            zoom,
            distance: Math.hypot(
              points[0].x - points[1].x,
              points[0].y - points[1].y
            ),
          }
        : { zoom, startX: event.clientX }
  }

  function pointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const last = pointers.current.get(event.pointerId)
    if (!last) return
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
    const points = [...pointers.current.values()]
    if (points.length === 2 && gesture.current.distance) {
      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y
      )
      zoomTo((gesture.current.zoom * distance) / gesture.current.distance)
    } else if (points.length === 1 && zoom > 1) {
      setPan((p) => ({
        x: p.x + (event.clientX - last.x) / zoom,
        y: p.y + (event.clientY - last.y) / zoom,
      }))
    }
  }

  function pointerUp(event: React.PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    const { startX } = gesture.current
    // A horizontal swipe at 100 % turns the page.
    if (startX !== undefined && zoom === 1 && pointers.current.size === 0) {
      const dx = event.clientX - startX
      if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1)
    }
    gesture.current = { zoom }
  }

  function keyDown(event: React.KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const keys: Record<string, () => void> = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      "+": () => zoomTo(zoom * 1.5),
      "=": () => zoomTo(zoom * 1.5),
      "-": () => zoomTo(zoom / 1.5),
      "0": () => zoomTo(1),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  const download =
    image && (image.downloadHref === undefined ? image.src : image.downloadHref)
  const atStart = !loop && index === 0
  const atEnd = !loop && index === count - 1

  return (
    <>
      <ul
        data-slot="image-lightbox"
        aria-label={labels.gallery}
        className={cn(
          "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4",
          className
        )}
      >
        {images.map((img, i) => (
          <li key={`${i}-${img.src}`}>
            <button
              type="button"
              aria-label={fill(labels.open, i, img.alt)}
              onClick={() => show(i)}
              className="group/thumb block w-full overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- framework-neutral */}
              <img
                src={img.thumbnail ?? img.src}
                alt=""
                width={img.width}
                height={img.height}
                loading="lazy"
                className={cn(
                  "aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover/thumb:scale-[1.03]",
                  thumbnailClassName
                )}
              />
            </button>
          </li>
        ))}
      </ul>
      <Dialog
        open={image !== undefined}
        onOpenChange={(open) => {
          if (!open) show(null)
        }}
      >
        <DialogContent
          showCloseButton={false}
          onKeyDown={keyDown}
          className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background/95 p-0 ring-0 backdrop-blur-sm sm:max-w-none"
        >
          {image && (
            <>
              <div className="flex items-center gap-2 px-3 py-2">
                <p
                  aria-live="polite"
                  className="text-sm text-muted-foreground tabular-nums"
                >
                  {fill(labels.counter)}
                </p>
                <DialogTitle className="sr-only">{image.alt}</DialogTitle>
                <div className="ml-auto flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.zoomOut}
                    title={labels.zoomOut}
                    disabled={zoom <= MIN_ZOOM}
                    onClick={() => zoomTo(zoom / 1.5)}
                  >
                    <MinusIcon aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-14 tabular-nums"
                    aria-label={labels.resetZoom}
                    title={labels.resetZoom}
                    onClick={() => zoomTo(1)}
                  >
                    {Math.round(zoom * 100)} %
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.zoomIn}
                    title={labels.zoomIn}
                    disabled={zoom >= MAX_ZOOM}
                    onClick={() => zoomTo(zoom * 1.5)}
                  >
                    <PlusIcon aria-hidden />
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
                  <DialogClose
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={labels.close}
                        title={labels.close}
                      />
                    }
                  >
                    <XIcon aria-hidden />
                  </DialogClose>
                </div>
              </div>
              <div className="relative flex min-h-0 flex-1 items-center">
                <div
                  ref={wheel}
                  onPointerDown={pointerDown}
                  onPointerMove={pointerMove}
                  onPointerUp={pointerUp}
                  onPointerCancel={pointerUp}
                  onDoubleClick={() => zoomTo(zoom > 1 ? 1 : 2)}
                  className={cn(
                    "flex h-full w-full touch-none items-center justify-center overflow-hidden select-none",
                    zoom > 1
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-zoom-in"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- framework-neutral */}
                  <img
                    key={image.src}
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    draggable={false}
                    className="max-h-full max-w-full object-contain transition-transform duration-75 ease-out"
                    style={{
                      transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
                    }}
                  />
                </div>
                {count > 1 && (
                  <>
                    <Button
                      variant="secondary"
                      size="icon"
                      aria-label={labels.previous}
                      title={labels.previous}
                      disabled={atStart}
                      onClick={() => step(-1)}
                      className="absolute left-3 rounded-full shadow-md"
                    >
                      <ChevronLeftIcon aria-hidden />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon"
                      aria-label={labels.next}
                      title={labels.next}
                      disabled={atEnd}
                      onClick={() => step(1)}
                      className="absolute right-3 rounded-full shadow-md"
                    >
                      <ChevronRightIcon aria-hidden />
                    </Button>
                  </>
                )}
              </div>
              <DialogDescription
                className={cn(
                  "min-h-10 px-4 py-3 text-center text-sm text-foreground",
                  !image.caption && "sr-only"
                )}
              >
                {image.caption ?? image.alt}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
