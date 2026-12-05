"use client"

import { LifeBuoyIcon } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/opngw/user-avatar"
import {
  PortalNewRequest,
  PortalTicketDetail,
  PortalTicketList,
} from "@/components/opngw/customer-portal"
import { HelpSearch } from "@/components/opngw/knowledge-base"
import { SiteHeader } from "@/components/opngw/site-header"
import { done } from "@/examples/use-cases"
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  PORTAL_THREAD,
  PORTAL_TICKETS,
  wait,
} from "@/examples/support"

import { MockLink } from "./mock"

const PUBLIC = HELP_ARTICLES.filter((a) => a.visibility === "public")

/**
 * The customer portal: “My requests” with filters and search, a request's conversation with
 * reply, “Mark as solved” and the CSAT survey, and “New request” that suggests help articles
 * while the subject is typed.
 */
export default function SupportPortalBlock() {
  const [tickets, setTickets] = React.useState(PORTAL_TICKETS)
  const [view, setView] = React.useState("list")
  const open = tickets.find((t) => t.id === view)
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <LifeBuoyIcon className="size-5" /> Northwind Help
          </>
        }
        nav={[
          { href: "/help", label: "Help centre" },
          { href: "/requests", label: "My requests", current: true },
        ]}
        actions={
          <span className="flex items-center gap-2 text-sm">
            <UserAvatar
              name="Sarah Klein"
              email="sarah.klein@mail.example"
              className="size-7 rounded-full"
            />
            <span className="hidden sm:inline">Sarah Klein</span>
          </span>
        }
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
        {view === "list" && (
          <HelpSearch
            size="default"
            articles={PUBLIC}
            categories={HELP_CATEGORIES}
            onOpenArticle={(a) => toast(`Open “${a.title}”`)}
          />
        )}
        {view === "new" ? (
          <>
            <h1 className="text-2xl font-semibold">Submit a request</h1>
            <PortalNewRequest
              categories={HELP_CATEGORIES.map((c) => c.title)}
              articles={PUBLIC}
              onSubmit={async (r) => {
                await wait()
                setTickets((list) => [
                  {
                    id: "p-new",
                    number: "#4840",
                    subject: r.subject,
                    status: "open",
                    createdAt: "2026-11-20T09:30:00Z",
                    updatedAt: "2026-11-20T09:30:00Z",
                    category: r.category,
                    priority: r.priority,
                  },
                  ...list,
                ])
                return "#4840"
              }}
              onViewTicket={() => setView("p-new")}
              onCancel={() => setView("list")}
            />
          </>
        ) : open ? (
          <PortalTicketDetail
            ticket={open}
            entries={
              open.id === "p1" ? PORTAL_THREAD : PORTAL_THREAD.slice(0, 1)
            }
            onReply={done}
            onBack={() => setView("list")}
            onSolve={() =>
              setTickets((list) =>
                list.map((t) =>
                  t.id === open.id
                    ? { ...t, status: "solved", awaitingYou: false }
                    : t
                )
              )
            }
            onRate={(a) => toast(`Thanks for rating ${a.score}/5`)}
          />
        ) : (
          <PortalTicketList
            tickets={tickets}
            onSelect={(id) => {
              setTickets((list) =>
                list.map((t) => (t.id === id ? { ...t, unread: false } : t))
              )
              setView(id)
            }}
            onNew={() => setView("new")}
          />
        )}
      </main>
    </div>
  )
}
