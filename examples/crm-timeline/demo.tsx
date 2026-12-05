"use client"

import * as React from "react"

import type { CrmActivity } from "@/components/opngw/crm"
import { CrmTimeline } from "@/components/opngw/crm-timeline"
import { activitiesOf, FEATURED, ME, NOW, USERS } from "@/examples/crm"

/**
 * The timeline of a contact: filter chips by type, a pinned note, an inline composer (log a call
 * with outcome and duration, a meeting, an email, a task or a note), and comments with @mentions.
 */
export default function CrmTimelineDemo() {
  const [activities, setActivities] = React.useState<CrmActivity[]>(() =>
    activitiesOf({ contactId: FEATURED.contact.id }).slice(0, 14)
  )
  return (
    <CrmTimeline
      className="w-full max-w-2xl"
      activities={activities}
      users={USERS}
      now={NOW}
      onLog={(draft) =>
        setActivities((list) => [
          {
            id: `new-${list.length}`,
            type: draft.type,
            at: draft.at,
            actorId: ME.id,
            subject: draft.subject,
            body: draft.body,
            duration: draft.duration,
            outcome: draft.outcome,
            direction: draft.direction,
            done: draft.type === "task" ? false : undefined,
          },
          ...list,
        ])
      }
      onPinChange={(id, pinned) =>
        setActivities((list) =>
          list.map((a) => (a.id === id ? { ...a, pinned } : a))
        )
      }
      onTaskDone={(id, done) =>
        setActivities((list) =>
          list.map((a) => (a.id === id ? { ...a, done } : a))
        )
      }
      onComment={(id, body) =>
        setActivities((list) =>
          list.map((a) =>
            a.id === id
              ? {
                  ...a,
                  comments: [
                    ...(a.comments ?? []),
                    { id: `cm-${Date.now()}`, authorId: ME.id, at: NOW, body },
                  ],
                }
              : a
          )
        )
      }
    />
  )
}
