"use client"

import {
  BoldIcon,
  CodeIcon,
  HeadingIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
} from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/** Only these link targets are rendered as links; anything else (e.g. `javascript:`) stays text. */
function safeHref(href: string): string | undefined {
  const value = href.trim()
  if (/^(https?:|mailto:)/i.test(value)) return value
  // Relative paths and anchors: no scheme before the first slash, question mark or hash.
  if (!/^[^/?#]*:/.test(value)) return value
  return undefined
}

const INLINE =
  /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|(?<![\w])__(.+?)__(?![\w])|\*([^*\s](?:.*?[^*\s])?)\*|(?<![\w])_([^_\s](?:.*?[^_\s])?)_(?![\w])/

/** Inline markdown (code, links, bold, italic) as React nodes; text is never parsed as HTML. */
function inline(
  text: string,
  LinkAs: React.ElementType,
  key = "i"
): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let rest = text
  let n = 0
  while (rest) {
    const match = INLINE.exec(rest)
    if (!match) {
      nodes.push(rest)
      break
    }
    if (match.index > 0) nodes.push(rest.slice(0, match.index))
    const k = `${key}-${n++}`
    const [, code, label, href, strong, strong2, em, em2] = match
    if (code !== undefined) {
      nodes.push(
        <code
          key={k}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
        >
          {code}
        </code>
      )
    } else if (label !== undefined) {
      const target = safeHref(href)
      nodes.push(
        target ? (
          <LinkAs
            key={k}
            href={target}
            className="font-medium text-primary underline underline-offset-4"
          >
            {inline(label, LinkAs, k)}
          </LinkAs>
        ) : (
          <React.Fragment key={k}>{match[0]}</React.Fragment>
        )
      )
    } else if (strong !== undefined || strong2 !== undefined) {
      nodes.push(
        <strong key={k} className="font-semibold">
          {inline(strong ?? strong2, LinkAs, k)}
        </strong>
      )
    } else {
      nodes.push(<em key={k}>{inline(em ?? em2, LinkAs, k)}</em>)
    }
    rest = rest.slice(match.index + match[0].length)
  }
  return nodes
}

const HEADING_CLASS = [
  "text-2xl font-semibold tracking-tight",
  "text-xl font-semibold tracking-tight",
  "text-lg font-semibold",
  "text-base font-semibold",
  "text-sm font-semibold",
  "text-sm font-semibold text-muted-foreground",
]

/**
 * Renders a safe subset of Markdown as React elements: ATX headings, paragraphs, emphasis,
 * inline code and fenced code blocks, links (http, https, mailto and relative only), bullet and
 * numbered lists, block quotes and rules. The input is never turned into HTML, so it cannot
 * inject markup or scripts.
 */
export function renderMarkdown(
  source: string,
  linkAs: React.ElementType = "a",
  key = "md"
): React.ReactNode[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n")
  const blocks: React.ReactNode[] = []
  let i = 0
  const next = () => `${key}-${blocks.length}`
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const fence = /^\s*(```|~~~)\s*([\w-]*)/.exec(line)
    if (fence) {
      const body: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) {
        body.push(lines[i++])
      }
      i++
      blocks.push(
        <pre
          key={next()}
          className="overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs leading-relaxed"
        >
          <code data-language={fence[2] || undefined}>{body.join("\n")}</code>
        </pre>
      )
      continue
    }
    const heading = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const Tag = `h${level}` as "h1"
      blocks.push(
        <Tag key={next()} className={HEADING_CLASS[level - 1]}>
          {inline(heading[2], linkAs, next())}
        </Tag>
      )
      i++
      continue
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push(<hr key={next()} className="border-border" />)
      i++
      continue
    }
    if (/^\s*>/.test(line)) {
      const body: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        body.push(lines[i++].replace(/^\s*>\s?/, ""))
      }
      const k = next()
      blocks.push(
        <blockquote
          key={k}
          className="flex flex-col gap-2 border-l-3 pl-3 text-muted-foreground"
        >
          {renderMarkdown(body.join("\n"), linkAs, k)}
        </blockquote>
      )
      continue
    }
    const listItem = /^\s*([-*+]|\d+[.)])\s+(.*)$/
    const first = listItem.exec(line)
    if (first) {
      const ordered = /\d/.test(first[1])
      const items: string[] = []
      while (i < lines.length) {
        const item = listItem.exec(lines[i])
        if (item && /\d/.test(item[1]) === ordered) {
          items.push(item[2])
        } else if (
          lines[i].trim() &&
          /^\s{2,}/.test(lines[i]) &&
          items.length
        ) {
          items[items.length - 1] += ` ${lines[i].trim()}`
        } else break
        i++
      }
      const k = next()
      const List = ordered ? "ol" : "ul"
      blocks.push(
        <List
          key={k}
          start={ordered ? Number.parseInt(first[1]) || 1 : undefined}
          className={cn(
            "flex flex-col gap-1 pl-5",
            ordered ? "list-decimal" : "list-disc"
          )}
        >
          {items.map((item, j) => (
            <li key={j}>{inline(item, linkAs, `${k}-${j}`)}</li>
          ))}
        </List>
      )
      continue
    }
    const paragraph: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*(```|~~~|#{1,6}\s|>|[-*+]\s|\d+[.)]\s)/.test(lines[i])
    ) {
      paragraph.push(lines[i++].trim())
    }
    if (paragraph.length === 0) paragraph.push(lines[i++].trim())
    const k = next()
    blocks.push(
      <p key={k} className="leading-relaxed">
        {inline(paragraph.join(" "), linkAs, k)}
      </p>
    )
  }
  return blocks
}

