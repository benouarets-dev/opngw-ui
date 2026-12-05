"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { Fragment, Suspense, use, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  highlightCode,
  lineAttributes,
  prepareCode,
  resolveLanguage,
  type HighlightOptions,
} from "@/components/opngw/docs-highlight"
import { cn } from "@/lib/utils"

/** The texts of the code block. */
export interface DocsCodeBlockLabels {
  /** Accessible name of the scrollable code when there is no title. */
  code: string
  copy: string
  copied: string
}

export const DOCS_CODE_BLOCK_LABELS: DocsCodeBlockLabels = {
  code: "Code",
  copy: "Copy code",
  copied: "Copied",
}

// Shiki's lines (or the plain ones) styled in place: the theme's color from the CSS variables,
// marked lines full width, a `+`/`-` gutter for diffs.
const CODE_CLASSES = cn(
  "[&_pre]:min-w-fit [&_pre]:bg-transparent! [&_pre]:py-3.5 [&_pre]:font-mono [&_pre]:text-[0.8125rem] [&_pre]:leading-6",
  "[&_pre_span]:text-(--shiki-light) dark:[&_pre_span]:text-(--shiki-dark)",
  "[&_.line]:relative [&_.line]:inline-block [&_.line]:w-full [&_.line]:px-4 [&_.line]:pr-12",
  "[&_[data-highlighted]]:bg-muted [&_[data-highlighted]]:shadow-[inset_2px_0_0_var(--primary)]",
  "[&_[data-diff=add]]:bg-success/10 [&_[data-diff=remove]]:bg-destructive/10",
  "[&_[data-mark]]:before:absolute [&_[data-mark]]:before:left-1.5 [&_[data-mark]]:before:content-[attr(data-mark)]",
  "[&_[data-diff=add]]:before:text-success [&_[data-diff=remove]]:before:text-destructive"
)

const cache = new Map<string, Promise<string>>()

function cachedHighlight(code: string, options: HighlightOptions) {
  const key = JSON.stringify([code, options])
  let html = cache.get(key)
  if (!html) {
    if (cache.size > 200) cache.delete(cache.keys().next().value!)
    html = highlightCode(code, options)
    cache.set(key, html)
  }
  return html
}

function Highlighted({
  code,
  options,
}: {
  code: string
  options: HighlightOptions
}) {
  const html = use(cachedHighlight(code, options))
  // Shiki output: the code is escaped, so the HTML is only spans.
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

function PlainCode({
  code,
  options,
}: {
  code: string
  options: HighlightOptions
}) {
  const { code: source, marks } = prepareCode(code, options)
  const lines = source.split("\n")
  return (
    <pre className="shiki">
      <code>
        {lines.map((line, i) => (
          <Fragment key={i}>
            <span className="line" {...lineAttributes(i + 1, marks.get(i + 1))}>
              {line}
            </span>
            {i < lines.length - 1 && "\n"}
          </Fragment>
        ))}
      </code>
    </pre>
  )
}

function CopyCode({
  labels,
  className,
}: {
  labels: DocsCodeBlockLabels
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={copied ? labels.copied : labels.copy}
        className={cn("text-muted-foreground", className)}
        onClick={async (event) => {
          // The code is read from the page on click, so it is not shipped twice.
          const root = event.currentTarget.closest(
            "[data-slot=docs-code-block]"
          )
          if (!root) return
          const lines = [...root.querySelectorAll(".line")]
          const text = lines.length
            ? lines
                .filter((l) => l.getAttribute("data-diff") !== "remove")
                .map((l) => l.textContent)
                .join("\n")
            : (root.querySelector("pre")?.textContent ?? "")
          await navigator.clipboard.writeText(text)
          setCopied(true)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </span>
    </>
  )
}

/**
 * A docs code block: optional file name, copy button, highlighted lines and diff marks (`+`/`-`
 * gutter; removed lines are left out when copying). Works in server and client components:
 *
 * - **Server-highlighted** (no Shiki in the browser): `await highlightCode(code, { lang })` from
 *   `docs-highlight` in a server component and pass the result as `html`.
 * - **Client-highlighted**: pass `code` and `lang`; it renders plain text first and swaps in the
 *   Shiki output once the grammar is loaded (React `use` in Suspense, no effect).
 *
 * Line marks come from `highlight`, `added` and `removed` (`"1,3-5"`) or from `[!code ++]`,
 * `[!code --]` and `[!code highlight]` comments in the code. With `html`, the marks are those the
 * HTML was highlighted with. `inTabs` drops the frame for use inside code tabs.
 */
export function DocsCodeBlock({
  html,
  code,
  lang,
  title,
  highlight,
  added,
  removed,
  notation,
  copy = true,
  inTabs = false,
  labels: custom,
  className,
  contentClassName,
}: {
  /** Pre-rendered HTML of `highlightCode` (server components). */
  html?: string
  /** The source, highlighted in the browser when `html` is not given. */
  code?: string
  lang?: string
  /** A file name, shown above the code. */
  title?: React.ReactNode
  highlight?: HighlightOptions["highlight"]
  added?: HighlightOptions["added"]
  removed?: HighlightOptions["removed"]
  notation?: boolean
  copy?: boolean
  /** No border and rounding, for a panel of code tabs. */
  inTabs?: boolean
  labels?: Partial<DocsCodeBlockLabels>
  className?: string
  /** E.g. another maximum height than `max-h-[32rem]`. */
  contentClassName?: string
}) {
  const labels = { ...DOCS_CODE_BLOCK_LABELS, ...custom }
  const options: HighlightOptions = {
    lang,
    highlight,
    added,
    removed,
    notation,
  }
  return (
    <figure
      data-slot="docs-code-block"
      data-lang={lang}
      className={cn(
        "group/code relative overflow-hidden text-sm",
        !inTabs && "rounded-xl border bg-muted/40 dark:bg-muted/20",
        className
      )}
    >
      {title && (
        <figcaption className="flex h-10 items-center border-b px-4 font-mono text-xs text-muted-foreground">
          {title}
        </figcaption>
      )}
      {copy && (
        <CopyCode
          labels={labels}
          className={cn("absolute right-2 z-10", title ? "top-1.5" : "top-2")}
        />
      )}
      <div
        tabIndex={0}
        role="region"
        aria-label={typeof title === "string" ? title : labels.code}
        className={cn(
          "max-h-[32rem] overflow-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
          CODE_CLASSES,
          contentClassName
        )}
      >
        {html ? (
          // Shiki output (see docs-highlight): escaped code in spans.
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : code !== undefined && resolveLanguage(lang) ? (
          <Suspense fallback={<PlainCode code={code} options={options} />}>
            <Highlighted code={code} options={options} />
          </Suspense>
        ) : (
          <PlainCode code={code ?? ""} options={options} />
        )}
      </div>
    </figure>
  )
}
