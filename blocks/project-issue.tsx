"use client"

import { EyeIcon, KanbanSquareIcon, Share2Icon } from "lucide-react"
import * as React from "react"

import { IssueDetail } from "@/components/opngw/issue-detail"
import { SiteHeader } from "@/components/opngw/site-header"
import { TicketThread } from "@/components/opngw/ticket-thread"
import { Button } from "@/components/ui/button"
import { issueActivity, issueDetail, workflow } from "@/examples/projects"

import { MockLink } from "./mock"

const NAV = [
  { href: "/roadmap", label: "Roadmap" },
  { href: "/backlog", label: "Backlog" },
  { href: "/board", label: "Board", current: true },
]

/**
 * An issue's page: breadcrumb, description, sub-tasks, linked issues and the activity, with
 * the details and a status select on the right. Status and sub-tasks change the example.
 */
export default function ProjectIssueBlock() {
  const [issue, setIssue] = React.useState(issueDetail)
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
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <IssueDetail
          issue={issue}
          statuses={workflow}
          onStatusChange={(status) =>
            setIssue({
              ...issue,
              status,
              statusCategory:
                workflow.find((s) => s.value === status)?.category ?? "todo",
            })
          }
          onSubtaskToggle={(id, done) =>
            setIssue({
              ...issue,
              subtasks: issue.subtasks?.map((s) =>
                s.id === id ? { ...s, done } : s
              ),
            })
          }
          actions={
            <>
              <Button variant="outline" size="sm">
                <EyeIcon /> Watch
              </Button>
              <Button variant="outline" size="sm">
                <Share2Icon /> Share
              </Button>
            </>
          }
          linkAs={MockLink}
        >
          <TicketThread entries={issueActivity} />
        </IssueDetail>
      </main>
    </div>
  )
}
