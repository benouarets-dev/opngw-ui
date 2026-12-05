"use client"

import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
  FileTextIcon,
  SearchIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import * as React from "react"

import { formatDate, formatNumber } from "@/components/opngw/commerce-format"
import { EmptyState } from "@/components/opngw/empty-state"
import { renderMarkdown } from "@/components/opngw/markdown-editor"
import { OnThisPage, type PageHeading } from "@/components/opngw/on-this-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A category of the help centre. */
export interface HelpCategory {
  id: string
  title: string
  description?: string
  /** An icon component (lucide) shown on the card. */
  icon?: React.ComponentType<{ className?: string }>
  href: string
  /** Sections inside the category, in order. */
  sections?: { id: string; title: string }[]
}

/** Who can read an article. */
export type ArticleVisibility = "public" | "signed-in" | "internal" | "draft"

/** An article of the help centre; the body is Markdown. */
export interface HelpArticle {
  id: string
  title: string
  href: string
  categoryId: string
  sectionId?: string
  /** One or two sentences under the title and in search results. */
  excerpt?: string
  /** Markdown; `##` and `###` headings make the table of contents. */
  body?: string
  /** ISO date of the last update. */
  updatedAt: string
  author?: string
  views?: number
  /** Share of "yes" votes of "Was this helpful?", 0–1. */
  helpfulRatio?: number
  readingMinutes?: number
  visibility?: ArticleVisibility
  tags?: string[]
  /** Pinned to the top of popular lists. */
  promoted?: boolean
}

/** The answer of "Was this helpful?". */
export interface ArticleFeedbackValue {
  articleId: string
  helpful: boolean
  /** The reason picked after "No". */
  reason?: string
  comment?: string
}

/** The texts of the help centre. */
export interface KnowledgeBaseLabels {
  homeTitle: string
  homeSubtitle: string
  searchPlaceholder: string
  searchLabel: string
  noResults: string
  noResultsHint: string
  viewAllResults: string
  categories: string
  popular: string
  promoted: string
  articles: (count: number) => string
  helpCenter: string
  updated: string
  minutes: (count: number) => string
  views: (count: number) => string
  related: string
  onThisPage: string
  helpfulQuestion: string
  yes: string
  no: string
  thanks: string
  whyNot: string
  reasons: string[]
  commentPlaceholder: string
  sendFeedback: string
  helpfulShare: (percent: number) => string
  contactTitle: string
  contactDescription: string
  allCategories: string
  emptySection: string
  visibility: Record<ArticleVisibility, string>
}

export const KNOWLEDGE_BASE_LABELS: KnowledgeBaseLabels = {
  homeTitle: "How can we help?",
  homeSubtitle: "Search the help centre or browse the categories.",
  searchPlaceholder: "Search articles…",
  searchLabel: "Search the help centre",
  noResults: "No articles found",
  noResultsHint: "Try other words or contact us.",
  viewAllResults: "View all results",
  categories: "Categories",
  popular: "Popular articles",
  promoted: "Promoted",
  articles: (count) => `${count} ${count === 1 ? "article" : "articles"}`,
  helpCenter: "Help centre",
  updated: "Updated",
  minutes: (count) => `${count} min read`,
  views: (count) => `${count} views`,
  related: "Related articles",
  onThisPage: "On this page",
  helpfulQuestion: "Was this article helpful?",
  yes: "Yes",
  no: "No",
  thanks: "Thanks for your feedback!",
  whyNot: "What was missing?",
  reasons: [
    "It didn't answer my question",
    "It's hard to understand",
    "It's out of date",
    "Something else",
  ],
  commentPlaceholder: "Tell us more (optional)",
  sendFeedback: "Send feedback",
  helpfulShare: (percent) => `${percent}% found this helpful`,
  contactTitle: "Still need help?",
  contactDescription: "Our team answers within one business day.",
  allCategories: "All categories",
  emptySection: "No articles yet.",
  visibility: {
    public: "Public",
    "signed-in": "Signed-in users",
    internal: "Internal",
    draft: "Draft",
  },
}

