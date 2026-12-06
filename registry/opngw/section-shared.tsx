"use client"

import {
  BarChart3Icon,
  CheckIcon,
  ClockIcon,
  CloudIcon,
  Code2Icon,
  DatabaseIcon,
  GlobeIcon,
  HeartIcon,
  LayersIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  RocketIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon,
  WorkflowIcon,
  ZapIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A link of a section: a label and a target. */
export interface SectionLinkItem {
  label: string
  href: string
}

/** A call to action: a link drawn as a button. */
export interface SectionAction extends SectionLinkItem {
  /** `primary` (default) or `secondary`; `ghost` draws a text link. */
  kind?: "primary" | "secondary" | "ghost"
}

/** An image of a section; `alt` is required unless the image is decorative (`alt: ""`). */
export interface SectionImage {
  src: string
  alt: string
}

/** The shared props of every page section. */
export interface SectionBaseProps {
  /** The anchor id of the section (`#pricing`). */
  id?: string
  /** A framework link (Next.js `Link`); links render as `<a>` by default. */
  linkAs?: React.ElementType
  className?: string
}

/** The background tone of a section. */
export type SectionTone = "default" | "muted" | "accent" | "inverted"

const TONES: Record<SectionTone, string> = {
  default: "bg-background text-foreground",
  muted: "bg-muted/40 text-foreground",
  accent:
    "bg-[color-mix(in_oklab,var(--chart-1)_10%,var(--background))] text-foreground",
  inverted: "bg-foreground text-background",
}

/**
 * The frame of a page section: a `<section>` with vertical rhythm, a tone and a centred container
 * of `max-w-6xl` (or `narrow` for text, `wide` for galleries).
 */
export function SectionShell({
  id,
  tone = "default",
  width = "default",
  labelledBy,
  className,
  containerClassName,
  children,
  as: As = "section",
}: {
  id?: string
  tone?: SectionTone
  width?: "narrow" | "default" | "wide" | "full"
  labelledBy?: string
  className?: string
  containerClassName?: string
  children: React.ReactNode
  as?: "section" | "header" | "footer" | "div" | "main"
}) {
  return (
    <As
      id={id}
      aria-labelledby={labelledBy}
      className={cn("relative w-full py-16 sm:py-24", TONES[tone], className)}
    >
      <div
        className={cn(
          "relative mx-auto w-full px-4 sm:px-6",
          width === "narrow" && "max-w-3xl",
          width === "default" && "max-w-6xl",
          width === "wide" && "max-w-7xl",
          containerClassName
        )}
      >
        {children}
      </div>
    </As>
  )
}

/**
 * The text colour of eyebrows and small labels: monochrome, the surrounding text colour
 * (`currentColor`) at 70 %, so it reads as secondary yet keeps AA contrast on light, dark and
 * inverted backgrounds (a fixed token such as `text-muted-foreground` fails on `inverted`).
 */
export const SECTION_EYEBROW_TEXT =
  "text-[color-mix(in_oklab,currentColor_70%,transparent)]"

/** The eyebrow, title and description at the top of a section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "center",
  level = 2,
  className,
  titleClassName,
}: {
  id?: string
  eyebrow?: string
  title?: string
  description?: string
  align?: "center" | "start"
  level?: 1 | 2
  className?: string
  titleClassName?: string
}) {
  if (!eyebrow && !title && !description) return null
  const Heading = level === 1 ? "h1" : "h2"
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-3",
        align === "center" && "mx-auto items-center text-center",
        className
      )}
    >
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
      {title && (
        <Heading
          id={id}
          className={cn(
            "text-3xl font-semibold tracking-tight text-balance sm:text-4xl",
            level === 1 && "text-4xl sm:text-5xl lg:text-6xl",
            titleClassName
          )}
        >
          {title}
        </Heading>
      )}
      {description && (
        <p className="text-base text-pretty opacity-75 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  )
}

/** A plain link rendered through `linkAs` (or `<a>`). */
export function SectionLink({
  href,
  linkAs: LinkAs = "a",
  className,
  children,
  ...rest
}: {
  href: string
  linkAs?: React.ElementType
  className?: string
  children: React.ReactNode
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <LinkAs href={href} className={className} {...rest}>
      {children}
    </LinkAs>
  )
}

/** Calls to action as buttons rendered as links. */
export function SectionActions({
  actions,
  linkAs: LinkAs = "a",
  align = "center",
  size = "lg",
  inverted,
  className,
}: {
  actions?: SectionAction[]
  linkAs?: React.ElementType
  align?: "center" | "start"
  size?: "default" | "lg" | "sm"
  /** On an inverted (dark on light) background. */
  inverted?: boolean
  className?: string
}) {
  if (!actions?.length) return null
  return (
    <div
      className={cn(
        "flex flex-wrap gap-3",
        align === "center" && "justify-center",
        className
      )}
    >
      {actions.map((action) => (
        <Button
          key={action.label + action.href}
          size={size}
          variant={
            action.kind === "secondary"
              ? "outline"
              : action.kind === "ghost"
                ? "link"
                : "default"
          }
          nativeButton={false}
          className={cn(
            inverted &&
              action.kind !== "secondary" &&
              action.kind !== "ghost" &&
              "bg-background text-foreground hover:bg-background/90",
            inverted &&
              action.kind === "secondary" &&
              "border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background",
            inverted && action.kind === "ghost" && "text-background"
          )}
          render={<LinkAs href={action.href} />}
        >
          {action.label}
        </Button>
      ))}
    </div>
  )
}

/** An image with a fixed aspect ratio that covers its box. */
export function SectionMedia({
  image,
  ratio = "16/9",
  className,
  imgClassName,
  priority,
}: {
  image?: SectionImage
  ratio?: "16/9" | "4/3" | "1/1" | "4/5" | "3/2" | "21/9" | "auto"
  className?: string
  imgClassName?: string
  priority?: boolean
}) {
  if (!image) return null
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border bg-muted",
        className
      )}
      style={ratio === "auto" ? undefined : { aspectRatio: ratio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        loading={priority ? "eager" : "lazy"}
        className={cn(
          "size-full object-cover",
          ratio === "auto" && "h-auto",
          imgClassName
        )}
      />
    </div>
  )
}

