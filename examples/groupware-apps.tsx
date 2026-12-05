"use client"

// The sections of the groupware blocks (calendar, contacts, tasks, files, mail settings, mail
// admin) on the mock data of examples/groupware.tsx. Each keeps its own state unless the
// caller lifts it (the groupware-app block shares events and contacts with mail).
import { ArrowLeftIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import { AddressBookNav, ContactsList } from "@/components/opngw/contacts-list"
import { ContactDetail, ContactEditor } from "@/components/opngw/contact-detail"
import { EventEditor } from "@/components/opngw/event-editor"
import { CalendarPlanner } from "@/components/opngw/calendar-planner"
import { FileShares } from "@/components/opngw/file-shares"
import {
  contactName,
  type GwContact,
  type GwEvent,
  type GwOccurrence,
  type GwTask,
  mergeContacts,
  parseVCards,
  toVCard,
} from "@/components/opngw/groupware-shared"
import {
  DeliveryLog,
  MailDomains,
  MailPrincipals,
  MailQueue,
  MailReports,
  SpamFilterOverview,
} from "@/components/opngw/mail-admin"
import {
  MailClientSetup,
  MailForwarding,
  MailQuota,
  MailboxSharing,
} from "@/components/opngw/mail-account"
import {
  ActiveSessions,
  AppPasswords,
  EncryptionKeys,
  TwoFactorSetup,
} from "@/components/opngw/mail-security"
import {
  MailIdentities,
  MailSignaturesEditor,
  MailVacationResponder,
  type MailVacationSettings,
} from "@/components/opngw/mail-settings"
import { MailSpamReport, SpamLists } from "@/components/opngw/mail-spam"
import { SieveEditor } from "@/components/opngw/sieve-editor"
import { TaskList } from "@/components/opngw/task-list"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  GW_TODAY,
  gwAppPasswords,
  gwBooks,
  gwCalendars,
  gwContacts,
  gwDeliveries,
  gwDmarc,
  gwDomains,
  gwEndpoints,
  gwEvents,
  gwFiles,
  gwKeys,
  gwPrincipals,
  gwQueue,
  gwSessions,
  gwShares,
  gwSharedResources,
  gwSharedWithMe,
  gwSpamFilter,
  gwSpamVerdict,
  gwTaskLists,
  gwTasks,
  gwTls,
  lookupFreeBusy,
  TIME_ZONE,
} from "@/examples/groupware"
import {
  MAIL_NOW,
  mailFolders,
  mailIdentities,
  mailLabels,
  mailRules,
  mailSignatures,
} from "@/examples/mail"
import { cn } from "@/lib/utils"

export const LOCALE = "en-GB"
const ME = { name: "Ada Brandt", email: "ada@opngw.com" }

/** Searches contacts by name or address, for composers and guest fields. */
export function contactSearch(contacts: GwContact[]) {
  return (query: string) => {
    const q = query.toLowerCase()
    return contacts
      .filter((c) => c.kind !== "group")
      .flatMap((c) =>
        (c.emails ?? []).map((e) => ({ name: contactName(c), email: e.value }))
      )
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
      )
      .slice(0, 6)
  }
}

/* ------------------------------------------------------------------------------------------
 * Calendar
 * ---------------------------------------------------------------------------------------- */

