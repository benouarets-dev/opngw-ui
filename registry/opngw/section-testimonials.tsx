"use client"

import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from "lucide-react"
import * as React from "react"

import {
  SectionAvatar,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The layout of the testimonials section. */
export type SectionTestimonialsVariant =
  "grid" | "carousel" | "single" | "wall" | "split"

/** One quote. */
export interface SectionTestimonial {
  quote: string
  name: string
  role?: string
  avatar?: string
  /** 1–5 stars. */
  rating?: number
  /** A company logo shown with the `single` quote. */
  logo?: SectionImage
}

/** The UI texts of the testimonials section. */
export interface SectionTestimonialsLabels {
  previous: string
  next: string
  carousel: string
  slide: string
  rating: string
}

export const SECTION_TESTIMONIALS_LABELS: SectionTestimonialsLabels = {
  previous: "Previous testimonial",
  next: "Next testimonial",
  carousel: "Testimonials",
  slide: "{n} of {total}",
  rating: "{n} out of 5 stars",
}

/** The props of the testimonials section. */
export interface SectionTestimonialsProps extends SectionBaseProps {
  variant?: SectionTestimonialsVariant
  eyebrow?: string
  title?: string
  description?: string
  items: SectionTestimonial[]
  /** The picture beside the quote of `split`. */
  image?: SectionImage
  labels?: Partial<SectionTestimonialsLabels>
}

function Stars({ rating, label }: { rating?: number; label: string }) {
  if (!rating) return null
  return (
    <div
      role="img"
      aria-label={label.replace("{n}", String(rating))}
      className="flex gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          aria-hidden
          className={cn(
            "size-4",
            n <= rating
              ? "fill-[var(--chart-3)] text-[var(--chart-3)]"
              : "text-muted-foreground/40"
          )}
        />
      ))}
    </div>
  )
}

function Card({
  item,
  labels,
  className,
}: {
  item: SectionTestimonial
  labels: SectionTestimonialsLabels
  className?: string
}) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col gap-5 rounded-2xl border bg-card p-6 shadow-xs",
        className
      )}
    >
      <Stars rating={item.rating} label={labels.rating} />
      <blockquote className="flex-1 text-sm leading-relaxed">
        <p>“{item.quote}”</p>
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <SectionAvatar name={item.name} src={item.avatar} />
        <span className="flex flex-col text-sm">
          <span className="font-semibold">{item.name}</span>
          {item.role && (
            <span className="text-muted-foreground">{item.role}</span>
          )}
        </span>
      </figcaption>
    </figure>
  )
}

/**
 * Customer quotes: a grid, a scroll-snap carousel with previous and next buttons, a single large
 * quote, a masonry "wall of love", or a quote beside a picture.
 */
export function SectionTestimonials({
  id,
  variant = "grid",
  eyebrow,
  title,
  description,
  items,
  image,
  labels: custom,
  className,
}: SectionTestimonialsProps) {
  const labels = { ...SECTION_TESTIMONIALS_LABELS, ...custom }
  const headingId = useSectionId("testimonials", id)
  const track = React.useRef<HTMLUListElement>(null)
  const [current, setCurrent] = React.useState(0)
  const go = (index: number) => {
    const el = track.current
    const target = el?.children[index] as HTMLElement | undefined
    if (!el || !target) return
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: "smooth" })
    setCurrent(index)
  }
  const first = items[0]
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      tone={variant === "wall" ? "muted" : "default"}
      className={className}
    >
      <div className="flex flex-col gap-12">
        {variant !== "single" && variant !== "split" && (
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
        )}

        {variant === "grid" && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.name + item.quote}>
                <Card item={item} labels={labels} />
              </li>
            ))}
          </ul>
        )}

        {variant === "wall" && (
          <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {items.map((item) => (
              <li
                key={item.name + item.quote}
                className="mb-4 break-inside-avoid"
              >
                <Card item={item} labels={labels} />
              </li>
            ))}
          </ul>
        )}

        {variant === "carousel" && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={labels.carousel}
            className="flex flex-col gap-6"
          >
            <ul
              ref={track}
              onScroll={(event) => {
                const el = event.currentTarget
                const child = el.children[0] as HTMLElement | undefined
                if (!child) return
                const index = Math.round(
                  el.scrollLeft / (child.offsetWidth + 16)
                )
                if (index !== current) setCurrent(index)
              }}
              className="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto pb-2"
            >
              {items.map((item, index) => (
                <li
                  key={item.name + item.quote}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={labels.slide
                    .replace("{n}", String(index + 1))
                    .replace("{total}", String(items.length))}
                  className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]"
                >
                  <Card item={item} labels={labels} />
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="icon"
                aria-label={labels.previous}
                disabled={current <= 0}
                onClick={() => go(current - 1)}
              >
                <ChevronLeftIcon />
              </Button>
              <div className="flex gap-1.5" aria-hidden>
                {items.map((item, index) => (
                  <span
                    key={item.name + item.quote}
                    className={cn(
                      "size-2 rounded-full bg-muted-foreground/30 transition",
                      index === current && "w-5 bg-foreground"
                    )}
                  />
                ))}
              </div>
              <Button
                variant="outline"
                size="icon"
                aria-label={labels.next}
                disabled={current >= items.length - 1}
                onClick={() => go(current + 1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        )}

        {variant === "single" && first && (
          <figure className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
            {eyebrow && (
              <p
                id={headingId}
                className="text-sm font-semibold tracking-wide text-[var(--chart-1)]"
              >
                {eyebrow}
              </p>
            )}
            {first.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={first.logo.src}
                alt={first.logo.alt}
                className="h-8 w-auto dark:invert"
              />
            )}
            <blockquote className="text-2xl font-medium tracking-tight text-balance sm:text-3xl">
              <p>“{first.quote}”</p>
            </blockquote>
            <figcaption className="flex flex-col items-center gap-3">
              <SectionAvatar
                name={first.name}
                src={first.avatar}
                className="size-14"
              />
              <span className="flex flex-col">
                <span className="font-semibold">{first.name}</span>
                {first.role && (
                  <span className="text-sm text-muted-foreground">
                    {first.role}
                  </span>
                )}
              </span>
            </figcaption>
          </figure>
        )}

        {variant === "split" && first && (
          <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr]">
            <SectionMedia image={image} ratio="4/5" className="max-w-sm" />
            <figure className="flex flex-col gap-6">
              {(eyebrow || title) && (
                <SectionHeading
                  id={headingId}
                  eyebrow={eyebrow}
                  title={title}
                  align="start"
                />
              )}
              <Stars rating={first.rating} label={labels.rating} />
              <blockquote className="text-xl font-medium text-balance sm:text-2xl">
                <p>“{first.quote}”</p>
              </blockquote>
              <figcaption>
                <span className="font-semibold">{first.name}</span>
                {first.role && (
                  <span className="text-muted-foreground"> · {first.role}</span>
                )}
              </figcaption>
            </figure>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
