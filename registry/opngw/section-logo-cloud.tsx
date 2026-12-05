"use client"

import * as React from "react"

import {
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the logo cloud. */
export type SectionLogoCloudVariant =
  "row" | "grid" | "marquee" | "cards" | "split"

/** The props of the logo cloud. */
export interface SectionLogoCloudProps extends SectionBaseProps {
  variant?: SectionLogoCloudVariant
  title?: string
  description?: string
  logos: (SectionImage & { href?: string })[]
}

function Logo({ logo }: { logo: SectionImage & { href?: string } }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo.src}
      alt={logo.alt}
      className="h-7 w-auto max-w-[9rem] object-contain opacity-70 grayscale transition hover:opacity-100 dark:invert"
    />
  )
  return logo.href ? (
    <a href={logo.href} className="inline-flex rounded-sm">
      {img}
    </a>
  ) : (
    img
  )
}

/**
 * Customer or partner logos: a single row, a bordered grid, an endless marquee (paused on hover
 * and for reduced motion), cards, or a split layout with the title beside the logos.
 */
export function SectionLogoCloud({
  id,
  variant = "row",
  title,
  description,
  logos,
  className,
}: SectionLogoCloudProps) {
  const headingId = useSectionId("logos", id)
  const heading = (
    <SectionHeading
      id={headingId}
      title={title}
      description={description}
      align={variant === "split" ? "start" : "center"}
      titleClassName="text-lg sm:text-xl font-medium"
    />
  )
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      className={cn("py-12 sm:py-16", className)}
    >
      {variant === "split" ? (
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_2fr]">
          {heading}
          <ul className="grid grid-cols-2 items-center gap-8 sm:grid-cols-4">
            {logos.map((logo) => (
              <li key={logo.src} className="flex justify-center">
                <Logo logo={logo} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {heading}
          {variant === "row" && (
            <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
              {logos.map((logo) => (
                <li key={logo.src}>
                  <Logo logo={logo} />
                </li>
              ))}
            </ul>
          )}
          {variant === "grid" && (
            <ul className="grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-4">
              {logos.map((logo) => (
                <li
                  key={logo.src}
                  className="-mt-px -ml-px flex h-24 items-center justify-center border-t border-l p-4"
                >
                  <Logo logo={logo} />
                </li>
              ))}
            </ul>
          )}
          {variant === "cards" && (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {logos.map((logo) => (
                <li
                  key={logo.src}
                  className="flex h-24 items-center justify-center rounded-xl border bg-card p-4 shadow-xs"
                >
                  <Logo logo={logo} />
                </li>
              ))}
            </ul>
          )}
          {variant === "marquee" && (
            <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
              <div className="flex w-max animate-[opngw-marquee_30s_linear_infinite] gap-16 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
                {[0, 1].map((copy) => (
                  <ul
                    key={copy}
                    aria-hidden={copy === 1 || undefined}
                    inert={copy === 1 || undefined}
                    className="flex shrink-0 items-center gap-16"
                  >
                    {logos.map((logo) => (
                      <li key={logo.src}>
                        <Logo logo={logo} />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
              <style>{`@keyframes opngw-marquee{to{transform:translateX(calc(-50% - 2rem))}}`}</style>
            </div>
          )}
        </div>
      )}
    </SectionShell>
  )
}
