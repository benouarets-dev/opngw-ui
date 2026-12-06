"use client"

import { ArrowRightIcon, PlayIcon } from "lucide-react"
import * as React from "react"

import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  type SectionImage,
  SECTION_EYEBROW_TEXT,
  SectionLink,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The layout of the hero. */
export type SectionHeroVariant =
  "centered" | "split" | "video" | "form" | "logos" | "gradient"

/** The UI texts of the hero (the content comes from props). */
export interface SectionHeroLabels {
  playVideo: string
  email: string
  emailPlaceholder: string
  submit: string
  submitted: string
  logos: string
}

export const SECTION_HERO_LABELS: SectionHeroLabels = {
  playVideo: "Play video",
  email: "Email address",
  emailPlaceholder: "you@company.com",
  submit: "Get started",
  submitted: "Thanks — check your inbox.",
  logos: "Trusted by",
}

/** The props of the hero section. */
export interface SectionHeroProps extends SectionBaseProps {
  variant?: SectionHeroVariant
  /** A small pill above the title, e.g. a release note. */
  badge?: { label: string; href?: string }
  eyebrow?: string
  title: string
  description?: string
  actions?: SectionAction[]
  /** The image of `split`, the screenshot below `centered` and `gradient`, the poster of `video`. */
  image?: SectionImage
  /** A video file for `video`; without it the poster stays. */
  videoSrc?: string
  /** Logos under the hero (`logos`; also shown by other variants when given). */
  logos?: SectionImage[]
  /** A small note under the email form (`form`). */
  formNote?: string
  /** Called with the email of the `form` variant. */
  onSubmit?: (email: string) => void
  labels?: Partial<SectionHeroLabels>
  /**
   * Custom content below the calls to action (or the form), in the text column: an install
   * command, a code block, a small proof row. In `split` and `form` it sits beside the image.
   */
  children?: React.ReactNode
}

/**
 * The hero at the top of a page: centred text, a split layout with an image, a video poster that
 * plays inline, an email capture form, a logo strip, or a gradient mesh background.
 */
export function SectionHero({
  id,
  variant = "centered",
  badge,
  eyebrow,
  title,
  description,
  actions,
  image,
  videoSrc,
  logos,
  formNote,
  onSubmit,
  linkAs,
  labels: custom,
  className,
  children,
}: SectionHeroProps) {
  const labels = { ...SECTION_HERO_LABELS, ...custom }
  const headingId = useSectionId("hero", id)
  const [playing, setPlaying] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const split = variant === "split" || variant === "form"
  const align = split ? "start" : "center"

  const text = (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" && "mx-auto max-w-3xl items-center text-center"
      )}
    >
      {badge &&
        (badge.href ? (
          <SectionLink
            href={badge.href}
            linkAs={linkAs}
            className="inline-flex w-fit items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium backdrop-blur hover:bg-muted"
          >
            {badge.label}
            <ArrowRightIcon aria-hidden className="size-3" />
          </SectionLink>
        ) : (
          <span className="inline-flex w-fit rounded-full border px-3 py-1 text-xs font-medium">
            {badge.label}
          </span>
        ))}
      {eyebrow && (
        <p
          className={cn(
            "text-sm font-semibold tracking-wide",
            SECTION_EYEBROW_TEXT
          )}
        >
          {eyebrow}
        </p>
      )}
      <h1
        id={headingId}
        className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
      >
        {title}
      </h1>
      {description && (
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {variant === "form" ? (
        sent ? (
          <p role="status" className="text-sm font-medium">
            {labels.submitted}
          </p>
        ) : (
          <form
            className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              const email = String(
                new FormData(event.currentTarget).get("email") ?? ""
              )
              onSubmit?.(email)
              setSent(true)
            }}
          >
            <label className="sr-only" htmlFor={`${headingId}-email`}>
              {labels.email}
            </label>
            <Input
              id={`${headingId}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={labels.emailPlaceholder}
              className="h-10 flex-1"
            />
            <Button type="submit" size="lg">
              {labels.submit}
            </Button>
          </form>
        )
      ) : (
        <SectionActions actions={actions} linkAs={linkAs} align={align} />
      )}
      {variant === "form" && formNote && (
        <p className="text-xs text-muted-foreground">{formNote}</p>
      )}
      {children != null && (
        <div
          className={cn(
            "flex w-full min-w-0 flex-col gap-3",
            align === "center" ? "max-w-2xl items-center" : "items-start"
          )}
        >
          {children}
        </div>
      )}
    </div>
  )

  const logoStrip = logos?.length ? (
    <div className="mt-14 flex flex-col items-center gap-5">
      <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {labels.logos}
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
        {logos.map((logo) => (
          <li key={logo.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo.src}
              alt={logo.alt}
              className="h-7 w-auto opacity-70 grayscale dark:invert"
            />
          </li>
        ))}
      </ul>
    </div>
  ) : null

  return (
    <SectionShell
      id={id}
      labelledBy={headingId}
      width="wide"
      className={cn(
        "overflow-hidden",
        variant === "gradient" && "isolate",
        className
      )}
    >
      {variant === "gradient" && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-[var(--chart-1)] opacity-25 blur-3xl" />
          <div className="absolute top-20 -left-32 size-[28rem] rounded-full bg-[var(--chart-2)] opacity-20 blur-3xl" />
          <div className="absolute top-32 -right-32 size-[30rem] rounded-full bg-[var(--chart-4)] opacity-20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [mask-image:linear-gradient(to_bottom,black,transparent)] [background-size:24px_24px]" />
        </div>
      )}
      {split ? (
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {text}
          <SectionMedia
            image={image}
            ratio="4/3"
            priority
            className="shadow-xl"
          />
        </div>
      ) : (
        <>
          {text}
          {variant === "video" && image && (
            <div className="relative mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border bg-muted shadow-2xl">
              {playing && videoSrc ? (
                <video
                  src={videoSrc}
                  poster={image.src}
                  controls
                  autoPlay
                  className="aspect-video w-full"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="group relative block w-full focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="sr-only">{labels.playVideo}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="aspect-video w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
                    <span className="flex size-16 items-center justify-center rounded-full bg-background text-foreground shadow-lg transition group-hover:scale-105 sm:size-20">
                      <PlayIcon aria-hidden className="ml-1 size-7" />
                    </span>
                  </span>
                </button>
              )}
            </div>
          )}
          {(variant === "centered" || variant === "gradient") && image && (
            <SectionMedia
              image={image}
              ratio="16/9"
              className="mx-auto mt-14 max-w-5xl shadow-2xl"
            />
          )}
        </>
      )}
      {logoStrip}
    </SectionShell>
  )
}