function useLabels(custom?: Partial<KnowledgeBaseLabels>) {
  return { ...KNOWLEDGE_BASE_LABELS, ...custom }
}

/**
 * Ranks articles for a query: with `match: "all"` (default) every word must match the title,
 * excerpt, tags or body; with `"any"` (ticket deflection) one word of three or more letters is
 * enough. Title hits count most. Returns the best `limit` articles.
 */
export function searchArticles(
  articles: HelpArticle[],
  query: string,
  limit = 20,
  { match = "all" }: { match?: "all" | "any" } = {}
): HelpArticle[] {
  const words = query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => (match === "any" ? w.length >= 3 : w.length > 0))
  if (words.length === 0) return []
  const scored: { article: HelpArticle; score: number }[] = []
  for (const article of articles) {
    const title = article.title.toLowerCase()
    const excerpt = (article.excerpt ?? "").toLowerCase()
    const tags = (article.tags ?? []).join(" ").toLowerCase()
    const body = (article.body ?? "").toLowerCase()
    let score = 0
    let all = true
    for (const word of words) {
      const s =
        (title.includes(word) ? 6 : 0) +
        (tags.includes(word) ? 3 : 0) +
        (excerpt.includes(word) ? 2 : 0) +
        (body.includes(word) ? 1 : 0)
      if (s === 0) all = false
      score += s
    }
    if (match === "any" ? score > 0 : all)
      scored.push({ article, score: score + (article.views ?? 0) / 1e6 })
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.article)
}

/** Marks the query's words in a text. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.split(/\s+/).filter(Boolean)
  if (words.length === 0) return <>{text}</>
  const pattern = new RegExp(
    `(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi"
  )
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-sm bg-warning/25 text-foreground dark:bg-warning/30"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  )
}

/**
 * The help centre's search field with instant results: a combobox that lists the best articles
 * while typing (arrow keys, Enter opens, Escape closes) and a "View all results" row that calls
 * `onSubmit`. `search` replaces the built-in ranking (e.g. a server search) and must be sync.
 */
