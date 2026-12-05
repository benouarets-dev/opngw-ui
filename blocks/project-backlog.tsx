"use client"

import { KanbanSquareIcon, PlusIcon } from "lucide-react"

import { BacklogList } from "@/components/opngw/backlog-list"
import { PageHeader } from "@/components/opngw/page-header"
import { SearchField } from "@/components/opngw/search-field"
import { SiteHeader } from "@/components/opngw/site-header"
import { Button } from "@/components/ui/button"
import { backlogSections } from "@/examples/projects"

import { MockLink } from "./mock"

const NAV = [
  { href: "/roadmap", label: "Roadmap" },
  { href: "/backlog", label: "Backlog", current: true },
  { href: "/board", label: "Board" },
]

/**
 * A project's backlog: the active sprint, the next planned one and the unplanned backlog with
 * estimates per status. Issues are ranked and planned by dragging them between the sections.
 */
export default function ProjectBacklogBlock() {
  const sections = backlogSections.map((s) =>
    s.active
      ? {
          ...s,
          action: (
            <Button variant="outline" size="sm">
              Complete sprint
            </Button>
          ),
        }
      : s.id === "s15"
        ? {
            ...s,
            action: (
              <Button variant="outline" size="sm">
                Start sprint
              </Button>
            ),
          }
        : {
            ...s,
            action: (
              <Button variant="outline" size="sm">
                Create sprint
              </Button>
            ),
          }
  )
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <KanbanSquareIcon className="size-5" /> Web shop
          </>
        }
        nav={NAV}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title="Backlog"
          description="Rank issues and plan the next sprints."
        >
          <Button>
            <PlusIcon /> Create issue
          </Button>
        </PageHeader>
        <div className="max-w-xs">
          <SearchField placeholder="Search issues" />
        </div>
        <BacklogList sections={sections} onAdd={() => {}} linkAs={MockLink} />
      </main>
    </div>
  )
}
