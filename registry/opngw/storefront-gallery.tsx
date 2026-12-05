"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExpandIcon,
  PlayIcon,
} from "lucide-react"

import { useControlled } from "@/components/opngw/commerce-format"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

/** One medium of a product: an image or a video (with a poster for its thumbnail). */
export interface GalleryMedia {
  type?: "image" | "video"
  src: string
  alt: string
  /** The thumbnail of a video. */
  poster?: string
}

/** The texts of the gallery; `{index}` and `{count}` are filled in. */
export interface StorefrontGalleryLabels {
  gallery: string
  previous: string
  next: string
  show: string
  zoom: string
  fullscreen: string
  counter: string
  video: string
}

export const STOREFRONT_GALLERY_LABELS: StorefrontGalleryLabels = {
  gallery: "Product media",
  previous: "Previous",
  next: "Next",
  show: "Show media {index}",
  zoom: "Hover to zoom",
  fullscreen: "Open full screen",
  counter: "{index} / {count}",
  video: "Video",
}

type Layout = "thumbnails-bottom" | "thumbnails-side" | "grid" | "carousel"

/**
 * The media of a product page in four layouts: a large image with thumbnails below
 * (`thumbnails-bottom`) or beside it (`thumbnails-side`), a two-column `grid` of all media, or a
 * swipeable `carousel` with dots (the phone layout). Images zoom under the pointer
 * (`zoom="hover"`) and open full screen with arrows and keyboard navigation; videos play inline.
 * `index`/`onIndexChange` control the shown medium, e.g. to jump to the image of a chosen colour.
 */
