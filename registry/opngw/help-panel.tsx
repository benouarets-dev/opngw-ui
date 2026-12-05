"use client"

import {
  BookOpenIcon,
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
  id: string
  title: string
  href: string
  section?: string
  excerpt?: string
}

/** A way to reach support. */
export interface HelpContact {
  id: string
  label: string
  description?: string
  href?: string
  icon?: "chat" | "mail" | "docs" | "status"
}

/** The texts of the help panel. */
export interface HelpPanelLabels {
  title: string
  description: string
  search: string
  suggested: string
  results: string
  noResults: string
  contact: string
  message: string
  messagePlaceholder: string
  send: string
  sent: string
  /** `{n}` results. */
  count: string
  /** `count` for a single result. */
  countOne?: string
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
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  articles: HelpArticle[]
  /** Ids of the articles suggested for the current page. */
  suggested?: string[]
  contacts?: HelpContact[]
  /** For a server search: returns the matching articles. */
  onSearch?: (query: string) => HelpArticle[]
  /** Shows the message form. */
  onSend?: (message: string) => void | Promise<void>
  side?: "right" | "left"
  linkAs?: React.ElementType
  labels?: Partial<HelpPanelLabels>
}) {
  const labels = { ...HELP_PANEL_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [sent, setSent] = React.useState(false)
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
      <SheetContent side={side} className="w-full gap-0 sm:max-w-md">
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
                      className="flex items-start gap-2 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted focus-visible:bg-muted"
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
                        className="flex items-center gap-3 rounded-lg border p-3 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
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
                  className="rounded-lg bg-success/10 p-3 text-sm text-success"
                >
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
                    await onSend(message)
                    setSent(true)
                  }}
                >
                  <label
                    htmlFor="help-message"
                    className={cn("text-xs font-medium text-muted-foreground")}
                  >
                    {labels.message}
                  </label>
                  <Textarea
                    id="help-message"
                    name="message"
                    rows={4}
                    required
                    placeholder={labels.messagePlaceholder}
                  />
                  <Button type="submit" className="self-end">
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
