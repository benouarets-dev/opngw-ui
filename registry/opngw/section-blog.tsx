"use client"

import { ArrowRightIcon } from "lucide-react"
import * as React from "react"

import {
  SectionActions,
  type SectionAction,
  SectionAvatar,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionLink,
  SectionMedia,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the blog section. */
export type SectionBlogVariant =
  "cards" | "featured" | "list" | "minimal" | "horizontal"

/** One post. */
export interface SectionBlogPost {
  title: string
  href: string
  excerpt?: string
  image?: SectionImage
  category?: string
  /** An ISO date; shown with `locale`. */
  date?: string
  readingTime?: string
  author?: { name: string; avatar?: string }
}

/** The UI texts of the blog section. */
export interface SectionBlogLabels {
  readMore: string
}

export const SECTION_BLOG_LABELS: SectionBlogLabels = {
  readMore: "Read more",
}

/** The props of the blog section. */
export interface SectionBlogProps extends SectionBaseProps {
  variant?: SectionBlogVariant
  eyebrow?: string
  title?: string
  description?: string
  posts: SectionBlogPost[]
  /** A link to all posts. */
  actions?: SectionAction[]
  /** The locale of the dates (`en`, `de`, …). */
  locale?: string
  labels?: Partial<SectionBlogLabels>
}

function Meta({ post, locale }: { post: SectionBlogPost; locale: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      {post.category && (
        <span className="font-medium text-[var(--chart-1)]">
          {post.category}
        </span>
      )}
      {post.date && (
        <time dateTime={post.date}>
          {new Date(post.date).toLocaleDateString(locale ?? "en-US", {
            dateStyle: "medium",
            timeZone: "UTC",
          })}
        </time>
      )}
      {post.readingTime && <span>· {post.readingTime}</span>}
    </p>
  )
}

function Author({ post }: { post: SectionBlogPost }) {
  if (!post.author) return null
  return (
    <p className="flex items-center gap-2 text-sm">
      <SectionAvatar
        name={post.author.name}
        src={post.author.avatar}
        className="size-7 text-xs"
      />
      {post.author.name}
    </p>
  )
}

/**
 * Blog posts: image cards, one featured post beside a list, a dated list with excerpts, a minimal
 * title list, or horizontal cards. Titles are the links; the whole card is clickable.
 */
export function SectionBlog({
  id,
  variant = "cards",
  eyebrow,
  title,
  description,
  posts,
  actions,
  locale = "en-US",
  linkAs,
  labels: custom,
  className,
}: SectionBlogProps) {
  const labels = { ...SECTION_BLOG_LABELS, ...custom }
  const headingId = useSectionId("blog", id)
  const postTitle = (post: SectionBlogPost, size = "text-lg") => (
    <h3 className={cn("font-semibold tracking-tight", size)}>
      <SectionLink
        href={post.href}
        linkAs={linkAs}
        className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
      >
        {post.title}
      </SectionLink>
    </h3>
  )
  const [lead, ...rest] = posts
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      className={className}
    >
      <div className="flex flex-col gap-12">
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {variant === "cards" && (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li
                key={post.href}
                className="group relative flex flex-col gap-4"
              >
                <SectionMedia
                  image={post.image}
                  imgClassName="transition group-hover:scale-[1.03]"
                />
                <Meta post={post} locale={locale} />
                {postTitle(post)}
                {post.excerpt && (
                  <p className="line-clamp-3 text-sm text-muted-foreground">
                    {post.excerpt}
                  </p>
                )}
                <Author post={post} />
              </li>
            ))}
          </ul>
        )}
        {variant === "featured" && lead && (
          <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
            <article className="group relative flex flex-col gap-4">
              <SectionMedia
                image={lead.image}
                imgClassName="transition group-hover:scale-[1.02]"
              />
              <Meta post={lead} locale={locale} />
              {postTitle(lead, "text-2xl sm:text-3xl")}
              {lead.excerpt && (
                <p className="text-muted-foreground">{lead.excerpt}</p>
              )}
              <Author post={lead} />
            </article>
            <ul className="flex flex-col divide-y">
              {rest.map((post) => (
                <li
                  key={post.href}
                  className="relative flex flex-col gap-2 py-5 first:pt-0"
                >
                  <Meta post={post} locale={locale} />
                  {postTitle(post, "text-base")}
                  {post.excerpt && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {variant === "list" && (
          <ul className="mx-auto flex w-full max-w-3xl flex-col divide-y">
            {posts.map((post) => (
              <li
                key={post.href}
                className="relative grid gap-2 py-8 sm:grid-cols-[10rem_1fr] sm:gap-8"
              >
                <Meta post={post} locale={locale} />
                <div className="flex flex-col gap-2">
                  {postTitle(post, "text-xl")}
                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1 text-sm font-medium">
                    {labels.readMore}
                    <ArrowRightIcon aria-hidden className="size-3.5" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        {variant === "minimal" && (
          <ul className="mx-auto flex w-full max-w-3xl flex-col">
            {posts.map((post) => (
              <li
                key={post.href}
                className="relative flex flex-col justify-between gap-1 border-b py-4 sm:flex-row sm:items-baseline sm:gap-6"
              >
                {postTitle(post, "text-base")}
                <Meta post={post} locale={locale} />
              </li>
            ))}
          </ul>
        )}
        {variant === "horizontal" && (
          <ul className="grid gap-6 lg:grid-cols-2">
            {posts.map((post) => (
              <li
                key={post.href}
                className="group relative grid gap-4 rounded-2xl border bg-card p-4 shadow-xs sm:grid-cols-[12rem_1fr]"
              >
                <SectionMedia
                  image={post.image}
                  ratio="4/3"
                  className="rounded-lg"
                />
                <div className="flex flex-col gap-2 py-1">
                  <Meta post={post} locale={locale} />
                  {postTitle(post, "text-base")}
                  {post.excerpt && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                  )}
                  <Author post={post} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <SectionActions actions={actions} linkAs={linkAs} size="default" />
      </div>
    </SectionShell>
  )
}