export function CalendarSection({
  events,
  onEventsChange,
  contacts = gwContacts,
  className,
}: {
  events: GwEvent[]
  onEventsChange: (events: GwEvent[]) => void
  contacts?: GwContact[]
  className?: string
}) {
  const [calendars, setCalendars] = React.useState(gwCalendars)
  const [editing, setEditing] = React.useState<{
    event: GwEvent
    occurrence?: GwOccurrence
    isNew?: boolean
  }>()
  const save = (e: GwEvent) => {
    onEventsChange(
      editing?.isNew
        ? [...events, e]
        : events.map((x) => (x.id === e.id ? e : x))
    )
    setEditing(undefined)
  }
  return (
    <>
      <CalendarPlanner
        events={events}
        calendars={calendars}
        onCalendarToggle={(id, visible) =>
          setCalendars((all) =>
            all.map((c) => (c.id === id ? { ...c, visible } : c))
          )
        }
        defaultView="week"
        now={MAIL_NOW}
        locale={LOCALE}
        onSelectEvent={(o) => setEditing({ event: o.event, occurrence: o })}
        onCreate={({ start, end, allDay }) =>
          setEditing({
            isNew: true,
            event: {
              id: `ev-${Math.random().toString(36).slice(2, 9)}`,
              calendarId: "work",
              title: "",
              start: start.toISOString(),
              end: end.toISOString(),
              allDay,
              timeZone: TIME_ZONE,
            },
          })
        }
        className={className}
      />
      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
      >
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing?.isNew ? "New event" : editing?.event.title}
            </DialogTitle>
          </DialogHeader>
          {editing ? (
            <>
              {editing.occurrence && editing.event.rrule ? (
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/50 p-2 text-sm">
                  <span className="flex-1">
                    This occurrence:{" "}
                    {new Intl.DateTimeFormat(LOCALE, {
                      dateStyle: "full",
                      timeStyle: "short",
                    }).format(editing.occurrence.start)}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const ex = editing.occurrence!.start.toISOString()
                      onEventsChange(
                        events.map((x) =>
                          x.id === editing.event.id
                            ? { ...x, exdates: [...(x.exdates ?? []), ex] }
                            : x
                        )
                      )
                      setEditing(undefined)
                    }}
                  >
                    Skip only this one
                  </Button>
                </div>
              ) : null}
              <EventEditor
                key={editing.event.id}
                defaultValue={editing.event}
                calendars={calendars}
                me={ME}
                locale={LOCALE}
                onSave={save}
                onCancel={() => setEditing(undefined)}
                onDelete={
                  editing.isNew
                    ? undefined
                    : (e) => {
                        onEventsChange(events.filter((x) => x.id !== e.id))
                        setEditing(undefined)
                      }
                }
                onLookupFreeBusy={lookupFreeBusy}
                onCreateVideoLink={() =>
                  `https://meet.opngw.com/${Math.random().toString(36).slice(2, 8)}`
                }
                onSearchContacts={contactSearch(contacts)}
                timeZones={[
                  "Europe/Berlin",
                  "Europe/London",
                  "Europe/Lisbon",
                  "America/New_York",
                  "America/Los_Angeles",
                  "Asia/Tokyo",
                  "UTC",
                ]}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}