export function HelpSearch({
  articles,
  categories = [],
  search = searchArticles,
  onSubmit,
  onOpenArticle,
  size = "lg",
  limit = 6,
  defaultQuery = "",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  articles: HelpArticle[]
  categories?: HelpCategory[]
  search?: (articles: HelpArticle[], query: string) => HelpArticle[]
  /** Enter without a chosen result, or "View all results". */
  onSubmit?: (query: string) => void
  /** A chosen result; without it the result's link is followed. */
  onOpenArticle?: (article: HelpArticle) => void
  size?: "default" | "lg"
  limit?: number
  defaultQuery?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const id = React.useId()
  const [query, setQuery] = React.useState(defaultQuery)
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const results = React.useMemo(
    () => search(articles, query).slice(0, limit),
    [articles, query, search, limit]
  )
  const category = (cid: string) => categories.find((c) => c.id === cid)
  const show = open && query.trim().length > 0
  const choose = (article: HelpArticle) => {
    setOpen(false)
    onOpenArticle?.(article)
  }
  return (
    <div
      className={cn("relative w-full", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOpen(false)
      }}
    >
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          if (active >= 0 && results[active]) choose(results[active])
          else {
            setOpen(false)
            onSubmit?.(query)
          }
        }}
      >
        <SearchIcon
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground",
            size === "lg" ? "size-5" : "size-4"
          )}
        />
        <input
          type="search"
          role="combobox"
          aria-expanded={show}
          aria-controls={`${id}-results`}
          aria-activedescendant={active >= 0 ? `${id}-r${active}` : undefined}
          aria-autocomplete="list"
          aria-label={labels.searchLabel}
          placeholder={labels.searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              setOpen(true)
              setActive((a) => Math.min(a + 1, results.length - 1))
            } else if (event.key === "ArrowUp") {
              event.preventDefault()
              setActive((a) => Math.max(a - 1, -1))
            } else if (event.key === "Escape") {
              setOpen(false)
            }
          }}
          className={cn(
            "w-full rounded-xl border bg-background text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            size === "lg"
              ? "h-12 pr-4 pl-11 text-base"
              : "h-9 pr-3 pl-9 text-sm"
          )}
        />
      </form>
      {show && (
        <div
          id={`${id}-results`}
          role="listbox"
          aria-label={labels.searchLabel}
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg"
        >
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium">{labels.noResults}</p>
              <p className="text-sm text-muted-foreground">
                {labels.noResultsHint}
              </p>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto p-1">
              {results.map((article, i) => (
                <li
                  key={article.id}
                  id={`${id}-r${i}`}
                  role="option"
                  aria-selected={i === active}
                >
                  <LinkAs
                    href={article.href}
                    tabIndex={-1}
                    onMouseEnter={() => setActive(i)}
                    onClick={(event: React.MouseEvent) => {
                      if (onOpenArticle) {
                        event.preventDefault()
                        choose(article)
                      }
                    }}
                    className={cn(
                      "flex gap-3 rounded-lg px-3 py-2 text-left",
                      i === active && "bg-accent text-accent-foreground"
                    )}
                  >
                    <FileTextIcon
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        <Highlight text={article.title} query={query} />
                      </span>
                      {article.excerpt && (
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                          <Highlight text={article.excerpt} query={query} />
                        </span>
                      )}
                      {category(article.categoryId) && (
                        <span className="text-xs text-muted-foreground">
                          {category(article.categoryId)!.title}
                        </span>
                      )}
                    </span>
                  </LinkAs>
                </li>
              ))}
            </ul>
          )}
          {onSubmit && results.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onSubmit(query)
              }}
              className="flex w-full items-center justify-between border-t px-4 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {labels.viewAllResults}
              <ArrowRightIcon aria-hidden className="size-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** A category as a card: icon, title, description and article count. */
export function HelpCategoryCard({
  category,
  count,
  variant = "card",
  linkAs: LinkAs = "a",
  labels: custom,
}: {
  category: HelpCategory
  count: number
  variant?: "card" | "row"
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
}) {
  const labels = useLabels(custom)
  const Icon = category.icon ?? BookOpenIcon
  return (
    <LinkAs
      href={category.href}
      className={cn(
        "group flex rounded-xl border bg-card text-card-foreground transition-colors hover:border-foreground/20 hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        variant === "card" ? "flex-col gap-3 p-5" : "items-center gap-3 p-3"
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
          variant === "card" ? "size-10" : "size-8"
        )}
      >
        <Icon className={variant === "card" ? "size-5" : "size-4"} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-medium">{category.title}</span>
        {variant === "card" && category.description && (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {category.description}
          </span>
        )}
        <span className="text-xs text-muted-foreground">
          {labels.articles(count)}
        </span>
      </span>
      {variant === "row" && (
        <ArrowRightIcon
          aria-hidden
          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        />
      )}
    </LinkAs>
  )
}