/** Replaces `from`–`to` in the textarea, keeping the browser's undo history where possible. */
function replace(
  area: HTMLTextAreaElement,
  from: number,
  to: number,
  text: string,
  select: [number, number],
  fallback: (value: string) => void
) {
  area.focus()
  area.setSelectionRange(from, to)
  let done = false
  try {
    done = document.execCommand("insertText", false, text)
  } catch {
    done = false
  }
  if (!done) {
    area.setRangeText(text, from, to, "end")
    fallback(area.value)
  }
  area.setSelectionRange(select[0], select[1])
}

type Action =
  | "bold"
  | "italic"
  | "heading"
  | "link"
  | "code"
  | "bulletList"
  | "numberedList"
  | "quote"

/** The texts of the markdown editor. */
export interface MarkdownEditorLabels {
  toolbar: string
  views: string
  write: string
  preview: string
  split: string
  bold: string
  italic: string
  heading: string
  link: string
  code: string
  bulletList: string
  numberedList: string
  quote: string
  placeholder: string
  empty: string
  /** Inserted when a format is applied without a selection. */
  sampleText: string
  sampleUrl: string
}

export const MARKDOWN_EDITOR_LABELS: MarkdownEditorLabels = {
  toolbar: "Formatting",
  views: "View",
  write: "Write",
  preview: "Preview",
  split: "Split",
  bold: "Bold",
  italic: "Italic",
  heading: "Heading",
  link: "Link",
  code: "Code",
  bulletList: "Bulleted list",
  numberedList: "Numbered list",
  quote: "Quote",
  placeholder: "Write in Markdown…",
  empty: "Nothing to preview.",
  sampleText: "text",
  sampleUrl: "https://",
}

const TOOLS: {
  action: Action
  icon: React.ComponentType<{ "aria-hidden"?: boolean }>
  shortcut?: string
}[] = [
  { action: "heading", icon: HeadingIcon },
  { action: "bold", icon: BoldIcon, shortcut: "B" },
  { action: "italic", icon: ItalicIcon, shortcut: "I" },
  { action: "link", icon: LinkIcon, shortcut: "K" },
  { action: "code", icon: CodeIcon },
  { action: "bulletList", icon: ListIcon },
  { action: "numberedList", icon: ListOrderedIcon },
  { action: "quote", icon: QuoteIcon },
]

/**
 * A Markdown field with a formatting toolbar (heading, bold, italic, link, code, lists, quote;
 * ⌘B, ⌘I and ⌘K, or Ctrl), applied to the selection or the selected lines and undoable with
 * ⌘Z, and a preview as Write and Preview tabs or side by side. The preview is rendered by
 * `renderMarkdown`, a safe subset that never creates HTML from the text; links use `linkAs`.
 * The text is posted under `name` inside a form.
 */
