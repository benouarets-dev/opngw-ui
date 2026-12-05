import { TicketThread } from "@/components/opngw/ticket-thread"

/** An escalated ticket: a breached SLA event in red, a reminder in amber and a long file name. */
export default function TicketThreadEscalated() {
  return (
    <TicketThread
      className="w-full max-w-2xl"
      entries={[
        {
          id: "m1",
          kind: "message",
          role: "requester",
          author: "Jonas Velde",
          time: "Mon 16:05",
          body: "Our team can no longer sign in since the update this afternoon. Every login ends on a blank page.",
          attachments: [
            {
              name: "login-blank-page-after-update-screen-recording.mp4",
              href: "#",
              size: "14.8 MB",
            },
          ],
        },
        {
          id: "s1",
          kind: "event",
          role: "system",
          author: "SLA",
          time: "Mon 17:05",
          body: "First response overdue",
          tone: "danger",
        },
        {
          id: "s2",
          kind: "event",
          role: "system",
          author: "System",
          time: "Mon 17:06",
          body: "Escalated to Tier 2 and priority set to Urgent",
          tone: "warning",
        },
        {
          id: "n1",
          kind: "note",
          role: "agent",
          author: "Priya Okafor",
          time: "Mon 17:20",
          body: "Reproduced with SSO accounts only. Rolling back the session cookie change.",
        },
      ]}
    />
  )
}
