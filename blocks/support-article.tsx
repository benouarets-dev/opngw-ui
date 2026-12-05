"use client"

import { LifeBuoyIcon } from "lucide-react"
import { toast } from "sonner"

import { HelpArticleView, HelpSearch } from "@/components/opngw/knowledge-base"
import { SiteHeader } from "@/components/opngw/site-header"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

import { MockLink } from "./mock"

const PUBLIC = HELP_ARTICLES.filter((a) => a.visibility === "public")

/**
 * A help centre article page: the header search, breadcrumbs, the article with its sticky table
 * of contents, “Was this helpful?” (No asks for a reason) and related articles.
 */
export default function SupportArticleBlock() {
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <LifeBuoyIcon className="size-5" /> Northwind Help
          </>
        }
        nav={[{ href: "/help", label: "Help centre", current: true }]}
        actions={
          <HelpSearch
            size="default"
            articles={PUBLIC}
            categories={HELP_CATEGORIES}
            onOpenArticle={(a) => toast(`Open “${a.title}”`)}
            linkAs={MockLink}
            className="hidden w-64 md:block"
          />
        }
        linkAs={MockLink}
      />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <HelpArticleView
          article={PUBLIC[1]}
          articles={PUBLIC}
          categories={HELP_CATEGORIES}
          onFeedback={(f) =>
            toast(f.helpful ? "Marked helpful" : `Not helpful: ${f.reason}`)
          }
          linkAs={MockLink}
        />
      </main>
    </div>
  )
}