export function MarkdownEditor({
  value,
  defaultValue = "",
  onValueChange,
  name,
  label,
  view: viewProp,
  defaultView = "write",
  onViewChange,
  rows = 10,
  required,
  disabled,
  linkAs = "a",
  labels: custom,
  className,
}: {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Posts the Markdown under this name. */
  name?: string
  /** Accessible name of the text area. */
  label: string
  view?: "write" | "preview" | "split"
  defaultView?: "write" | "preview" | "split"
  onViewChange?: (view: "write" | "preview" | "split") => void
  rows?: number
  required?: boolean
  disabled?: boolean
  linkAs?: React.ElementType
  labels?: Partial<MarkdownEditorLabels>
  className?: string
}) {
  const labels = { ...MARKDOWN_EDITOR_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const text = value ?? inner
  const [innerView, setInnerView] = React.useState(defaultView)
  const view = viewProp ?? innerView
  const area = React.useRef<HTMLTextAreaElement>(null)
  const id = React.useId()
  const apple = React.useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true
  )

  function change(next: string) {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  function setView(next: "write" | "preview" | "split") {
    if (viewProp === undefined) setInnerView(next)
    onViewChange?.(next)
  }

  function apply(action: Action) {
    const ta = area.current
    if (!ta) return
    const { selectionStart: s, selectionEnd: e, value: all } = ta
    const selected = all.slice(s, e)

    const wrap = (before: string, after = before) => {
      if (
        e > s &&
        all.slice(s - before.length, s) === before &&
        all.slice(e, e + after.length) === after
      ) {
        const start = s - before.length
        replace(
          ta,
          start,
          e + after.length,
          selected,
          [start, start + selected.length],
          change
        )
        return
      }
      const body = selected || labels.sampleText
      const start = s + before.length
      replace(
        ta,
        s,
        e,
        before + body + after,
        [start, start + body.length],
        change
      )
    }

    const lines = (prefix: (index: number) => string, test: RegExp) => {
      const from = all.lastIndexOf("\n", s - 1) + 1
      const end = all.indexOf(
        "\n",
        Math.max(s, e - (e > s && all[e - 1] === "\n" ? 1 : 0))
      )
      const to = end < 0 ? all.length : end
      const block = all.slice(from, to).split("\n")
      const off = block.every((l) => test.test(l))
      const next = block
        .map((l, i) => (off ? l.replace(test, "") : prefix(i) + l))
        .join("\n")
      replace(ta, from, to, next, [from, from + next.length], change)
    }

    switch (action) {
      case "bold":
        return wrap("**")
      case "italic":
        return wrap("_")
      case "code":
        return selected.includes("\n") ? wrap("```\n", "\n```") : wrap("`")
      case "heading":
        return lines(() => "## ", /^#{1,6} /)
      case "bulletList":
        return lines(() => "- ", /^\s*[-*+] /)
      case "numberedList":
        return lines((i) => `${i + 1}. `, /^\s*\d+[.)] /)
      case "quote":
        return lines(() => "> ", /^> ?/)
      case "link": {
        if (/^(https?:|mailto:)\S+$/.test(selected)) {
          const textStart = s + 1
          replace(
            ta,
            s,
            e,
            `[${labels.sampleText}](${selected})`,
            [textStart, textStart + labels.sampleText.length],
            change
          )
        } else {
          const body = selected || labels.sampleText
          const urlStart = s + body.length + 3
          replace(
            ta,
            s,
            e,
            `[${body}](${labels.sampleUrl})`,
            [urlStart, urlStart + labels.sampleUrl.length],
            change
          )
        }
      }
    }
  }

  function keyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey)
      return
    const tool = TOOLS.find((t) => t.shortcut === event.key.toUpperCase())
    if (!tool) return
    event.preventDefault()
    apply(tool.action)
  }

  const showWrite = view !== "preview"
  const showPreview = view !== "write"
  const preview = renderMarkdown(text, linkAs)

  return (
    <div
      data-slot="markdown-editor"
      className={cn(
        "@container/editor flex flex-col overflow-hidden rounded-lg border border-input shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        disabled && "opacity-50",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 px-1.5 py-1">
        <div
          role="group"
          aria-label={labels.views}
          className="flex rounded-md bg-muted p-0.5"
        >
          {(["write", "preview", "split"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-sm px-2 py-0.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                v === "split" && "hidden @2xl/editor:block",
                view === v && "bg-background text-foreground shadow-sm"
              )}
            >
              {labels[v]}
            </button>
          ))}
        </div>
        {showWrite && (
          <div
            role="toolbar"
            aria-label={labels.toolbar}
            aria-controls={id}
            className="ml-auto flex flex-wrap items-center"
          >
            {TOOLS.map(({ action, icon: Icon, shortcut }) => {
              const hint = shortcut
                ? `${labels[action]} (${apple ? "⌘" : "Ctrl+"}${shortcut})`
                : labels[action]
              return (
                <button
                  key={action}
                  type="button"
                  aria-label={labels[action]}
                  aria-keyshortcuts={
                    shortcut
                      ? `Meta+${shortcut} Control+${shortcut}`
                      : undefined
                  }
                  title={hint}
                  disabled={disabled}
                  // Keep the selection in the text area.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => apply(action)}
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none [&_svg]:size-4"
                >
                  <Icon aria-hidden />
                </button>
              )
            })}
          </div>
        )}
      </div>
      <div
        className={cn(
          "grid min-h-0",
          view === "split" && "@2xl/editor:grid-cols-2 @2xl/editor:divide-x"
        )}
      >
        <textarea
          ref={area}
          id={id}
          name={name}
          value={text}
          rows={rows}
          required={required}
          disabled={disabled}
          aria-label={label}
          placeholder={labels.placeholder}
          spellCheck
          onChange={(event) => change(event.target.value)}
          onKeyDown={keyDown}
          className={cn(
            "min-h-24 w-full resize-y bg-transparent px-3 py-2 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground",
            !showWrite && "hidden"
          )}
        />
        {showPreview && (
          <div
            aria-label={labels.preview}
            role="region"
            className={cn(
              "flex min-w-0 flex-col gap-3 overflow-auto px-3 py-2 text-sm",
              view === "split" && "border-t @2xl/editor:border-t-0"
            )}
            style={{ minHeight: `${rows * 1.625 + 1}rem` }}
          >
            {preview.length > 0 ? (
              preview
            ) : (
              <p className="text-muted-foreground">{labels.empty}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
