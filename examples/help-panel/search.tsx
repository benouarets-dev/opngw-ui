"use client"

import * as React from "react"

import { type HelpArticle, HelpPanel } from "@/components/opngw/help-panel"
import { Button } from "@/components/ui/button"

import { helpArticles } from "../page-kit"

/** Words people type that the article titles do not contain. */
const SYNONYMS: Record<string, string[]> = {
  h1: ["ship", "launch", "publish", "release"],
  h2: ["dns", "cname", "ssl", "certificate"],
  h3: ["env", "secret", "api key", "config"],
  h4: ["undo", "revert", "previous version"],
  h5: ["debug", "tail", "stdout", "error"],
  h6: ["member", "colleague", "seat", "role"],
  h7: ["bill", "payment", "receipt", "vat"],
}

function searchArticles(query: string): HelpArticle[] {
  return helpArticles
    .map((article) => {
      const title = article.title.toLowerCase()
      const score = title.includes(query)
        ? 2
        : SYNONYMS[article.id]?.some((word) => word.includes(query))
          ? 1
          : 0
      return { article, score }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.article)
}

/** `onSearch` with synonyms (try “dns” or “revert”), email and docs contacts, and an async `onSend` that waits for the server before the thanks note. */
export default function HelpPanelSearch() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ask a question
      </Button>
      <HelpPanel
        open={open}
        onOpenChange={setOpen}
        articles={helpArticles}
        onSearch={searchArticles}
        contacts={[
          {
            id: "mail",
            label: "support@acme.dev",
            description: "Answers within one business day",
            icon: "mail",
            href: "mailto:support@acme.dev",
          },
          {
            id: "docs",
            label: "Full documentation",
            description: "Guides, API reference and examples",
            icon: "docs",
            href: "#docs",
          },
        ]}
        onSend={() => new Promise((resolve) => setTimeout(resolve, 800))}
        labels={{
          title: "Support",
          description: "Search by what you want to do, or write to us.",
          search: "What do you want to do?",
          suggested: "Popular articles",
          sent: "Message received. We answer by email within one business day.",
        }}
      />
    </>
  )
}
