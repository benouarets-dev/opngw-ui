"use client"

import * as React from "react"

import type { CrmActivity } from "@/components/opngw/crm"
import { CrmTimeline } from "@/components/opngw/crm-timeline"
import { createMailDraft, MailComposer } from "@/components/opngw/mail-composer"
import { FEATURED, ME, NOW, USERS } from "@/examples/crm"

/** The email tab uses the `emailComposer` slot with the rich mail composer; sending logs the email. */
export default function CrmTimelineWithMailComposer() {
  const [activities, setActivities] = React.useState<CrmActivity[]>([])
  return (
    <CrmTimeline
      className="w-full max-w-2xl"
      activities={activities}
      users={USERS}
      now={NOW}
      defaultComposerType="email"
      composerTypes={["email", "note"]}
      emailComposer={(log) => (
        <MailComposer
          defaultValue={createMailDraft({
            to: [{ name: "Maya Lindqvist", email: FEATURED.contact.email }],
            subject: "Next steps",
          })}
          onSend={(draft) => {
            log({
              type: "email",
              at: NOW,
              subject: draft.subject,
              body: draft.html.replace(/<[^>]+>/g, " ").trim(),
              direction: "out",
            })
            setActivities((list) => [
              {
                id: `m-${list.length}`,
                type: "email",
                at: NOW,
                actorId: ME.id,
                subject: draft.subject,
                direction: "out",
                opens: 0,
              },
              ...list,
            ])
          }}
        />
      )}
      onLog={(draft) =>
        draft.type === "note" &&
        setActivities((list) => [
          {
            id: `n-${list.length}`,
            type: "note",
            at: draft.at,
            actorId: ME.id,
            body: draft.body,
          },
          ...list,
        ])
      }
    />
  )
}
