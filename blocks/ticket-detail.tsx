"use client"

import { LifeBuoyIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { LiveIndicator } from "@/components/opngw/live-indicator"
import { SiteHeader } from "@/components/opngw/site-header"
import { StepTimeline } from "@/components/opngw/step-timeline"
import {
  PriorityBadge,
  SlaBadge,
  type TicketPriority,
  type TicketStatus,
  TicketStatusBadge,
} from "@/components/opngw/ticket-badges"
import { TicketComposer } from "@/components/opngw/ticket-composer"
import { TicketProperties } from "@/components/opngw/ticket-properties"
import {
  type ThreadEntry,
  TicketThread,
} from "@/components/opngw/ticket-thread"
import { AGENTS, thread } from "@/examples/use-cases"

import { MockLink } from "./mock"

/**
 * A ticket for an agent: the conversation with internal notes and events, the composer, and on
 * the right the properties that save on change and the SLA workflow's steps. Replies and changes
 * appear in the thread at once, as the live channel (a Durable Object) pushes them to every
 * open page.
 */
export default function TicketDetailBlock() {
  const [entries, setEntries] = React.useState<ThreadEntry[]>(thread)
  const [status, setStatus] = React.useState<TicketStatus>("pending")
  const [priority, setPriority] = React.useState<TicketPriority>("urgent")
  const [assignee, setAssignee] = React.useState<string>("Ada Brandt")
  const event = (body: string) =>
    setEntries((all) => [
      ...all,
      {
        id: `e${all.length + 1}`,
        kind: "event",
        role: "system",
        author: "System",
        time: "now",
        body,
      },
    ])
  const send = async (_: FormState, data: FormData): Promise<FormState> => {
    await new Promise((r) => setTimeout(r, 300))
    const kind = data.get("kind") === "note" ? "note" : "message"
    const files = data
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0)
    setEntries((all) => [
      ...all,
      {
        id: `e${all.length + 1}`,
        kind,
        role: "agent",
        author: "Ada Brandt",
        time: "now",
        body: String(data.get("body") ?? ""),
        attachments: files.map((f) => ({
          name: f.name,
          href: "#",
          size: `${Math.ceil(f.size / 1024)} KB`,
        })),
      },
    ])
    return { ok: true }
  }
  const update = async (_: FormState, data: FormData): Promise<FormState> => {
    if (data.has("status")) {
      setStatus(data.get("status") as TicketStatus)
      event(`Status changed to ${String(data.get("status"))}`)
    }
    if (data.has("priority")) {
      setPriority(data.get("priority") as TicketPriority)
      event(`Priority changed to ${String(data.get("priority"))}`)
    }
    if (data.has("assignee")) {
      setAssignee(String(data.get("assignee")))
      event(
        data.get("assignee")
          ? `Assigned to ${String(data.get("assignee"))}`
          : "Unassigned"
      )
    }
    return { ok: true }
  }
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <LifeBuoyIcon className="size-5" /> Help desk
          </>
        }
        nav={[
          { href: "/inbox", label: "Inbox", current: true },
          { href: "/new", label: "New request" },
        ]}
        actions={<LiveIndicator state="connected" />}
        linkAs={MockLink}
      />
      <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_16rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-sm text-muted-foreground">#1042</p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Checkout fails with a 502 after payment
            </h1>
            <div className="flex flex-wrap gap-2">
              <TicketStatusBadge status={status} />
              <PriorityBadge priority={priority} />
              <SlaBadge state="met">answered in 39 min</SlaBadge>
            </div>
          </div>
          <TicketThread entries={entries} />
          <TicketComposer send={send} />
        </div>
        <aside className="flex flex-col gap-8">
          <TicketProperties
            status={status}
            priority={priority}
            assignee={assignee}
            agents={AGENTS}
            update={update}
            details={[
              { label: "Requester", value: "Mara Jensen" },
              { label: "Channel", value: "Web form" },
              { label: "Created", value: "Today, 09:12" },
            ]}
          />
          <section className="flex flex-col gap-3 border-t pt-4">
            <h2 className="text-xs font-medium text-muted-foreground">
              SLA workflow
            </h2>
            <StepTimeline
              label="SLA workflow"
              steps={[
                {
                  id: "created",
                  title: "Ticket created",
                  state: "done",
                  time: "09:12",
                },
                {
                  id: "reminder",
                  title: "Reminder",
                  state: "done",
                  detail: "No answer after 30 min",
                  time: "09:42",
                },
                {
                  id: "response",
                  title: "First response",
                  state: "done",
                  time: "09:51",
                },
                {
                  id: "escalate",
                  title: "Escalation",
                  state: "pending",
                  detail: "Skipped: answered in time",
                },
              ]}
            />
          </section>
        </aside>
      </main>
    </div>
  )
}
