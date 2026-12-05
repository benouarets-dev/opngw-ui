"use client"

import { LifeBuoyIcon } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import {
  HelpArticleView,
  HelpCategoryPage,
  HelpCenterHome,
  HelpSearch,
  HelpSearchResults,
} from "@/components/opngw/knowledge-base"
import { LiveChatWidget } from "@/components/opngw/live-chat-widget"
import { SiteHeader } from "@/components/opngw/site-header"
import { Button } from "@/components/ui/button"
import {
  CHAT_AGENTS,
  HELP_ARTICLES,
  HELP_CATEGORIES,
  useChatSimulation,
} from "@/examples/support"

import { MockLink } from "./mock"

const PUBLIC = HELP_ARTICLES.filter((a) => a.visibility === "public")

/** Navigates inside the block: `#article-<id>`, `#<category>` and the home link. */
const GoContext = React.createContext<(href: string) => void>(() => {})

function GoLink({
  href,
  onClick,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  const go = React.use(GoContext)
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        go(href)
      }}
    />
  )
}

/**
 * A public help centre: the hero search with instant results, categories, popular articles, a
 * category page, articles with “Was this helpful?”, a results page and the chat bubble. Every
 * link works inside the block.
 */
export default function SupportHelpCenterBlock() {
  const [route, setRoute] = React.useState("#")
  const chat = useChatSimulation()
  const go = (href: string) => {
    setRoute(href)
    window.scrollTo({ top: 0 })
  }
  const article = PUBLIC.find((a) => route === a.href)
  const category = HELP_CATEGORIES.find((c) => route === c.href)
  const query = route.startsWith("#search=")
    ? decodeURIComponent(route.slice(8))
    : null
  const contact = (
    <Button onClick={() => toast("Opens the request form")}>
      Submit a request
    </Button>
  )
  return (
    <GoContext value={go}>
      <div className="relative min-h-svh bg-background">
        <SiteHeader
          brand={
            <>
              <LifeBuoyIcon className="size-5" /> Northwind Help
            </>
          }
          brandHref="#"
          nav={[
            { href: "#", label: "Help centre", current: true },
            { href: "#community", label: "Community" },
            { href: "#status", label: "Status" },
          ]}
          actions={
            route !== "#" ? (
              <HelpSearch
                size="default"
                articles={PUBLIC}
                categories={HELP_CATEGORIES}
                onSubmit={(q) => go(`#search=${encodeURIComponent(q)}`)}
                onOpenArticle={(a) => go(a.href)}
                className="hidden w-64 md:block"
              />
            ) : (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<MockLink href="/signin" />}
              >
                Sign in
              </Button>
            )
          }
          linkAs={GoLink}
        />
        <main className="mx-auto w-full max-w-6xl px-4 py-8">
          {article ? (
            <HelpArticleView
              article={article}
              articles={PUBLIC}
              categories={HELP_CATEGORIES}
              onFeedback={(f) =>
                toast(
                  f.helpful
                    ? "Thanks — glad it helped"
                    : `Feedback: ${f.reason}`
                )
              }
              linkAs={GoLink}
            />
          ) : category ? (
            <HelpCategoryPage
              category={category}
              categories={HELP_CATEGORIES}
              articles={PUBLIC}
              linkAs={GoLink}
            />
          ) : query !== null ? (
            <div className="flex flex-col gap-4">
              <h1 className="text-2xl font-semibold">Results for “{query}”</h1>
              <HelpSearchResults
                query={query}
                articles={PUBLIC}
                categories={HELP_CATEGORIES}
                contact={contact}
                linkAs={GoLink}
              />
            </div>
          ) : (
            <HelpCenterHome
              categories={HELP_CATEGORIES}
              articles={PUBLIC}
              onSearch={(q) => go(`#search=${encodeURIComponent(q)}`)}
              onOpenArticle={(a) => go(a.href)}
              contact={contact}
              linkAs={GoLink}
            />
          )}
        </main>
        <LiveChatWidget
          variant="bubble"
          agents={CHAT_AGENTS}
          brand="Northwind Goods"
          messages={chat.messages}
          typing={chat.typing}
          onSend={chat.send}
          ended={chat.ended}
          onEnd={chat.end}
          onRate={(a) => toast(`Rated ${a.score}/5`)}
          quickReplies={["Where is my order?", "Return an item"]}
        />
      </div>
    </GoContext>
  )
}
