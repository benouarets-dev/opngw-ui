"use client"

import {
  BookOpenIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ExternalLinkIcon,
  LifeBuoyIcon,
  MailIcon,
  MessageCircleIcon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A help article. */
export interface HelpArticle {
  /** Stable id, referenced by `suggested`. */
  id: string
  /** Title of the article. */
  title: string
  /** Link to the article (rendered with `linkAs`). */
  href: string
  /** The docs section, searched and shown when there is no excerpt. */
  section?: string
  /** A line of the article, shown under the title. */
  excerpt?: string
}

/** A way to reach support. */
export interface HelpContact {
  /** Stable id. */
  id: string
  /** Name of the channel. */
  label: string
  /** A line under the name, e.g. response times. */
  description?: string
  /** Where it leads (chat, `mailto:`, status page). */
  href?: string
  /** One of the built-in icons. */
  icon?: "chat" | "mail" | "docs" | "status"
}

/** The texts of the help panel. */
export interface HelpPanelLabels {
  /** Heading of the panel. */
  title: string
  /** Line under the heading. */
  description: string
  /** Placeholder and name of the search box. */
  search: string
  /** Heading of the suggested articles. */
  suggested: string
  /** Heading while searching. */
  results: string
  /** Shown when the search finds nothing. */
  noResults: string
  /** Heading of the contact channels. */
  contact: string
  /** Label of the message box. */
  message: string
  /** Placeholder of the message box. */
  messagePlaceholder: string
  /** Send button. */
  send: string
  /** Confirmation after sending. */
  sent: string
  /** `{n}` results. */
  count: string
  /** `count` for a single result. */
  countOne?: string
  /** Shown when `onSend` throws. */
  sendError?: string
}

export const HELP_PANEL_LABELS: HelpPanelLabels = {
  title: "Help",
  description: "Search the docs or get in touch.",
  search: "Search the docs",
  suggested: "Suggested for this page",
  results: "Results",
  noResults: "Nothing found. Try other words or ask us.",
  contact: "Contact support",
  message: "Your message",
  messagePlaceholder: "Describe what you are trying to do…",
  send: "Send message",
  sent: "Thanks. We reply by email, usually within a few hours.",
  count: "{n} results",
  countOne: "{n} result",
  sendError: "Your message was not sent. Please try again.",
}

const CONTACT_ICONS = {
  chat: MessageCircleIcon,
  mail: MailIcon,
  docs: BookOpenIcon,
  status: LifeBuoyIcon,
}

/**
 * A help drawer from the side of the console: a search over the help articles (filtered as you
 * type, or by `onSearch` for a server search), the articles suggested for the current page, ways to
 * contact support (chat, email, status page) and an optional message form (`onSend`). Controlled
 * with `open`; `side` picks the edge.
 */
export function HelpPanel({
  open,
  onOpenChange,
  articles,
  suggested,
  contacts = [],
  onSearch,
  onSend,
  side = "right",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** Whether the panel is shown. */
  open: boolean
  /** Called on close, Esc and outside click. */
  onOpenChange: (open: boolean) => void
  /** The articles to search. */
  articles: HelpArticle[]
  /** Ids of the articles suggested for the current page. */
  suggested?: string[]
  /** Ways to reach support. */
  contacts?: HelpContact[]
  /** For a server search: returns the matching articles. */
  onSearch?: (query: string) => HelpArticle[]
  /** Shows the message form; may be async. Throwing shows `labels.sendError`. */
  onSend?: (message: string) => void | Promise<void>
  /** The edge the panel slides in from. */
  side?: "right" | "left"
  /** The link component, e.g. Next's `Link`. */
  linkAs?: React.ElementType
  /** Texts; defaults to `HELP_PANEL_LABELS`. */
  labels?: Partial<HelpPanelLabels>
  /** Classes for the sheet content. */
  className?: string
}) {
  const labels = { ...HELP_PANEL_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const messageId = React.useId()
  const q = query.trim().toLowerCase()
  const results = q
    ? onSearch
      ? onSearch(q)
      : articles.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.section?.toLowerCase().includes(q) ||
            a.excerpt?.toLowerCase().includes(q)
        )
    : suggested
      ? articles.filter((a) => suggested.includes(a.id))
      : articles.slice(0, 5)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        className={cn("w-full gap-0 sm:max-w-md", className)}
      >
        <SheetHeader className="border-b">
          <SheetTitle>{labels.title}</SheetTitle>
          <SheetDescription>{labels.description}</SheetDescription>
          <div className="relative mt-2">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.search}
              aria-label={labels.search}
              className="pl-8"
            />
          </div>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">
              {q ? labels.results : labels.suggested}
            </h3>
            <p role="status" className="sr-only">
              {q
                ? (results.length === 1 && labels.countOne !== undefined
                    ? labels.countOne
                    : labels.count
                  ).replace("{n}", String(results.length))
                : ""}
            </p>
            {results.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {labels.noResults}
              </p>
            ) : (
              <ul className="-mx-2 flex flex-col">
                {results.map((a) => (
                  <li key={a.id}>
                    <LinkAs
                      href={a.href}
                      className="flex items-start gap-2 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <BookOpenIcon
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="font-medium">{a.title}</span>
                        {(a.section || a.excerpt) && (
                          <span className="truncate text-xs text-muted-foreground">
                            {a.excerpt ?? a.section}
                          </span>
                        )}
                      </span>
                    </LinkAs>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {contacts.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="text-xs font-medium text-muted-foreground">
                {labels.contact}
              </h3>
              <ul className="grid gap-2">
                {contacts.map((c) => {
                  const Icon = CONTACT_ICONS[c.icon ?? "mail"]
                  return (
                    <li key={c.id}>
                      <LinkAs
                        href={c.href}
                        className="flex items-center gap-3 rounded-lg border p-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <Icon
                          className="size-4 text-muted-foreground"
                          aria-hidden
                        />
                        <span className="flex flex-1 flex-col">
                          <span className="font-medium">{c.label}</span>
                          {c.description && (
                            <span className="text-xs text-muted-foreground">
                              {c.description}
                            </span>
                          )}
                        </span>
                        <ExternalLinkIcon
                          className="size-3.5 text-muted-foreground"
                          aria-hidden
                        />
                      </LinkAs>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {onSend && (
            <section className="flex flex-col gap-2">
              {sent ? (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm"
                >
                  <CircleCheckIcon
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden
                  />
                  {labels.sent}
                </p>
              ) : (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    const message = String(
                      new FormData(event.currentTarget).get("message") ?? ""
                    )
                    if (!message.trim()) return
                    setPending(true)
                    setFailed(false)
                    try {
                      await onSend(message)
                      setSent(true)
                    } catch {
                      setFailed(true)
                    } finally {
                      setPending(false)
                    }
                  }}
                >
                  <label
                    htmlFor={messageId}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    {labels.message}
                  </label>
                  <Textarea
                    id={messageId}
                    name="message"
                    rows={4}
                    required
                    disabled={pending}
                    aria-invalid={failed || undefined}
                    aria-describedby={failed ? `${messageId}-error` : undefined}
                    placeholder={labels.messagePlaceholder}
                  />
                  {failed && (
                    <p
                      id={`${messageId}-error`}
                      role="alert"
                      className="flex items-center gap-1.5 text-xs text-destructive"
                    >
                      <CircleAlertIcon
                        className="size-3.5 shrink-0"
                        aria-hidden
                      />
                      {labels.sendError}
                    </p>
                  )}
                  <Button type="submit" className="self-end" disabled={pending}>
                    {labels.send}
                  </Button>
                </form>
              )}
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