export function StorefrontGallery({
  media,
  layout = "thumbnails-bottom",
  zoom = "hover",
  index: indexProp,
  onIndexChange,
  labels: custom,
  className,
}: {
  media: GalleryMedia[]
  layout?: Layout
  /** `hover` magnifies under the pointer; `none` turns it off. Both open full screen on click. */
  zoom?: "hover" | "none"
  index?: number
  onIndexChange?: (index: number) => void
  labels?: Partial<StorefrontGalleryLabels>
  className?: string
}) {
  const labels = { ...STOREFRONT_GALLERY_LABELS, ...custom }
  const [index, setIndex] = useControlled(indexProp, 0, onIndexChange)
  const [full, setFull] = React.useState<number | null>(null)
  const count = media.length
  const go = (i: number) => setIndex((i + count) % count)
  const fill = (text: string, i: number) =>
    text.replace("{index}", String(i + 1)).replace("{count}", String(count))

  if (layout === "grid") {
    return (
      <div
        data-slot="storefront-gallery"
        aria-label={labels.gallery}
        role="group"
        className={cn("grid grid-cols-2 gap-2", className)}
      >
        {media.map((m, i) => (
          <MediaView
            key={m.src}
            medium={m}
            zoom={zoom}
            labels={labels}
            onOpen={() => setFull(i)}
            className={cn(i === 0 && count % 2 === 1 && "col-span-2")}
          />
        ))}
        <FullScreen
          media={media}
          index={full}
          onIndexChange={setFull}
          labels={labels}
        />
      </div>
    )
  }

  if (layout === "carousel") {
    return (
      <div
        data-slot="storefront-gallery"
        role="group"
        aria-roledescription="carousel"
        aria-label={labels.gallery}
        className={cn("relative", className)}
      >
        <div
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-xl"
          onScroll={(e) => {
            const el = e.currentTarget
            const i = Math.round(el.scrollLeft / el.clientWidth)
            if (i !== index) setIndex(i)
          }}
          ref={(el) => {
            // Scroll to the controlled index when it changes from outside.
            if (
              el &&
              Math.round(el.scrollLeft / (el.clientWidth || 1)) !== index
            )
              el.scrollTo({ left: index * el.clientWidth })
          }}
        >
          {media.map((m, i) => (
            <div
              key={m.src}
              className="w-full shrink-0 snap-center"
              role="group"
              aria-roledescription="slide"
              aria-label={fill(labels.counter, i)}
            >
              <MediaView
                medium={m}
                zoom="none"
                labels={labels}
                onOpen={() => setFull(i)}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-1.5">
          {media.map((m, i) => (
            <button
              key={m.src}
              type="button"
              aria-label={fill(labels.show, i)}
              aria-current={i === index}
              onClick={() => go(i)}
              className={cn(
                "h-1.5 rounded-full transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                i === index
                  ? "w-5 bg-foreground"
                  : "w-1.5 bg-muted-foreground/40"
              )}
            />
          ))}
        </div>
        <FullScreen
          media={media}
          index={full}
          onIndexChange={setFull}
          labels={labels}
        />
      </div>
    )
  }

  const side = layout === "thumbnails-side"
  const current = media[index] ?? media[0]
  return (
    <div
      data-slot="storefront-gallery"
      role="group"
      aria-label={labels.gallery}
      className={cn(
        "flex gap-3",
        side ? "flex-row-reverse" : "flex-col",
        className
      )}
    >
      <div className="relative min-w-0 flex-1">
        {current && (
          <MediaView
            key={current.src}
            medium={current}
            zoom={zoom}
            labels={labels}
            onOpen={() => setFull(index)}
          />
        )}
        {count > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon-sm"
              className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full shadow-sm"
              aria-label={labels.previous}
              onClick={() => go(index - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="secondary"
              size="icon-sm"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full shadow-sm"
              aria-label={labels.next}
              onClick={() => go(index + 1)}
            >
              <ChevronRightIcon />
            </Button>
            <span className="absolute bottom-2 left-2 rounded-md bg-background/80 px-1.5 py-0.5 text-xs tabular-nums backdrop-blur">
              {fill(labels.counter, index)}
            </span>
          </>
        )}
      </div>
      {count > 1 && (
        <div
          className={cn(
            "flex [scrollbar-width:thin] gap-2 overflow-auto",
            side ? "w-16 shrink-0 flex-col sm:w-20" : "flex-row"
          )}
        >
          {media.map((m, i) => (
            <button
              key={m.src}
              type="button"
              aria-label={fill(labels.show, i)}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-20",
                i === index
                  ? "border-foreground"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.poster ?? m.src}
                alt=""
                className="size-full object-cover"
              />
              {m.type === "video" && (
                <PlayIcon
                  aria-hidden
                  className="absolute inset-0 m-auto size-5 fill-white text-white drop-shadow"
                />
              )}
            </button>
          ))}
        </div>
      )}
      <FullScreen
        media={media}
        index={full}
        onIndexChange={setFull}
        labels={labels}
      />
    </div>
  )
}

/** One image (zooming under the pointer) or video. */
function MediaView({
  medium,
  zoom,
  labels,
  onOpen,
  className,
}: {
  medium: GalleryMedia
  zoom: "hover" | "none"
  labels: StorefrontGalleryLabels
  onOpen: () => void
  className?: string
}) {
  const [origin, setOrigin] = React.useState<string | null>(null)
  if (medium.type === "video") {
    return (
      <video
        src={medium.src}
        poster={medium.poster}
        controls
        playsInline
        aria-label={medium.alt}
        className={cn(
          "aspect-square w-full rounded-xl bg-muted object-cover",
          className
        )}
      />
    )
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${labels.fullscreen}: ${medium.alt}`}
      onPointerMove={(e) => {
        if (zoom !== "hover" || e.pointerType !== "mouse") return
        const r = e.currentTarget.getBoundingClientRect()
        setOrigin(
          `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`
        )
      }}
      onPointerLeave={() => setOrigin(null)}
      className={cn(
        "group/media relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={medium.src}
        alt={medium.alt}
        className="size-full object-cover transition-transform duration-200"
        style={
          origin
            ? { transform: "scale(2)", transformOrigin: origin }
            : undefined
        }
      />
      <ExpandIcon
        aria-hidden
        className="absolute right-2 bottom-2 size-7 rounded-full bg-background/80 p-1.5 opacity-0 transition group-hover/media:opacity-100"
      />
    </button>
  )
}

function FullScreen({
  media,
  index,
  onIndexChange,
  labels,
}: {
  media: GalleryMedia[]
  index: number | null
  onIndexChange: (index: number | null) => void
  labels: StorefrontGalleryLabels
}) {
  const count = media.length
  const m = index === null ? undefined : media[index]
  const go = (d: number) =>
    index !== null && onIndexChange((index + d + count) % count)
  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => !open && onIndexChange(null)}
    >
      <DialogContent
        className="flex h-[90svh] max-w-[calc(100%-2rem)] flex-col sm:max-w-4xl"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1)
          if (e.key === "ArrowLeft") go(-1)
        }}
      >
        <DialogTitle className="text-sm">
          {m?.alt}{" "}
          <span className="font-normal text-muted-foreground tabular-nums">
            {index !== null &&
              labels.counter
                .replace("{index}", String(index + 1))
                .replace("{count}", String(count))}
          </span>
        </DialogTitle>
        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          {m &&
            (m.type === "video" ? (
              <video
                src={m.src}
                poster={m.poster}
                controls
                className="max-h-full max-w-full"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={m.src}
                alt={m.alt}
                className="max-h-full max-w-full rounded-lg object-contain"
              />
            ))}
          {count > 1 && (
            <>
              <Button
                variant="secondary"
                size="icon"
                className="absolute left-0 rounded-full"
                aria-label={labels.previous}
                onClick={() => go(-1)}
              >
                <ChevronLeftIcon />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-0 rounded-full"
                aria-label={labels.next}
                onClick={() => go(1)}
              >
                <ChevronRightIcon />
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