/* ------------------------------------------------------------------------------------------
 * Contacts
 * ---------------------------------------------------------------------------------------- */

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ContactsSection({
  contacts,
  onContactsChange,
  onCompose,
  className,
}: {
  contacts: GwContact[]
  onContactsChange: (contacts: GwContact[]) => void
  onCompose?: (to: { name?: string; email: string }) => void
  className?: string
}) {
  const [current, setCurrent] = React.useState("all")
  const [openId, setOpenId] = React.useState<string>()
  const [selected, setSelected] = React.useState<string[]>([])
  const [editing, setEditing] = React.useState<GwContact>()
  const [status, setStatus] = React.useState("")
  const groups = contacts.filter((c) => c.kind === "group")
  const shown = contacts.filter((c) =>
    current === "all"
      ? true
      : current === "starred"
        ? c.starred
        : current.startsWith("book:")
          ? c.bookId === current.slice(5)
          : (
              contacts.find((g) => g.id === current.slice(6))?.members ?? []
            ).includes(c.id)
  )
  const open = contacts.find((c) => c.id === openId)
  const counts: Record<string, number> = { all: contacts.length }
  for (const b of gwBooks)
    counts[`book:${b.id}`] = contacts.filter((c) => c.bookId === b.id).length
  const detail = editing ? (
    <ContactEditor
      key={editing.id}
      defaultValue={editing}
      books={gwBooks}
      groups={groups}
      onCancel={() => setEditing(undefined)}
      onSave={(c) => {
        const exists = contacts.some((x) => x.id === c.id)
        // Keep group membership in step with the contact's groups.
        onContactsChange(
          (exists
            ? contacts.map((x) => (x.id === c.id ? c : x))
            : [...contacts, c]
          ).map((g) =>
            g.kind === "group"
              ? {
                  ...g,
                  members: c.groups?.includes(g.id)
                    ? [...new Set([...(g.members ?? []), c.id])]
                    : (g.members ?? []).filter((m) => m !== c.id),
                }
              : g
          )
        )
        setEditing(undefined)
        setOpenId(c.id)
      }}
    />
  ) : open ? (
    <ContactDetail
      contact={{
        ...open,
        groups: groups
          .filter((g) => g.members?.includes(open.id))
          .map((g) => g.id),
      }}
      books={gwBooks}
      contacts={contacts}
      locale={LOCALE}
      onCompose={onCompose ?? ((to) => setStatus(`Compose to ${to.email}`))}
      onEdit={
        gwBooks.find((b) => b.id === open.bookId)?.readOnly
          ? undefined
          : () =>
              setEditing({
                ...open,
                groups: groups
                  .filter((g) => g.members?.includes(open.id))
                  .map((g) => g.id),
              })
      }
      onDelete={() => {
        onContactsChange(contacts.filter((c) => c.id !== open.id))
        setOpenId(undefined)
      }}
      onToggleStar={() =>
        onContactsChange(
          contacts.map((c) =>
            c.id === open.id ? { ...c, starred: !c.starred } : c
          )
        )
      }
      onOpenContact={setOpenId}
    />
  ) : (
    <p className="p-8 text-center text-sm text-muted-foreground">
      Pick a contact.
    </p>
  )
  return (
    <div className={cn("flex min-h-0", className)}>
      <aside className="hidden w-56 shrink-0 flex-col gap-3 overflow-y-auto border-r p-3 lg:flex">
        <Button
          onClick={() =>
            setEditing({
              id: `c-${Math.random().toString(36).slice(2, 9)}`,
              bookId: "personal",
              name: {},
              emails: [{ type: "home", value: "" }],
            })
          }
          className="justify-start"
        >
          <PlusIcon /> New contact
        </Button>
        <AddressBookNav
          books={gwBooks}
          groups={groups}
          current={current}
          onSelect={(id) => {
            setCurrent(id)
            setSelected([])
          }}
          counts={counts}
        />
      </aside>
      <ContactsList
        contacts={shown}
        activeId={openId}
        onOpen={(id) => {
          setOpenId(id)
          setEditing(undefined)
        }}
        selected={selected}
        onSelectedChange={setSelected}
        locale={LOCALE}
        onMergeDuplicates={(sets) => {
          let next = contacts
          for (const set of sets) {
            const merged = mergeContacts(set)
            const ids = set.map((c) => c.id)
            next = [...next.filter((c) => !ids.includes(c.id)), merged].map(
              (g) =>
                g.kind === "group"
                  ? {
                      ...g,
                      members: [
                        ...new Set(
                          (g.members ?? []).map((m) =>
                            ids.includes(m) ? merged.id : m
                          )
                        ),
                      ],
                    }
                  : g
            )
          }
          onContactsChange(next)
          setStatus(`Merged ${sets.length} sets of duplicates.`)
        }}
        onImport={(text) => {
          const added = parseVCards(text, "personal")
          onContactsChange([...contacts, ...added])
          setStatus(`Imported ${added.length} contacts.`)
        }}
        onExport={(ids) =>
          download(
            "contacts.vcf",
            contacts
              .filter((c) => ids.includes(c.id))
              .map(toVCard)
              .join("\r\n"),
            "text/vcard"
          )
        }
        onDelete={(ids) => {
          onContactsChange(contacts.filter((c) => !ids.includes(c.id)))
          setSelected([])
        }}
        className={cn(
          "w-full border-r md:w-80 md:shrink-0",
          (open || editing) && "max-md:hidden"
        )}
      />
      <section
        aria-label="Contact"
        className={cn(
          "min-w-0 flex-1 overflow-y-auto",
          !(open || editing) && "max-md:hidden"
        )}
      >
        {open || editing ? (
          <Button
            variant="ghost"
            size="sm"
            className="m-2 md:hidden"
            onClick={() => {
              setOpenId(undefined)
              setEditing(undefined)
            }}
          >
            <ArrowLeftIcon /> Contacts
          </Button>
        ) : null}
        {detail}
      </section>
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Tasks and files
 * ---------------------------------------------------------------------------------------- */

export function TasksSection({ className }: { className?: string }) {
  const [tasks, setTasks] = React.useState<GwTask[]>(gwTasks)
  return (
    <TaskList
      lists={gwTaskLists}
      tasks={tasks}
      onTasksChange={setTasks}
      today={GW_TODAY}
      locale={LOCALE}
      className={className}
    />
  )
}

export function FilesSection({ className }: { className?: string }) {
  const [share, setShare] = React.useState("home")
  const [folder, setFolder] = React.useState("home")
  const items = gwFiles[folder] ?? []
  const shareName = gwShares.find((s) => s.id === share)?.name ?? share
  const path = [
    { name: shareName, href: share },
    ...(folder !== share
      ? [
          {
            name: folder.split("/")[1].replace(/^./, (c) => c.toUpperCase()),
            href: folder,
          },
        ]
      : []),
  ]
  return (
    <FileShares
      shares={gwShares}
      current={share}
      onSelectShare={(id) => {
        setShare(id)
        setFolder(id)
      }}
      path={path}
      folders={items
        .filter((i) => i.folder)
        .map((i) => ({ id: i.id, name: i.name, href: i.id, meta: i.meta }))}
      files={items
        .filter((i) => !i.folder)
        .map((i) => ({
          id: i.id,
          name: i.name,
          href: i.id,
          type: i.type ?? "other",
          size: i.size ?? "",
          updated: i.updated ?? "",
        }))}
      onNavigate={(href) => gwFiles[href] && setFolder(href)}
      quota={{ used: 3.4e9, limit: 10e9, display: "3.4 GB of 10 GB" }}
      webdavUrl="https://dav.opngw.com/dav/file/ada@opngw.com/"
      className={className}
    />
  )
}

/* ------------------------------------------------------------------------------------------
 * Mail settings
 * ---------------------------------------------------------------------------------------- */

/** A deterministic stand-in for a QR code (render a real one with any QR library). */
function qrCells(value: string) {
  const hashes: number[] = []
  let h = 0
  for (let i = 0; i < 21 * 21; i++) {
    h = (h * 31 + value.charCodeAt(i % value.length) + i) | 0
    hashes.push(h)
  }
  return hashes
}

function QrPlaceholder({ value }: { value: string }) {
  const hashes = qrCells(value)
  const cells = hashes.map((h, i) => {
    const x = i % 21
    const y = Math.floor(i / 21)
    const finder = (cx: number, cy: number) =>
      x >= cx && x < cx + 7 && y >= cy && y < cy + 7
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) {
      const fx = x % 14 === x ? x : x - 14
      const fy = y % 14 === y ? y : y - 14
      const rx = fx > 6 ? fx - 14 : fx
      const ry = fy > 6 ? fy - 14 : fy
      return (
        rx === 0 ||
        ry === 0 ||
        rx === 6 ||
        ry === 6 ||
        (rx >= 2 && rx <= 4 && ry >= 2 && ry <= 4)
      )
    }
    return (h >>> 3) % 2 === 0
  })
  return (
    <svg
      viewBox="0 0 21 21"
      role="img"
      aria-label="QR code (placeholder)"
      className="size-full"
      shapeRendering="crispEdges"
    >
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={i % 21}
            y={Math.floor(i / 21)}
            width={1}
            height={1}
            fill="#000"
          />
        ) : null
      )}
    </svg>
  )
}