/** A plain list of article links with an icon, optional excerpt and meta. */
export function HelpArticleList({
  articles,
  showExcerpt = false,
  numbered = false,
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  articles: HelpArticle[]
  showExcerpt?: boolean
  /** Numbers the rows (a top-N list). */
  numbered?: boolean
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  if (articles.length === 0)
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        {labels.emptySection}
      </p>
    )
  return (
    <ol className={cn("flex flex-col", className)}>
      {articles.map((article, i) => (
        <li key={article.id} className="border-b last:border-b-0">
          <LinkAs
            href={article.href}
            className="group flex gap-3 rounded-md py-2.5 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {numbered ? (
              <span className="w-5 shrink-0 text-sm text-muted-foreground tabular-nums">
                {i + 1}
              </span>
            ) : (
              <FileTextIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
            )}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium">
                {article.title}
                {article.promoted && (
                  <Badge variant="secondary" className="ml-2 align-middle">
                    {labels.promoted}
                  </Badge>
                )}
              </span>
              {showExcerpt && article.excerpt && (
                <span className="line-clamp-2 text-sm text-muted-foreground">
                  {article.excerpt}
                </span>
              )}
              {showExcerpt && (
                <span className="text-xs text-muted-foreground">
                  {labels.updated} {formatDate(article.updatedAt, locale)}
                </span>
              )}
            </span>
          </LinkAs>
        </li>
      ))}
    </ol>
  )
}

/**
 * The help centre's home: a hero with the instant search, the categories (cards or rows), the
 * popular articles and a contact box. `variant` picks the hero: `hero` (a tinted band), `compact`
 * (title and search in one row) or `minimal` (search only).
 */
