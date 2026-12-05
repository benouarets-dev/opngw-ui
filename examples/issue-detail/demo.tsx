"use client"

import * as React from "react"

import { IssueDetail } from "@/components/opngw/issue-detail"
import { TicketThread } from "@/components/opngw/ticket-thread"
import { issueActivity, issueDetail, workflow } from "@/examples/projects"

/** The status select and the sub-task checkboxes change the example issue. */
export default function IssueDetailDemo() {
  const [issue, setIssue] = React.useState(issueDetail)
  return (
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
      className="w-full"
    >
      <TicketThread entries={issueActivity} />
    </IssueDetail>
  )
}
