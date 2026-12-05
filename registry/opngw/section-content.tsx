"use client"

import * as React from "react"

import { Prose } from "@/components/opngw/prose"
import {
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the content section. */
export type SectionContentVariant =
  "prose" | "split" | "image" | "columns" | "quote"

/** A block of the content body, so a body can be stored as JSON. */
export type SectionContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "quote"; text: string; cite?: string }
  | { type: "image"; src: string; alt: string; caption?: string }

/** The props of the content section. */
export interface SectionContentProps extends SectionBaseProps {
  variant?: SectionContentVariant
  eyebrow?: string
  title?: string
  /** A lead paragraph under the title. */
  lead?: string
  /** The body as blocks. */
  body?: SectionContentBlock[]
  /** The image of `image`. */
  image?: SectionImage
  /** Put the image on the left (`image`). */
  imageFirst?: boolean
  /** The pull quote of `quote`. */
  quote?: { text: string; cite?: string }
  actions?: SectionAction[]
}

/** Renders content blocks inside `Prose`. */
export function ContentBlocks({ blocks }: { blocks?: SectionContentBlock[] }) {
  return (
    <>
      {blocks?.map((block, index) => {
        switch (block.type) {
          case "heading":
            return <h3 key={index}>{block.text}</h3>
          case "list": {
            const List = block.ordered ? "ol" : "ul"
            return (
              <List key={index}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </List>
            )
          }
          case "quote":
            return (
              <blockquote key={index}>
                <p>{block.text}</p>
                {block.cite && <footer>— {block.cite}</footer>}
              </blockquote>
            )
          case "image":
            return (
              <figure key={index}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.src}
                  alt={block.alt}
                  className="rounded-xl border"
                />
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            )
          default:
            return <p key={index}>{block.text}</p>
        }
      })}
    </>
  )
}

/**
 * Rich text on a page: a readable article column, a split layout with the title beside the text,
 * text beside an image, two text columns, or a large pull quote with the text.
 */
export function SectionContent({
  id,
  variant = "prose",
  eyebrow,
  title,
  lead,
  body,
  image,
  imageFirst,
  quote,
  actions,
  linkAs,
  className,
}: SectionContentProps) {
  const headingId = useSectionId("content", id)
  const heading = (
    <SectionHeading
      id={headingId}
      eyebrow={eyebrow}
      title={title}
      description={lead}
      align="start"
    />
  )
  const prose = (
    <Prose
      className={cn(
        "max-w-none",
        variant === "columns" && "md:columns-2 md:gap-10"
      )}
    >
      <ContentBlocks blocks={body} />
    </Prose>
  )
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      width={variant === "prose" ? "narrow" : "default"}
      className={className}
    >
      {variant === "split" ? (
        <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            {heading}
            <SectionActions
              actions={actions}
              linkAs={linkAs}
              align="start"
              size="default"
            />
          </div>
          {prose}
        </div>
      ) : variant === "image" ? (
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div
            className={cn("flex flex-col gap-6", imageFirst && "lg:order-2")}
          >
            {heading}
            {prose}
            <SectionActions
              actions={actions}
              linkAs={linkAs}
              align="start"
              size="default"
            />
          </div>
          <SectionMedia
            image={image}
            ratio="4/5"
            className="mx-auto w-full max-w-md"
          />
        </div>
      ) : variant === "quote" ? (
        <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <div className="flex flex-col gap-6">
            {heading}
            {prose}
          </div>
          {quote && (
            <figure className="flex flex-col gap-4 self-start border-l-4 border-[var(--chart-1)] pl-6">
              <blockquote className="text-2xl font-medium tracking-tight text-balance">
                <p>“{quote.text}”</p>
              </blockquote>
              {quote.cite && (
                <figcaption className="text-sm text-muted-foreground">
                  — {quote.cite}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {heading}
          {prose}
          <SectionActions
            actions={actions}
            linkAs={linkAs}
            align="start"
            size="default"
          />
        </div>
      )}
    </SectionShell>
  )
}
