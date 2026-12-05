"use client"

import {
  CalendarIcon,
  ContactIcon,
  FolderIcon,
  ListTodoIcon,
  MailIcon,
  SettingsIcon,
} from "lucide-react"
import * as React from "react"

import { MailApp, type MailComposeRequest } from "@/blocks/mail-app"
import type { GwEvent } from "@/components/opngw/groupware-shared"
import { MailSpamReport } from "@/components/opngw/mail-spam"
import {
  CalendarSection,
  ContactsSection,
  contactSearch,
  FilesSection,
  gwContacts,
  gwEvents,
  SettingsSection,
  TasksSection,
} from "@/examples/groupware-apps"
import { gwSpamVerdict, TIME_ZONE } from "@/examples/groupware"
import { cn } from "@/lib/utils"

const APPS = [
  ["mail", "Mail", MailIcon],
  ["calendar", "Calendar", CalendarIcon],
  ["contacts", "Contacts", ContactIcon],
  ["tasks", "Tasks", ListTodoIcon],
  ["files", "Files", FolderIcon],
  ["settings", "Settings", SettingsIcon],
] as const

type App = (typeof APPS)[number][0]

/**
 * The whole suite in one shell, like Stalwart's web client: a rail switches Mail, Calendar,
 * Contacts, Tasks, Files and Settings over shared mock data. Answering an invitation in Mail
 * puts it into the calendar (or updates your RSVP), contacts feed the composer's autocomplete,
 * and "Send e-mail" on a contact opens a composer in Mail.
 */
export default function GroupwareAppBlock() {
  const [app, setApp] = React.useState<App>("mail")
  const [events, setEvents] = React.useState<GwEvent[]>(gwEvents)
  const [contacts, setContacts] = React.useState(gwContacts)
  const [compose, setCompose] = React.useState<MailComposeRequest>()
  const [status, setStatus] = React.useState("")
  return (
    <div className="flex h-svh flex-col bg-background text-foreground md:flex-row">
      <nav
        aria-label="Apps"
        className="order-last flex shrink-0 justify-around border-t bg-muted/30 md:order-first md:w-16 md:flex-col md:justify-start md:gap-1 md:border-t-0 md:border-r md:py-3"
      >
        {APPS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            aria-current={app === id ? "page" : undefined}
            aria-label={label}
            title={label}
            onClick={() => setApp(id)}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium md:mx-2 md:flex-none md:rounded-lg",
              app === id
                ? "text-primary md:bg-primary/10"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Mail stays mounted so drafts and the open thread survive switching apps. */}
        <div
          className={cn("min-h-0 flex-1", app === "mail" ? "flex" : "hidden")}
        >
          <MailApp
            className="h-full w-full"
            composeRequest={compose}
            searchContacts={contactSearch(contacts)}
            renderMessageExtras={(m) =>
              m.from.email === "win@prizes.example" ? (
                <MailSpamReport verdict={gwSpamVerdict} onTrain={() => {}} />
              ) : null
            }
            onInvite={(m, response) => {
              const invite = m.invite!
              const rsvp = response
              setEvents((all) => {
                const id = `imip-${m.id}`
                const event: GwEvent = {
                  id,
                  calendarId: "work",
                  title: invite.title,
                  start: new Date(invite.start).toISOString(),
                  end: new Date(invite.end).toISOString(),
                  allDay: invite.allDay,
                  timeZone: TIME_ZONE,
                  location: invite.location,
                  organizer: invite.organizer,
                  availability:
                    rsvp === "tentative"
                      ? "tentative"
                      : rsvp === "declined"
                        ? "free"
                        : "busy",
                  attendees: (invite.attendees ?? []).map((a) => ({
                    name: a.name,
                    email: a.email,
                    rsvp:
                      a.email === "ada@opngw.com"
                        ? rsvp
                        : (a.response ?? "needs-action"),
                  })),
                  sourceMessageId: m.id,
                }
                return rsvp === "declined"
                  ? all.filter((e) => e.id !== id)
                  : [...all.filter((e) => e.id !== id), event]
              })
              setTimeout(() => setStatus(""), 4000)
              setStatus(
                response === "declined"
                  ? `Declined “${invite.title}”; removed from your calendar.`
                  : `“${invite.title}” is in your calendar (${response}).`
              )
            }}
          />
        </div>
        {app === "calendar" ? (
          <CalendarSection
            events={events}
            onEventsChange={setEvents}
            contacts={contacts}
            className="min-h-0 flex-1"
          />
        ) : null}
        {app === "contacts" ? (
          <ContactsSection
            contacts={contacts}
            onContactsChange={setContacts}
            onCompose={(to) => {
              setCompose({ id: `${to.email}-${Date.now()}`, to: [to] })
              setApp("mail")
            }}
            className="min-h-0 flex-1"
          />
        ) : null}
        {app === "tasks" ? <TasksSection className="min-h-0 flex-1" /> : null}
        {app === "files" ? <FilesSection className="min-h-0 flex-1" /> : null}
        {app === "settings" ? (
          <SettingsSection className="min-h-0 flex-1" />
        ) : null}
      </main>
      <p
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed top-3 left-1/2 z-50 -translate-x-1/2 empty:hidden"
      >
        {status ? (
          <span className="rounded-lg bg-foreground px-3 py-2 text-sm text-background shadow-lg">
            {status}
          </span>
        ) : null}
      </p>
    </div>
  )
}