export function HelpCenterHome({
  categories,
  articles,
  popular,
  variant = "hero",
  categoryLayout = "cards",
  onSearch,
  onOpenArticle,
  contact,
  locale = "en-US",
  linkAs,
  labels: custom,
  className,
}: {
  categories: HelpCategory[]
  articles: HelpArticle[]
  /** The popular articles; by default promoted first, then by views. */
  popular?: HelpArticle[]
  variant?: "hero" | "compact" | "minimal"
  categoryLayout?: "cards" | "rows"
  onSearch?: (query: string) => void
  onOpenArticle?: (article: HelpArticle) => void
  /** The contact box's action, e.g. a "Submit a request" button; hidden without it. */
  contact?: React.ReactNode
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const top =
    popular ??
    [...articles]
      .filter((a) => a.visibility === undefined || a.visibility === "public")
      .sort(
        (a, b) =>
          Number(!!b.promoted) - Number(!!a.promoted) ||
          (b.views ?? 0) - (a.views ?? 0)
      )
      .slice(0, 6)
  const count = (id: string) =>
    articles.filter((a) => a.categoryId === id).length
  const search = (
    <HelpSearch
      articles={articles}
      categories={categories}
      onSubmit={onSearch}
      onOpenArticle={onOpenArticle}
      size={variant === "compact" ? "default" : "lg"}
      linkAs={linkAs}
      labels={custom}
    />
  )
  return (
    <div
      data-slot="help-center-home"
      className={cn("flex flex-col gap-10", className)}
    >
      {variant === "hero" && (
        <section className="flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-b from-primary/10 to-transparent px-4 py-12 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            {labels.homeTitle}
          </h1>
          <p className="text-muted-foreground">{labels.homeSubtitle}</p>
          <div className="w-full max-w-xl">{search}</div>
        </section>
      )}
      {variant === "compact" && (
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            {labels.homeTitle}
          </h1>
          <div className="w-full sm:max-w-sm">{search}</div>
        </section>
      )}
      {variant === "minimal" && (
        <div className="mx-auto w-full max-w-xl">{search}</div>
      )}
      <section aria-labelledby="kb-categories" className="flex flex-col gap-4">
        <h2 id="kb-categories" className="text-lg font-semibold">
          {labels.categories}
        </h2>
        <div
          className={cn(
            "grid gap-3",
            categoryLayout === "cards"
              ? "sm:grid-cols-2 lg:grid-cols-3"
              : "sm:grid-cols-2"
          )}
        >
          {categories.map((category) => (
            <HelpCategoryCard
              key={category.id}
              category={category}
              count={count(category.id)}
              variant={categoryLayout === "cards" ? "card" : "row"}
              linkAs={linkAs}
              labels={custom}
            />
          ))}
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="kb-popular" className="flex flex-col gap-2">
          <h2 id="kb-popular" className="text-lg font-semibold">
            {labels.popular}
          </h2>
          <HelpArticleList
            articles={top}
            numbered
            locale={locale}
            linkAs={linkAs}
            labels={custom}
          />
        </section>
        {contact && (
          <Card className="h-fit gap-2 p-5">
            <h2 className="font-semibold">{labels.contactTitle}</h2>
            <p className="text-sm text-muted-foreground">
              {labels.contactDescription}
            </p>
            <div className="mt-2">{contact}</div>
          </Card>
        )}
      </div>
    </div>
  )
}

/**
 * A category page: breadcrumbs back to the help centre, title and description, the sections with
 * their articles, and the other categories in a side list.
 */
export function HelpCategoryPage({
  category,
  categories,
  articles,
  homeHref = "#",
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  category: HelpCategory
  categories: HelpCategory[]
  articles: HelpArticle[]
  homeHref?: string
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const own = articles.filter((a) => a.categoryId === category.id)
  const sections = category.sections?.length
    ? category.sections
    : [{ id: "", title: "" }]
  const Icon = category.icon ?? BookOpenIcon
  return (
    <div
      data-slot="help-category-page"
      className={cn("grid gap-8 lg:grid-cols-[14rem_1fr]", className)}
    >
      <nav aria-label={labels.allCategories} className="order-2 lg:order-1">
        <p className="mb-2 text-xs font-medium text-muted-foreground uppercase">
          {labels.allCategories}
        </p>
        <ul className="flex flex-col gap-0.5">
          {categories.map((c) => (
            <li key={c.id}>
              <LinkAs
                href={c.href}
                aria-current={c.id === category.id ? "page" : undefined}
                className={cn(
                  "block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  c.id === category.id && "bg-muted font-medium text-foreground"
                )}
              >
                {c.title}
              </LinkAs>
            </li>
          ))}
        </ul>
      </nav>
      <div className="order-1 flex min-w-0 flex-col gap-6 lg:order-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <LinkAs href={homeHref} className="hover:text-foreground">
            {labels.helpCenter}
          </LinkAs>
          <span aria-hidden> / </span>
          <span aria-current="page" className="text-foreground">
            {category.title}
          </span>
        </nav>
        <header className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {category.title}
            </h1>
            {category.description && (
              <p className="text-muted-foreground">{category.description}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {labels.articles(own.length)}
            </p>
          </div>
        </header>
        {sections.map((section) => {
          const list = own.filter(
            (a) => !section.id || (a.sectionId ?? "") === section.id
          )
          return (
            <section key={section.id || "all"} className="flex flex-col gap-1">
              {section.title && (
                <h2 className="text-base font-semibold">{section.title}</h2>
              )}
              <HelpArticleList
                articles={list}
                showExcerpt
                locale={locale}
                linkAs={LinkAs}
                labels={custom}
              />
            </section>
          )
        })}
      </div>
    </div>
  )
}

/**
 * "Was this helpful?" under an article: Yes thanks at once, No asks for a reason and a comment
 * first. Calls `onFeedback` with the answer; `defaultValue` shows an earlier answer.
 */
export function ArticleFeedback({
  articleId,
  onFeedback,
  helpfulRatio,
  defaultValue,
  labels: custom,
  className,
}: {
  articleId: string
  onFeedback?: (value: ArticleFeedbackValue) => void
  /** Shows "x% found this helpful". */
  helpfulRatio?: number
  defaultValue?: ArticleFeedbackValue
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const id = React.useId()
  const [step, setStep] = React.useState<"ask" | "why" | "done">(
    defaultValue ? "done" : "ask"
  )
  const [reason, setReason] = React.useState(labels.reasons[0] ?? "")
  const [comment, setComment] = React.useState("")
  return (
    <section
      data-slot="article-feedback"
      aria-live="polite"
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-muted/30 p-4",
        className
      )}
    >
      {step === "ask" && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-medium">{labels.helpfulQuestion}</p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStep("done")
                onFeedback?.({ articleId, helpful: true })
              }}
            >
              <ThumbsUpIcon /> {labels.yes}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setStep("why")}>
              <ThumbsDownIcon /> {labels.no}
            </Button>
          </div>
          {helpfulRatio !== undefined && (
            <p className="text-xs text-muted-foreground sm:ml-auto">
              {labels.helpfulShare(Math.round(helpfulRatio * 100))}
            </p>
          )}
        </div>
      )}
      {step === "why" && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            setStep("done")
            onFeedback?.({
              articleId,
              helpful: false,
              reason,
              comment: comment.trim() || undefined,
            })
          }}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-medium">{labels.whyNot}</legend>
            {labels.reasons.map((r, i) => (
              <label
                key={r}
                htmlFor={`${id}-${i}`}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  id={`${id}-${i}`}
                  type="radio"
                  name={`${id}-reason`}
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="accent-primary"
                />
                {r}
              </label>
            ))}
          </fieldset>
          <Textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={labels.commentPlaceholder}
            aria-label={labels.commentPlaceholder}
            rows={3}
          />
          <Button type="submit" size="sm" className="self-start">
            {labels.sendFeedback}
          </Button>
        </form>
      )}
      {step === "done" && (
        <p className="flex items-center gap-2 text-sm font-medium">
          <CheckIcon aria-hidden className="size-4 text-success" />
          {labels.thanks}
        </p>
      )}
    </section>
  )
}

