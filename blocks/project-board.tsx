"use client"

import { KanbanSquareIcon } from "lucide-react"

import { KanbanBoard } from "@/components/opngw/kanban-board"
import { SiteHeader } from "@/components/opngw/site-header"
import { SprintHeader } from "@/components/opngw/sprint-header"
import { Button } from "@/components/ui/button"
import { boardColumns } from "@/examples/projects"

import { MockLink } from "./mock"

const NAV = [
  { href: "/roadmap", label: "Roadmap" },
  { href: "/backlog", label: "Backlog" },
  { href: "/board", label: "Board", current: true },
]

/**
 * A project's sprint board like Jira or Trello: the sprint with goal, dates and progress, and
 * the columns of its workflow. Cards move by dragging or with their `…` menu; "In progress" is
 * over its work-in-progress limit.
 */
export default function ProjectBoardBlock() {
  return (
    <div className="flex h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <KanbanSquareIcon className="size-5" /> Web shop
          </>
        }
        nav={NAV}
        linkAs={MockLink}
      />
      <main className="flex min-h-0 w-full flex-1 flex-col gap-6 px-4 py-6 md:px-6">
        <SprintHeader
          name="WEB Sprint 14"
          dates="Dec 2 – Dec 13"
          remaining="6 days left"
          goal="Customers can pay with a saved card, and search forgives typos."
          progress={{ todo: 6, inProgress: 15, done: 8 }}
          actions={<Button variant="outline">Complete sprint</Button>}
        />
        <KanbanBoard
          columns={boardColumns}
          onAdd={() => {}}
          linkAs={MockLink}
          className="min-h-0 flex-1"
        />
      </main>
    </div>
  )
}
