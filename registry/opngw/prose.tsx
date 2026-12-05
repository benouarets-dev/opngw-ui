import { cn } from "@/lib/utils"

// The typography of a docs article, scoped to the wrapper (no global CSS): headings, paragraphs,
// links, lists, inline code, quotes, images and tables of rendered Markdown or MDX.
const PROSE = cn(
  "flex min-w-0 flex-col gap-6 wrap-break-word text-foreground/90",
  "[&_:is(h2,h3,h4)]:scroll-mt-20 [&_:is(h2,h3,h4)]:tracking-tight [&_:is(h2,h3,h4)]:text-foreground",
  "[&>h2]:mt-6 [&>h2]:text-xl [&>h2]:font-semibold [&>h2:first-child]:mt-0",
  "[&>h3]:mt-2 [&>h3]:text-base [&>h3]:font-semibold",
  "[&>:is(h4,h5,h6)]:mt-1 [&>:is(h4,h5,h6)]:text-sm [&>:is(h4,h5,h6)]:font-semibold",
  "[&_p]:leading-7",
  "[&_:is(p,li,td)_a]:font-medium [&_:is(p,li,td)_a]:text-foreground [&_:is(p,li,td)_a]:underline [&_:is(p,li,td)_a]:underline-offset-4",
  "[&_ul]:ml-6 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:leading-7",
  "[&_ol:not([data-slot])]:ml-6 [&_ol:not([data-slot])]:list-decimal [&_ol:not([data-slot])]:space-y-1.5 [&_ol:not([data-slot])]:leading-7",
  "[&_li>:is(ul,ol)]:mt-1.5",
  "[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em] [&_:not(pre)>code]:break-words",
  "[&_pre]:max-w-full [&_pre]:overflow-x-auto",
  "[&_strong]:font-semibold [&_strong]:text-foreground",
  "[&>blockquote]:border-l-2 [&>blockquote]:pl-4 [&>blockquote]:text-muted-foreground",
  "[&>hr]:border-border",
  "[&_table]:w-full [&_table]:text-sm [&_thead]:bg-muted/40 dark:[&_thead]:bg-muted/20",
  "[&_tbody_tr:last-child]:border-b-0 [&_tr]:border-b",
  "[&_td]:px-3 [&_td]:py-2.5 [&_td]:align-top [&_th]:h-10 [&_th]:px-3 [&_th]:text-left [&_th]:font-medium [&_th]:whitespace-nowrap"
)

/**
 * The typography of a docs article for rendered Markdown, MDX or hand-written JSX: wrap the body
 * in it. Every style is scoped to the wrapper, so nothing global is needed. Wrap tables in
 * `ProseTable` for a frame that scrolls sideways on narrow screens.
 */
export function Prose({
  as: Tag = "div",
  className,
  children,
}: {
  /** E.g. `article` when the prose is the whole article. */
  as?: React.ElementType
  className?: string
  children?: React.ReactNode
}) {
  return (
    <Tag data-slot="prose" className={cn(PROSE, className)}>
      {children}
    </Tag>
  )
}

/** A bordered frame for a table in `Prose` that scrolls sideways when the table is wider. */
export function ProseTable({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="prose-table"
      className={cn("relative overflow-x-auto rounded-xl border", className)}
    >
      <table>{children}</table>
    </div>
  )
}

/** A URL fragment of a heading text: "Deploy with Docker" → "deploy-with-docker". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
}

/**
 * A section heading of a docs article that links to itself, with an id for an "On this page"
 * list (from `id`, or the slug of a string title).
 */
export function DocsHeading({
  as: Tag = "h2",
  id,
  className,
  children,
}: {
  as?: "h2" | "h3" | "h4"
  id?: string
  className?: string
  children: React.ReactNode
}) {
  const anchor = id ?? (typeof children === "string" ? slugify(children) : "")
  return (
    <Tag id={anchor || undefined} className={className}>
      {anchor ? (
        <a
          href={`#${anchor}`}
          className="outline-none hover:underline focus-visible:underline"
        >
          {children}
        </a>
      ) : (
        children
      )}
    </Tag>
  )
}