/** A heading id from its text. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

/** Splits Markdown at `##`/`###` headings, so they get ids and make the table of contents. */
export function articleHeadings(body: string): PageHeading[] {
  return body
    .split("\n")
    .map((line) => /^(#{2,3})\s+(.*)$/.exec(line))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ id: slugify(m[2]), title: m[2], depth: m[1].length }))
}

function ArticleBody({
  body,
  linkAs,
}: {
  body: string
  linkAs?: React.ElementType
}) {
  const parts: React.ReactNode[] = []
  let chunk: string[] = []
  const flush = () => {
    if (chunk.length)
      parts.push(
        ...renderMarkdown(chunk.join("\n"), linkAs, `c${parts.length}`)
      )
    chunk = []
  }
  for (const line of body.split("\n")) {
    const m = /^(#{2,3})\s+(.*)$/.exec(line)
    if (m) {
      flush()
      const Tag = m[1].length === 2 ? "h2" : "h3"
      parts.push(
        <Tag
          key={`h${parts.length}`}
          id={slugify(m[2])}
          className="scroll-mt-20"
        >
          {m[2]}
        </Tag>
      )
    } else chunk.push(line)
  }
  flush()
  return (
    <div className="flex flex-col gap-4 leading-7 [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:text-sm [&_h2]:mt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_ul]:list-disc">
      {parts}
    </div>
  )
}

/**
 * An article page: breadcrumbs (help centre, category), title, meta (updated, reading time,
 * views, visibility), the Markdown body with ids on its headings, a sticky table of contents with
 * scroll-spy, "Was this helpful?" and related articles (same category, then shared tags).
 */
export function HelpArticleView({
  article,
  categories = [],
  articles = [],
  related: relatedProp,
  homeHref = "#",
  showToc = true,
  onFeedback,
  feedback,
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  article: HelpArticle
  categories?: HelpCategory[]
  /** All articles, for the related list. */
  articles?: HelpArticle[]
  related?: HelpArticle[]
  homeHref?: string
  showToc?: boolean
  onFeedback?: (value: ArticleFeedbackValue) => void
  /** An earlier answer of this reader. */
  feedback?: ArticleFeedbackValue
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const category = categories.find((c) => c.id === article.categoryId)
  const headings = articleHeadings(article.body ?? "")
  const related =
    relatedProp ??
    articles
      .filter((a) => a.id !== article.id)
      .map((a) => ({
        a,
        score:
          (a.categoryId === article.categoryId ? 2 : 0) +
          (a.tags ?? []).filter((t) => article.tags?.includes(t)).length,
      }))
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, 4)
      .map((x) => x.a)
  const toc = showToc && headings.length >= 2
  return (
    <div
      data-slot="help-article"
      className={cn(
        "grid gap-8",
        toc && "lg:grid-cols-[minmax(0,1fr)_14rem]",
        className
      )}
    >
      <article className="flex min-w-0 flex-col gap-6">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <LinkAs href={homeHref} className="hover:text-foreground">
            {labels.helpCenter}
          </LinkAs>
          {category && (
            <>
              <span aria-hidden> / </span>
              <LinkAs href={category.href} className="hover:text-foreground">
                {category.title}
              </LinkAs>
            </>
          )}
        </nav>
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="text-lg text-muted-foreground">{article.excerpt}</p>
          )}
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>
              {labels.updated} {formatDate(article.updatedAt, locale)}
              {article.author && ` · ${article.author}`}
            </span>
            {article.readingMinutes !== undefined && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon aria-hidden className="size-3.5" />
                {labels.minutes(article.readingMinutes)}
              </span>
            )}
            {article.views !== undefined && (
              <span className="inline-flex items-center gap-1">
                <EyeIcon aria-hidden className="size-3.5" />
                {labels
                  .views(article.views)
                  .replace(
                    String(article.views),
                    formatNumber(article.views, locale)
                  )}
              </span>
            )}
            {article.visibility && article.visibility !== "public" && (
              <Badge variant="outline">
                {labels.visibility[article.visibility]}
              </Badge>
            )}
          </p>
        </header>
        <ArticleBody body={article.body ?? ""} linkAs={LinkAs} />
        <ArticleFeedback
          key={article.id}
          articleId={article.id}
          onFeedback={onFeedback}
          defaultValue={feedback}
          helpfulRatio={article.helpfulRatio}
          labels={custom}
        />
        {related.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-base font-semibold">{labels.related}</h2>
            <HelpArticleList
              articles={related}
              locale={locale}
              linkAs={LinkAs}
              labels={custom}
            />
          </section>
        )}
      </article>
      {toc && (
        <aside className="hidden lg:block">
          <OnThisPage
            headings={headings}
            labels={{ title: labels.onThisPage }}
            className="sticky top-20"
          />
        </aside>
      )}
    </div>
  )
}

