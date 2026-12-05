"use client"

import * as React from "react"

import { SectionAppBadges } from "@/components/opngw/section-app-badges"
import { SectionBanner } from "@/components/opngw/section-banner"
import { SectionBlog } from "@/components/opngw/section-blog"
import { SectionContact } from "@/components/opngw/section-contact"
import { SectionContent } from "@/components/opngw/section-content"
import { SectionCta } from "@/components/opngw/section-cta"
import { SectionError } from "@/components/opngw/section-error"
import { SectionFaq } from "@/components/opngw/section-faq"
import { SectionFeatures } from "@/components/opngw/section-features"
import { SectionFooter } from "@/components/opngw/section-footer"
import { SectionGallery } from "@/components/opngw/section-gallery"
import { SectionHero } from "@/components/opngw/section-hero"
import { SectionLogoCloud } from "@/components/opngw/section-logo-cloud"
import { SectionNavbar } from "@/components/opngw/section-navbar"
import { SectionPricing } from "@/components/opngw/section-pricing"
import { SectionStats } from "@/components/opngw/section-stats"
import { SectionTeam } from "@/components/opngw/section-team"
import { SectionTestimonials } from "@/components/opngw/section-testimonials"
import { SectionTimeline } from "@/components/opngw/section-timeline"
import { cn } from "@/lib/utils"

/** One section of a page as data: its type and the props of the section component. */
export interface PageSection {
  id: string
  type: string
  props?: Record<string, unknown>
}

/** Section components by type. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SectionComponents = Record<string, React.ComponentType<any>>

/** The built-in sections by type, as stored in a CMS dynamic zone. */
export const SECTION_COMPONENTS: SectionComponents = {
  hero: SectionHero,
  "logo-cloud": SectionLogoCloud,
  features: SectionFeatures,
  stats: SectionStats,
  testimonials: SectionTestimonials,
  pricing: SectionPricing,
  faq: SectionFaq,
  cta: SectionCta,
  team: SectionTeam,
  blog: SectionBlog,
  contact: SectionContact,
  footer: SectionFooter,
  navbar: SectionNavbar,
  content: SectionContent,
  timeline: SectionTimeline,
  gallery: SectionGallery,
  "app-badges": SectionAppBadges,
  banner: SectionBanner,
  error: SectionError,
}

/** The UI texts of the page renderer. */
export interface PageRendererLabels {
  unknown: string
  select: string
  empty: string
}

export const PAGE_RENDERER_LABELS: PageRendererLabels = {
  unknown: "Unknown section type “{type}”.",
  select: "Select section {type}",
  empty: "This page has no sections yet.",
}

/**
 * Renders a page from a JSON list of sections (type + props), e.g. a CMS dynamic zone. With
 * `onSelect` the sections become selectable for an editor: a click or Enter selects one, and the
 * selected section gets an outline with its type. Unknown types render a notice instead of failing.
 */
export function PageRenderer({
  sections,
  components = SECTION_COMPONENTS,
  selectedId,
  onSelect,
  linkAs,
  labels: custom,
  className,
}: {
  sections: PageSection[]
  /** Section components by type; defaults to `SECTION_COMPONENTS`. */
  components?: SectionComponents
  /** Outlines this section when editing. */
  selectedId?: string
  /** Makes the sections selectable (editing mode). */
  onSelect?: (id: string) => void
  /** Passed to every section as `linkAs`. */
  linkAs?: React.ElementType
  labels?: Partial<PageRendererLabels>
  className?: string
}) {
  const labels = { ...PAGE_RENDERER_LABELS, ...custom }
  if (!sections.length)
    return (
      <div
        className={cn(
          "flex min-h-48 items-center justify-center p-8 text-sm text-muted-foreground",
          className
        )}
      >
        {labels.empty}
      </div>
    )
  return (
    <div data-slot="page-renderer" className={cn("flex flex-col", className)}>
      {sections.map((section) => {
        const Component = components[section.type]
        const rendered = Component ? (
          <Component {...(section.props ?? {})} linkAs={linkAs} />
        ) : (
          <div
            role="note"
            className="m-4 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground"
          >
            {labels.unknown.replace("{type}", section.type)}
          </div>
        )
        if (!onSelect)
          return <React.Fragment key={section.id}>{rendered}</React.Fragment>
        const selected = section.id === selectedId
        return (
          <div
            key={section.id}
            data-section-id={section.id}
            data-selected={selected || undefined}
            className={cn(
              // A transform contains fixed elements (floating banners) inside the section.
              "group/section relative isolate [transform:translateZ(0)] outline-offset-[-2px] transition-[outline-color]",
              selected
                ? "outline-2 outline-[var(--chart-1)] outline-solid"
                : "hover:outline-1 hover:outline-[var(--chart-1)] hover:outline-dashed"
            )}
            onClickCapture={(event) => {
              // In editing mode clicks select the section instead of following links or submitting.
              const target = event.target as HTMLElement
              if (target.closest("a, button[type=submit]"))
                event.preventDefault()
              onSelect(section.id)
            }}
          >
            <button
              type="button"
              aria-pressed={selected}
              aria-label={labels.select.replace("{type}", section.type)}
              onClick={() => onSelect(section.id)}
              className={cn(
                "absolute top-2 left-2 z-50 rounded-md bg-[var(--chart-1)] px-2 py-0.5 text-xs font-medium text-white opacity-0 shadow outline-none group-hover/section:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                selected && "opacity-100"
              )}
            >
              {section.type}
            </button>
            {rendered}
          </div>
        )
      })}
    </div>
  )
}