const SETTINGS_TABS = [
  ["signatures", "Signatures"],
  ["filters", "Filters (Sieve)"],
  ["vacation", "Vacation"],
  ["identities", "Addresses and forwarding"],
  ["security", "Security"],
  ["spam", "Spam"],
  ["sharing", "Sharing"],
  ["storage", "Storage"],
  ["apps", "Connect apps"],
] as const

export function SettingsSection({ className }: { className?: string }) {
  const [tab, setTab] =
    React.useState<(typeof SETTINGS_TABS)[number][0]>("signatures")
  const [signatures, setSignatures] = React.useState(mailSignatures)
  const [defaults, setDefaults] = React.useState<{
    new?: string
    reply?: string
  }>({ new: "work", reply: "short" })
  const [rules, setRules] = React.useState(mailRules)
  const [script, setScript] = React.useState<string>()
  const [vacation, setVacation] = React.useState<MailVacationSettings>({
    enabled: false,
    start: "2026-12-21",
    end: "2027-01-04",
    subject: "Out of office",
    message: "Thanks for your mail. I'm away until January 4.\n\nAda",
    interval: 4,
  })
  const [identities, setIdentities] = React.useState([
    ...mailIdentities,
    {
      id: "grace-sendas",
      name: "Grace Holm",
      email: "grace@opngw.com",
      kind: "sendAs" as const,
      dkim: "verified" as const,
    },
  ])
  const [forwarding, setForwarding] = React.useState({
    enabled: false,
    to: ["ada@brandt.example"],
    keepCopy: true,
  })
  const [passwords, setPasswords] = React.useState(gwAppPasswords)
  const [totp, setTotp] = React.useState<{
    enabled: boolean
    secret?: string
    codes?: string[]
  }>({ enabled: false })
  const [sessions, setSessions] = React.useState(gwSessions)
  const [keys, setKeys] = React.useState(gwKeys)
  const [atRest, setAtRest] = React.useState<"off" | "smime" | "openpgp">("off")
  const [lists, setLists] = React.useState({
    allow: ["@opngw.com", "marie@acme-labs.io"],
    block: ["win@prizes.example", "@spam.example"],
  })
  const [resources, setResources] = React.useState(gwSharedResources)
  const folders = mailFolders.flatMap((f) => [f, ...(f.children ?? [])])
  return (
    <div className={cn("flex min-h-0 flex-col md:flex-row", className)}>
      <nav
        aria-label="Settings"
        className="shrink-0 overflow-x-auto border-b md:w-56 md:overflow-y-auto md:border-r md:border-b-0 md:p-3"
      >
        <ul className="flex gap-1 p-2 md:flex-col md:p-0">
          {SETTINGS_TABS.map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-left text-sm whitespace-nowrap md:w-full",
                  tab === id ? "bg-accent font-medium" : "hover:bg-muted"
                )}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-8">
          {tab === "signatures" ? (
            <MailSignaturesEditor
              signatures={signatures}
              onChange={setSignatures}
              defaults={defaults}
              onDefaultsChange={setDefaults}
            />
          ) : null}
          {tab === "filters" ? (
            <SieveEditor
              rules={rules}
              onRulesChange={setRules}
              script={script}
              onScriptChange={setScript}
              vacation={vacation}
              from="ada@opngw.com"
              folders={folders}
              mailLabels={mailLabels}
            />
          ) : null}
          {tab === "vacation" ? (
            <>
              <MailVacationResponder
                value={vacation}
                onChange={setVacation}
                today={GW_TODAY}
              />
              <p className="text-sm text-muted-foreground">
                The responder runs as a Sieve <code>vacation</code> rule; see
                Filters.
              </p>
            </>
          ) : null}
          {tab === "identities" ? (
            <>
              <MailIdentities
                identities={identities}
                domains={["opngw.com", "opngw.lab"]}
                onAdd={({ name, email }) =>
                  setIdentities((all) => [
                    ...all,
                    {
                      id: email,
                      name: name || email,
                      email,
                      kind: "alias",
                      dkim: "pending",
                    },
                  ])
                }
                onRemove={(id) =>
                  setIdentities((all) => all.filter((i) => i.id !== id))
                }
                onMakeDefault={(id) =>
                  setIdentities((all) =>
                    all.map((i) => ({ ...i, default: i.id === id }))
                  )
                }
                onVerify={(id) =>
                  setIdentities((all) =>
                    all.map((i) =>
                      i.id === id ? { ...i, dkim: "verified" } : i
                    )
                  )
                }
              />
              <MailForwarding value={forwarding} onChange={setForwarding} />
            </>
          ) : null}
          {tab === "security" ? (
            <>
              <TwoFactorSetup
                enabled={totp.enabled}
                secret={totp.secret}
                otpauthUrl={
                  totp.secret
                    ? `otpauth://totp/opngw:ada@opngw.com?secret=${totp.secret}&issuer=opngw`
                    : undefined
                }
                qr={totp.secret ? <QrPlaceholder value={totp.secret} /> : null}
                onStart={() =>
                  setTotp({ enabled: false, secret: "JBSWY3DPEHPK3PXP" })
                }
                onVerify={(code) => {
                  // The demo accepts any six digits.
                  const ok = /^\d{6}$/.test(code)
                  if (ok)
                    setTotp({
                      enabled: true,
                      codes: [
                        "8f2k-4m1q",
                        "z7p0-c3vd",
                        "q9wl-2e6h",
                        "m4tr-8n1b",
                        "x5ya-7k2s",
                        "h3uf-0p9c",
                        "b6gn-5j4w",
                        "r1ez-9d7t",
                      ],
                    })
                  return ok
                }}
                onDisable={() => setTotp({ enabled: false })}
                recoveryCodes={totp.codes}
              />
              <AppPasswords
                passwords={passwords}
                locale={LOCALE}
                onCreate={(name) => {
                  setPasswords((all) => [
                    ...all,
                    { id: name, name, created: new Date().toISOString() },
                  ])
                  return Array.from({ length: 4 }, () =>
                    Math.random().toString(36).slice(2, 6)
                  ).join("-")
                }}
                onRevoke={(id) =>
                  setPasswords((all) => all.filter((p) => p.id !== id))
                }
              />
              <ActiveSessions
                sessions={sessions}
                locale={LOCALE}
                onRevoke={(id) =>
                  setSessions((all) => all.filter((s) => s.id !== id))
                }
                onRevokeOthers={() =>
                  setSessions((all) => all.filter((s) => s.current))
                }
              />
              <EncryptionKeys
                keys={keys}
                locale={LOCALE}
                atRest={atRest}
                onAtRestChange={setAtRest}
                onUpload={(name) =>
                  setKeys((all) => [
                    ...all,
                    {
                      id: name,
                      type: /\.(asc|gpg|pgp)$/i.test(name)
                        ? "openpgp"
                        : "smime",
                      subject: name,
                      fingerprint: "pending verification",
                      status: "untrusted",
                    },
                  ])
                }
                onRemove={(id) =>
                  setKeys((all) => all.filter((k) => k.id !== id))
                }
              />
            </>
          ) : null}
          {tab === "spam" ? (
            <>
              <div className="flex flex-col gap-2">
                <h3 className="font-medium">Example: a message in Spam</h3>
                <MailSpamReport
                  verdict={gwSpamVerdict}
                  defaultOpen
                  onTrain={() => {}}
                />
              </div>
              <SpamLists
                allow={lists.allow}
                block={lists.block}
                onChange={setLists}
              />
            </>
          ) : null}
          {tab === "sharing" ? (
            <MailboxSharing
              resources={resources}
              onChange={setResources}
              sharedWithMe={gwSharedWithMe}
              onSearchPrincipals={(q) =>
                [
                  "grace@opngw.com",
                  "linus@opngw.com",
                  "team@opngw.com",
                  "support@opngw.com",
                ].filter((p) => p.includes(q.toLowerCase()))
              }
            />
          ) : null}
          {tab === "storage" ? (
            <MailQuota
              used={3.4e9}
              limit={10e9}
              parts={{ mail: 2.6e9, files: 0.7e9, calendars: 0.1e9 }}
              locale={LOCALE}
            />
          ) : null}
          {tab === "apps" ? (
            <MailClientSetup
              username="ada@opngw.com"
              endpoints={gwEndpoints}
              profileHref="/examples/quarterly-report.pdf"
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Admin
 * ---------------------------------------------------------------------------------------- */

const ADMIN_TABS = [
  ["domains", "Domains and DNS"],
  ["accounts", "Accounts"],
  ["queue", "Queue"],
  ["reports", "DMARC and TLS reports"],
  ["logs", "Delivery log"],
  ["spam", "Spam filter"],
] as const

export function AdminSection({ className }: { className?: string }) {
  const [tab, setTab] =
    React.useState<(typeof ADMIN_TABS)[number][0]>("domains")
  const [domains, setDomains] = React.useState(gwDomains)
  const [principals, setPrincipals] = React.useState(gwPrincipals)
  const [queue, setQueue] = React.useState(gwQueue)
  const [spam, setSpam] = React.useState(gwSpamFilter)
  const [status, setStatus] = React.useState("")
  return (
    <div className={cn("flex min-h-0 flex-col md:flex-row", className)}>
      <nav
        aria-label="Administration"
        className="shrink-0 overflow-x-auto border-b md:w-56 md:border-r md:border-b-0 md:p-3"
      >
        <ul className="flex gap-1 p-2 md:flex-col md:p-0">
          {ADMIN_TABS.map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-left text-sm whitespace-nowrap md:w-full",
                  tab === id ? "bg-accent font-medium" : "hover:bg-muted"
                )}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <h1 className="text-xl font-semibold">
            {ADMIN_TABS.find(([id]) => id === tab)?.[1]}
          </h1>
          {tab === "domains" ? (
            <MailDomains
              domains={domains}
              locale={LOCALE}
              onCheck={(id) => {
                setDomains((all) =>
                  all.map((d) =>
                    d.id === id
                      ? {
                          ...d,
                          records: d.records.map((r) =>
                            r.status === "ok" ? r : { ...r, status: "pending" }
                          ),
                        }
                      : d
                  )
                )
                setTimeout(
                  () =>
                    setDomains((all) =>
                      all.map((d) =>
                        d.id === id
                          ? {
                              ...d,
                              checkedAt: new Date().toISOString(),
                              records: d.records.map((r) =>
                                r.status === "pending"
                                  ? {
                                      ...r,
                                      status:
                                        r.kind === "DKIM" ? "ok" : "missing",
                                    }
                                  : r
                              ),
                            }
                          : d
                      )
                    ),
                  1200
                )
              }}
            />
          ) : null}
          {tab === "accounts" ? (
            <MailPrincipals
              principals={principals}
              onAdd={(kind) => setStatus(`New ${kind}: not in this demo.`)}
              onToggle={(id, disabled) =>
                setPrincipals((all) =>
                  all.map((p) => (p.id === id ? { ...p, disabled } : p))
                )
              }
              onRemove={(id) =>
                setPrincipals((all) => all.filter((p) => p.id !== id))
              }
            />
          ) : null}
          {tab === "queue" ? (
            <MailQueue
              messages={queue}
              locale={LOCALE}
              onRetry={(ids) => {
                setQueue((all) =>
                  all.map((m) =>
                    ids.includes(m.id) && m.status !== "perm-fail"
                      ? { ...m, status: "sending" }
                      : m
                  )
                )
                setTimeout(
                  () =>
                    setQueue((all) =>
                      all.filter(
                        (m) => !(ids.includes(m.id) && m.status === "sending")
                      )
                    ),
                  1500
                )
              }}
              onCancel={(id) =>
                setQueue((all) => all.filter((m) => m.id !== id))
              }
            />
          ) : null}
          {tab === "reports" ? (
            <MailReports dmarc={gwDmarc} tls={gwTls} locale={LOCALE} />
          ) : null}
          {tab === "logs" ? (
            <DeliveryLog events={gwDeliveries} locale={LOCALE} />
          ) : null}
          {tab === "spam" ? (
            <SpamFilterOverview
              value={spam}
              onChange={setSpam}
              locale={LOCALE}
            />
          ) : null}
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  )
}

export { gwContacts, gwEvents }