/**
 * A full search results page: the query, a result count and the matches with excerpt and
 * category; an empty state with `contact` when nothing matches.
 */
export function HelpSearchResults({
  query,
  articles,
  categories = [],
  contact,
  locale = "en-US",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  query: string
  articles: HelpArticle[]
  categories?: HelpCategory[]
  contact?: React.ReactNode
  locale?: string
  linkAs?: React.ElementType
  labels?: Partial<KnowledgeBaseLabels>
  className?: string
}) {
  const labels = useLabels(custom)
  const results = searchArticles(articles, query)
  if (results.length === 0)
    return (
      <EmptyState
        icon={SearchIcon}
        title={labels.noResults}
        description={labels.noResultsHint}
        className={className}
      >
        {contact}
      </EmptyState>
    )
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {results.map((article) => (
        <li key={article.id}>
          <LinkAs
            href={article.href}
            className="flex flex-col gap-1 rounded-xl border p-4 hover:bg-muted/40"
          >
            <span className="font-medium">
              <Highlight text={article.title} query={query} />
            </span>
            {article.excerpt && (
              <span className="text-sm text-muted-foreground">
                <Highlight text={article.excerpt} query={query} />
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {categories.find((c) => c.id === article.categoryId)?.title}
              {" · "}
              {labels.updated} {formatDate(article.updatedAt, locale)}
            </span>
          </LinkAs>
        </li>
      ))}
    </ul>
  )
}
