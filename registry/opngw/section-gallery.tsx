"use client"

import * as React from "react"

import { ImageLightbox } from "@/components/opngw/image-lightbox"
import {
  type SectionBaseProps,
  SectionHeading,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the gallery. */
export type SectionGalleryVariant =
  "grid" | "masonry" | "featured" | "carousel" | "lightbox"

/** One picture of the gallery. */
export interface SectionGalleryImage {
  src: string
  alt: string
  caption?: string
}

/** The UI texts of the gallery. */
export interface SectionGalleryLabels {
  gallery: string
}

export const SECTION_GALLERY_LABELS: SectionGalleryLabels = {
  gallery: "Gallery",
}

/** The props of the gallery. */
export interface SectionGalleryProps extends SectionBaseProps {
  variant?: SectionGalleryVariant
  eyebrow?: string
  title?: string
  description?: string
  images: SectionGalleryImage[]
  labels?: Partial<SectionGalleryLabels>
}

function Picture({
  image,
  className,
  imgClassName,
}: {
  image: SectionGalleryImage
  className?: string
  imgClassName?: string
}) {
  return (
    <figure className={cn("group flex flex-col gap-2", className)}>
      <div className="overflow-hidden rounded-xl border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className={cn(
            "w-full object-cover transition duration-500 group-hover:scale-[1.03]",
            imgClassName
          )}
        />
      </div>
      {image.caption && (
        <figcaption className="text-sm text-muted-foreground">
          {image.caption}
        </figcaption>
      )}
    </figure>
  )
}

/**
 * Pictures: an even grid, a masonry of mixed formats, one large picture with smaller ones, a
 * scroll-snap strip, or a grid that opens a lightbox (`@opngw/image-lightbox`).
 */
export function SectionGallery({
  id,
  variant = "grid",
  eyebrow,
  title,
  description,
  images,
  labels: custom,
  className,
}: SectionGalleryProps) {
  const labels = { ...SECTION_GALLERY_LABELS, ...custom }
  const headingId = useSectionId("gallery", id)
  const [first, ...rest] = images
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      width="wide"
      className={className}
    >
      <div className="flex flex-col gap-12">
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {variant === "grid" && (
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {images.map((image) => (
              <li key={image.src}>
                <Picture image={image} imgClassName="aspect-[4/3]" />
              </li>
            ))}
          </ul>
        )}
        {variant === "masonry" && (
          <ul className="columns-2 gap-4 lg:columns-3">
            {images.map((image) => (
              <li key={image.src} className="mb-4 break-inside-avoid">
                <Picture image={image} />
              </li>
            ))}
          </ul>
        )}
        {variant === "featured" && first && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Picture
              image={first}
              imgClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
              className="[&>div]:h-full"
            />
            <ul className="grid grid-cols-2 gap-4">
              {rest.slice(0, 4).map((image) => (
                <li key={image.src}>
                  <Picture image={image} imgClassName="aspect-square" />
                </li>
              ))}
            </ul>
          </div>
        )}
        {variant === "carousel" && (
          <ul
            aria-label={labels.gallery}
            tabIndex={0}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-xl pb-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {images.map((image) => (
              <li
                key={image.src}
                className="w-[80%] shrink-0 snap-center sm:w-[45%] lg:w-[32%]"
              >
                <Picture image={image} imgClassName="aspect-[4/5]" />
              </li>
            ))}
          </ul>
        )}
        {variant === "lightbox" && (
          <ImageLightbox
            images={images}
            labels={{ gallery: labels.gallery }}
            thumbnailClassName="aspect-[4/3]"
          />
        )}
      </div>
    </SectionShell>
  )
}