/** Initials of a name for avatar fallbacks. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")
}

/** A round avatar from an image or initials. */
export function SectionAvatar({
  name,
  src,
  className,
}: {
  name: string
  src?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </span>
  )
}

/** A stable id from a prefix and React's `useId`, usable in `aria-labelledby`. */
export function useSectionId(prefix: string, id?: string) {
  const auto = React.useId()
  return `${id ?? prefix}-${auto.replace(/[^a-zA-Z0-9]/g, "")}`
}

/**
 * The icons a section can name in its JSON props (`icon: "zap"`), so pages stored as data can carry
 * icons. Unknown names render nothing.
 */
export const SECTION_ICONS = {
  chart: BarChart3Icon,
  check: CheckIcon,
  clock: ClockIcon,
  cloud: CloudIcon,
  code: Code2Icon,
  database: DatabaseIcon,
  globe: GlobeIcon,
  heart: HeartIcon,
  layers: LayersIcon,
  lock: LockIcon,
  mail: MailIcon,
  "map-pin": MapPinIcon,
  phone: PhoneIcon,
  rocket: RocketIcon,
  shield: ShieldCheckIcon,
  sparkles: SparklesIcon,
  star: StarIcon,
  users: UsersIcon,
  workflow: WorkflowIcon,
  zap: ZapIcon,
} as const

/** The name of a section icon. */
export type SectionIconName = keyof typeof SECTION_ICONS

/** An icon of `SECTION_ICONS` by name. */
export function SectionIcon({
  name,
  className,
}: {
  name?: string
  className?: string
}) {
  const Icon = name ? SECTION_ICONS[name as SectionIconName] : undefined
  if (!Icon) return null
  return <Icon aria-hidden className={cn("size-5", className)} />
}

/**
 * A tinted square around a decorative icon, in one neutral treatment for every tile (colour by
 * position would suggest a meaning the items do not have).
 */
export function IconTile({
  name,
  className,
}: {
  name?: string
  /** @deprecated Ignored: icons are neutral, colour by position is not a series colour. */
  color?: number
  className?: string
}) {
  if (!name) return null
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground",
        className
      )}
    >
      <SectionIcon name={name} />
    </span>
  )
}
