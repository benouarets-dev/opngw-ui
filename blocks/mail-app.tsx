"use client"

import {
  ArchiveIcon,
  ArrowLeftIcon,
  FolderInputIcon,
  KeyboardIcon,
  MailIcon,
  MailOpenIcon,
  MenuIcon,
  OctagonAlertIcon,
  Rows3Icon,
  Rows4Icon,
  TagIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  createMailDraft,
  type MailDraft,
  MailComposerDock,
  mailDraftHtml,
} from "@/components/opngw/mail-composer"
import {
  MailList,
  type MailListAction,
  type MailListDensity,
  MailSnoozeMenu,
} from "@/components/opngw/mail-list"
import {
  matchesMailQuery,
  type MailQuery,
  MailSearch,
} from "@/components/opngw/mail-search"
import {
  addressName,
  type MailAddress,
  type MailInviteResponse,
  type MailMessage,
} from "@/components/opngw/mail-shared"
import {
  MailShortcutsDialog,
  useMailShortcuts,
} from "@/components/opngw/mail-shortcuts"
import { MailThread } from "@/components/opngw/mail-thread"
import {
  MAILBOX_NAV_LABELS,
  type MailDropTarget,
  MailboxNav,
  type MailFolder,
  type MailSystemFolder,
} from "@/components/opngw/mailbox-nav"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  MAIL_NOW,
  mailAccounts,
  mailFolders,
  mailIdentities,
  mailLabels,
  mailMe,
  mailSignatures,
  mailThreads,
  type MockMailThread,
  searchMailContacts,
  summarizeThread,
} from "@/examples/mail"
import { cn } from "@/lib/utils"

const LOCALE = "en-GB"

const EMPTY: Record<string, { title: string; description: string }> = {
  inbox: { title: "Inbox zero", description: "Nothing left to triage. Nice." },
  starred: {
    title: "No starred mail",
    description: "Star conversations (s) to find them here.",
  },
  snoozed: {
    title: "Nothing snoozed",
    description: "Snoozed mail comes back to the inbox when it's time.",
  },
  sent: {
    title: "Nothing sent",
    description: "Messages you send show up here.",
  },
  drafts: {
    title: "No drafts",
    description: "Unsent messages are saved here.",
  },
  scheduled: {
    title: "Nothing scheduled",
    description: "Use the arrow next to Send to send later.",
  },
  spam: { title: "No spam", description: "Hooray, no spam here!" },
  trash: {
    title: "Trash is empty",
    description: "Deleted mail stays here for 30 days.",
  },
  archive: {
    title: "Archive is empty",
    description: "Archived mail lands here (e).",
  },
  search: {
    title: "No results",
    description: "Try fewer words or other operators.",
  },
  other: { title: "Empty", description: "No conversations here yet." },
}

function flatFolders(
  list: MailFolder[],
  depth = 0
): (MailFolder & { depth: number })[] {
  return list.flatMap((f) => [
    { ...f, depth },
    ...flatFolders(f.children ?? [], depth + 1),
  ])
}
const FOLDERS = flatFolders(mailFolders)

function stripHtml(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** A drag handle between two panes: pointer drag, or arrow keys when focused. */
function Splitter({
  value,
  onChange,
  min,
  max,
  label,
  className = "md:block",
}: {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  label: string
  /** The breakpoint at which the handle shows. */
  className?: string
}) {
  const start = React.useRef<{ x: number; value: number } | null>(null)
  const clamp = (v: number) => Math.max(min, Math.min(max, v))
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = { x: event.clientX, value }
      }}
      onPointerMove={(event) => {
        if (start.current)
          onChange(clamp(start.current.value + event.clientX - start.current.x))
      }}
      onPointerUp={() => (start.current = null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") onChange(clamp(value - 16))
        else if (event.key === "ArrowRight") onChange(clamp(value + 16))
        else return
        event.preventDefault()
      }}
      className={cn(
        "relative hidden w-px shrink-0 cursor-col-resize bg-border outline-none after:absolute after:inset-y-0 after:-left-1.5 after:w-3 hover:bg-primary/50 focus-visible:bg-primary",
        className
      )}
    />
  )
}

/**
 * A full webmail client on a mock mailbox of ~40 conversations: a resizable nav | list | thread
 * layout (stacked on phones), Gmail keyboard shortcuts (? lists them), search with operators,
 * bulk actions, drag and drop onto folders and labels, snooze, a sandboxed HTML newsletter, a
 * calendar invite and a spoofing warning, and a compose dock with schedule and undo send.
 * Sending moves the message into Sent.
 */
export default function MailAppBlock() {
  return <MailApp />
}

/** What another app asks the mail client to do: open a composer for these recipients. */
export interface MailComposeRequest {
  id: string
  to: MailAddress[]
  subject?: string
}

/**
 * The mail client of the block, embeddable: `composeRequest` opens a composer (each new `id`
 * once), `onInvite` reports invitation answers (to update the calendar), `searchContacts`
 * replaces the contact search, `className` replaces the full-viewport height.
 */
export function MailApp({
  composeRequest,
  onInvite,
  searchContacts = searchMailContacts,
  renderMessageExtras,
  className,
}: {
  composeRequest?: MailComposeRequest
  onInvite?: (message: MailMessage, response: MailInviteResponse) => void
  searchContacts?: (query: string) => Promise<MailAddress[]> | MailAddress[]
  renderMessageExtras?: (message: MailMessage) => React.ReactNode
  className?: string
} = {}) {
  const [threads, setThreads] = React.useState<MockMailThread[]>(mailThreads)
  const [account, setAccount] = React.useState("work")
  const [current, setCurrent] = React.useState("inbox")
  const [query, setQuery] = React.useState<{
    text: string
    parsed?: MailQuery
  }>({
    text: "",
  })
  const [selected, setSelected] = React.useState<string[]>([])
  const [activeId, setActiveId] = React.useState<string>()
  const [openId, setOpenId] = React.useState<string>()
  const [density, setDensity] = React.useState<MailListDensity>("comfortable")
  const [drafts, setDrafts] = React.useState<MailDraft[]>([])
  const [help, setHelp] = React.useState(false)
  const [navOpen, setNavOpen] = React.useState(false)
  const [widths, setWidths] = React.useState({ nav: 248, list: 440 })
  const [trusted, setTrusted] = React.useState<string[]>([])
  const [announcement, setAnnouncement] = React.useState("")
  const [handled, setHandled] = React.useState<string>()
  // A new compose request from outside: adjust state while rendering (no effect).
  if (composeRequest && composeRequest.id !== handled) {
    setHandled(composeRequest.id)
    setDrafts((all) => [
      ...all,
      createMailDraft({
        signatureId: "work",
        to: composeRequest.to,
        subject: composeRequest.subject ?? "",
      }),
    ])
  }
  const search = React.useRef<HTMLInputElement>(null)
  const listRegion = React.useRef<HTMLDivElement>(null)

  const inFolder = (t: MockMailThread, id: string) => {
    if (id === "starred")
      return !!t.starred && !["trash", "spam"].includes(t.folder)
    if (id.startsWith("label:"))
      return (
        (t.labels ?? []).includes(id.slice(6)) &&
        !["trash", "spam"].includes(t.folder)
      )
    return t.folder === id
  }
  const visible = threads.filter((t) => {
    if (!query.parsed) return inFolder(t, current)
    const folders = [t.folder.replace(/^folder:/, "")]
    if (!query.parsed.in.length && ["trash", "spam"].includes(t.folder))
      return false
    return matchesMailQuery(query.parsed, {
      from: t.messages
        .map((m) => `${m.from.name ?? ""} ${m.from.email}`)
        .join(" "),
      to: t.messages
        .flatMap((m) => [...m.to, ...(m.cc ?? [])])
        .map((a) => `${a.name ?? ""} ${a.email}`)
        .join(" "),
      subject: t.subject,
      text: t.messages.map((m) => m.text ?? stripHtml(m.html ?? "")).join(" "),
      labels: (t.labels ?? []).flatMap((id) => [
        id,
        mailLabels.find((l) => l.id === id)?.name ?? id,
      ]),
      folders,
      hasAttachment: t.messages.some((m) => m.attachments?.length),
      unread: t.messages.some((m) => m.unread),
      starred: t.starred,
      important: t.important,
      date: t.messages[t.messages.length - 1].date,
    })
  })
  const summaries = visible.map(summarizeThread)
  const open = threads.find((t) => t.id === openId)
  const unread = (pred: (t: MockMailThread) => boolean) =>
    threads.filter((t) => pred(t) && t.messages.some((m) => m.unread)).length
  const counts: Partial<Record<MailSystemFolder, number>> = {
    inbox: unread((t) => t.folder === "inbox"),
    spam: unread((t) => t.folder === "spam"),
    drafts: threads.filter((t) => t.folder === "drafts").length,
    scheduled: threads.filter((t) => t.folder === "scheduled").length,
    snoozed: threads.filter((t) => t.folder === "snoozed").length,
  }
  const navFolders = (function withCounts(list: MailFolder[]): MailFolder[] {
    return list.map((f) => ({
      ...f,
      unread: unread((t) => t.folder === `folder:${f.id}`) || undefined,
      children: f.children ? withCounts(f.children) : undefined,
    }))
  })(mailFolders)
  const navLabels = mailLabels.map((l) => ({
    ...l,
    unread:
      unread((t) => !!t.labels?.includes(l.id) && t.folder === "inbox") ||
      undefined,
  }))
  const folderName = (id: string) =>
    MAILBOX_NAV_LABELS.system[id as MailSystemFolder] ??
    FOLDERS.find((f) => `folder:${f.id}` === id)?.name ??
    mailLabels.find((l) => `label:${l.id}` === id)?.name ??
    id

  const patch = (ids: string[], fn: (t: MockMailThread) => MockMailThread) =>
    setThreads((all) => all.map((t) => (ids.includes(t.id) ? fn(t) : t)))
  const setRead = (t: MockMailThread, read: boolean): MockMailThread => ({
    ...t,
    messages: t.messages.map((m, i) =>
      read
        ? { ...m, unread: false }
        : i === t.messages.length - 1
          ? { ...m, unread: true }
          : m
    ),
  })

  /** Leaves the open thread when it goes away from the list: open the next one, like Gmail. */
  const leave = (ids: string[]) => {
    if (openId && ids.includes(openId)) {
      const index = visible.findIndex((t) => t.id === openId)
      const next = visible.slice(index + 1).find((t) => !ids.includes(t.id))
      setOpenId(next?.id)
      setActiveId(next?.id)
      if (next) patch([next.id], (t) => setRead(t, true))
    } else if (activeId && ids.includes(activeId)) {
      const index = visible.findIndex((t) => t.id === activeId)
      setActiveId(visible.slice(index + 1).find((t) => !ids.includes(t.id))?.id)
    }
    setSelected((s) => s.filter((id) => !ids.includes(id)))
  }

  const act = (action: MailListAction, ids: string[]) => {
    if (!ids.length) return
    switch (action) {
      case "archive":
        patch(ids, (t) => ({ ...t, folder: "archive" }))
        leave(ids)
        break
      case "delete":
        if (current === "trash")
          setThreads((all) => all.filter((t) => !ids.includes(t.id)))
        else patch(ids, (t) => ({ ...t, folder: "trash" }))
        leave(ids)
        break
      case "spam":
        patch(ids, (t) => ({ ...t, folder: "spam" }))
        leave(ids)
        break
      case "read":
      case "unread":
        patch(ids, (t) => setRead(t, action === "read"))
        break
      case "star":
      case "unstar":
        patch(ids, (t) => ({ ...t, starred: action === "star" }))
        break
      case "important":
      case "unimportant":
        patch(ids, (t) => ({ ...t, important: action === "important" }))
        break
    }
  }
  /** Archive, delete, … from the keyboard or the reading pane, with a spoken confirmation. */
  const actAnnounced = (action: MailListAction, ids: string[]) => {
    act(action, ids)
    const what =
      ids.length === 1 ? "Conversation" : `${ids.length} conversations`
    const done: Partial<Record<MailListAction, string>> = {
      archive: "archived",
      delete: "moved to Trash",
      spam: "reported as spam",
      read: "marked as read",
      unread: "marked as unread",
      star: "starred",
      unstar: "unstarred",
    }
    if (done[action]) setAnnouncement(`${what} ${done[action]}.`)
  }
  const snooze = (ids: string[], until: string) => {
    patch(ids, (t) => ({ ...t, folder: "snoozed", snoozedUntil: until }))
    leave(ids)
  }
  const moveTo = (target: MailDropTarget, ids: string[]) => {
    if (target.kind === "label") {
      patch(ids, (t) => ({
        ...t,
        labels: [...new Set([...(t.labels ?? []), target.id])],
      }))
    } else if (target.kind === "system" && target.id === "starred") {
      patch(ids, (t) => ({ ...t, starred: true }))
    } else if (
      target.kind === "system" &&
      ["drafts", "scheduled", "sent", "snoozed"].includes(target.id)
    ) {
      return
    } else {
      const folder =
        target.kind === "folder" ? `folder:${target.id}` : target.id
      patch(ids, (t) => ({ ...t, folder }))
      if (folder !== current) leave(ids)
    }
    const what =
      ids.length === 1 ? "Conversation" : `${ids.length} conversations`
    setAnnouncement(
      target.kind === "label"
        ? `${what} labelled ${folderName(`label:${target.id}`)}.`
        : `${what} moved to ${folderName(target.kind === "folder" ? `folder:${target.id}` : target.id)}.`
    )
  }

  const navigate = (id: string) => {
    setCurrent(id)
    setQuery({ text: "" })
    setSelected([])
    setOpenId(undefined)
    setActiveId(undefined)
    setNavOpen(false)
  }
  const openThread = (id: string) => {
    setOpenId(id)
    setActiveId(id)
    const thread = threads.find((t) => t.id === id)
    if (thread?.folder === "drafts") {
      // Drafts open in the composer.
      const m = thread.messages[thread.messages.length - 1]
      compose({
        id: id.replace(/^t-/, ""),
        to: m.to,
        cc: m.cc,
        subject: thread.subject,
        html: m.html ?? `<p>${(m.text ?? "").replace(/\n/g, "<br>")}</p>`,
      })
      setOpenId(undefined)
      return
    }
    patch([id], (t) => setRead(t, true))
  }
  const step = (delta: number) => {
    const ref = openId ?? activeId
    const index = visible.findIndex((t) => t.id === ref)
    const next =
      visible[Math.max(0, Math.min(visible.length - 1, index + delta))]
    if (!next) return
    if (openId) openThread(next.id)
    else setActiveId(next.id)
  }

  const compose = (draft: Partial<MailDraft> = {}) => {
    const next = createMailDraft({ signatureId: "work", ...draft })
    setDrafts((all) => [...all.filter((d) => d.id !== next.id), next])
  }
  const quoteOf = (m: MailMessage) =>
    `<p></p><p>On ${new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(new Date(m.date))}, ${addressName(m.from)} wrote:</p><blockquote>${
      m.html
        ? stripHtml(m.html).slice(0, 600)
        : (m.text ?? "").replace(/\n/g, "<br>")
    }</blockquote>`
  const reply = (m: MailMessage, all: boolean) => {
    if (!open) return
    const others = all
      ? [...m.to, ...(m.cc ?? [])].filter(
          (a) => a.email !== mailMe.email && a.email !== m.from.email
        )
      : []
    const from = m.from.email === mailMe.email ? m.to : (m.replyTo ?? [m.from])
    compose({
      to: from,
      cc: others.length ? others : undefined,
      subject: /^re:/i.test(open.subject)
        ? open.subject
        : `Re: ${open.subject}`,
      html: quoteOf(m),
      inReplyTo: open.id,
      signatureId: "short",
    })
  }
  const forward = (m: MailMessage) => {
    if (!open) return
    compose({
      subject: `Fwd: ${open.subject}`,
      html: `<p></p><p>---------- Forwarded message ----------<br>From: ${addressName(m.from)} &lt;${m.from.email}&gt;</p>${quoteOf(m)}`,
      attachments: m.attachments?.map((a) => ({ ...a })),
      inReplyTo: undefined,
    })
  }

  const toMessage = (draft: MailDraft): MailMessage => {
    const identity = mailIdentities.find((i) => i.email === draft.from)
    return {
      id: `m-${draft.id}-${Date.now()}`,
      from: identity ? { name: identity.name, email: identity.email } : mailMe,
      to: draft.to,
      cc: draft.cc,
      bcc: draft.bcc,
      date: new Date().toISOString(),
      html: mailDraftHtml(draft, mailSignatures) || "<p></p>",
      snippet: stripHtml(draft.html).slice(0, 140),
      auth: { spf: "pass", dkim: "pass", dmarc: "pass", signedBy: "opngw.com" },
      attachments: draft.attachments?.map((a) => ({
        id: a.id,
        name: a.name,
        size: a.size,
        type: a.type,
        url: a.url ?? (a.file ? URL.createObjectURL(a.file) : undefined),
      })),
    }
  }
  const deliver = (draft: MailDraft, scheduledFor?: string) => {
    const message = toMessage(draft)
    setThreads((all) => {
      const rest = all.filter((t) => t.id !== `t-${draft.id}`)
      const parent =
        draft.inReplyTo && rest.find((t) => t.id === draft.inReplyTo)
      if (parent && !scheduledFor) {
        return rest.map((t) =>
          t.id === parent.id ? { ...t, messages: [...t.messages, message] } : t
        )
      }
      return [
        {
          id: `t-sent-${draft.id}`,
          folder: scheduledFor ? "scheduled" : "sent",
          subject: draft.subject || "(no subject)",
          scheduledFor,
          messages: [message],
        },
        ...rest,
      ]
    })
  }
  const saveDraft = (draft: MailDraft) => {
    const empty = !draft.to.length && !draft.subject && !stripHtml(draft.html)
    setThreads((all) => {
      const rest = all.filter((t) => t.id !== `t-${draft.id}`)
      if (empty) return rest
      return [
        {
          id: `t-${draft.id}`,
          folder: "drafts",
          subject: draft.subject || "(no subject)",
          messages: [
            {
              id: `m-${draft.id}`,
              from: mailMe,
              to: draft.to,
              cc: draft.cc,
              date: new Date().toISOString(),
              draft: true,
              html: draft.html,
              snippet: stripHtml(draft.html).slice(0, 140),
            },
          ],
        },
        ...rest,
      ]
    })
  }

  const targets = () =>
    selected.length ? selected : openId ? [openId] : activeId ? [activeId] : []
  const shortcuts = useMailShortcuts({
    next: () => step(1),
    previous: () => step(-1),
    open: () => activeId && openThread(activeId),
    back: () => {
      setOpenId(undefined)
      listRegion.current?.querySelector<HTMLElement>("[role=grid]")?.focus()
    },
    select: () =>
      activeId &&
      setSelected((s) =>
        s.includes(activeId)
          ? s.filter((x) => x !== activeId)
          : [...s, activeId]
      ),
    archive: () => actAnnounced("archive", targets()),
    delete: () => actAnnounced("delete", targets()),
    spam: () => actAnnounced("spam", targets()),
    star: () => {
      const ids = targets()
      const t = threads.find((x) => x.id === ids[0])
      if (t) actAnnounced(t.starred ? "unstar" : "star", ids)
    },
    markRead: () => actAnnounced("read", targets()),
    markUnread: () => {
      actAnnounced("unread", targets())
      setOpenId(undefined)
    },
    reply: () => open && reply(open.messages[open.messages.length - 1], false),
    replyAll: () =>
      open && reply(open.messages[open.messages.length - 1], true),
    forward: () => open && forward(open.messages[open.messages.length - 1]),
    compose: () => compose(),
    search: () => search.current?.focus(),
    goInbox: () => navigate("inbox"),
    goStarred: () => navigate("starred"),
    goSent: () => navigate("sent"),
    goDrafts: () => navigate("drafts"),
    help: () => setHelp((h) => !h),
  })

  const moveMenu = (ids: string[], trigger: React.ReactElement) => (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Move to</DropdownMenuLabel>
          {(["inbox", "archive", "spam", "trash"] as const).map((id) => (
            <DropdownMenuItem
              key={id}
              onClick={() => moveTo({ kind: "system", id }, ids)}
            >
              {MAILBOX_NAV_LABELS.system[id]}
            </DropdownMenuItem>
          ))}
          {FOLDERS.map((f) => (
            <DropdownMenuItem
              key={f.id}
              onClick={() => moveTo({ kind: "folder", id: f.id }, ids)}
              style={{ paddingLeft: 8 + f.depth * 12 }}
            >
              {f.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const labelMenu = (ids: string[], trigger: React.ReactElement) => {
    const on = (labelId: string) =>
      ids.every((id) =>
        threads.find((t) => t.id === id)?.labels?.includes(labelId)
      )
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={trigger} />
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Label as</DropdownMenuLabel>
            {mailLabels.map((l) => (
              <DropdownMenuCheckboxItem
                key={l.id}
                checked={on(l.id)}
                onCheckedChange={(checked) =>
                  patch(ids, (t) => ({
                    ...t,
                    labels: checked
                      ? [...new Set([...(t.labels ?? []), l.id])]
                      : (t.labels ?? []).filter((x) => x !== l.id),
                  }))
                }
              >
                {l.name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  const empty = EMPTY[query.parsed ? "search" : current] ?? EMPTY.other
  const nav = (
    <MailboxNav
      accounts={mailAccounts}
      accountId={account}
      onAccountChange={setAccount}
      onCompose={() => {
        setNavOpen(false)
        compose()
      }}
      current={query.parsed ? undefined : current}
      onSelect={(id) => navigate(id)}
      counts={counts}
      folders={navFolders}
      mailLabels={navLabels}
      onNewFolder={() => setAnnouncement("New folder: not in this demo.")}
      onNewLabel={() => setAnnouncement("New label: not in this demo.")}
      onDropThreads={moveTo}
      className="h-full"
    />
  )
  const iconButton = (
    label: string,
    icon: React.ReactNode,
    onClick?: () => void
  ) => (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {icon}
    </Button>
  )

  return (
    <div
      ref={shortcuts}
      className={cn(
        "flex flex-col bg-background text-foreground",
        className ?? "h-svh"
      )}
    >
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 md:gap-4 md:px-4">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          aria-label="Open mailboxes"
          onClick={() => setNavOpen(true)}
        >
          <MenuIcon />
        </Button>
        <span
          className="hidden items-center gap-2 font-semibold lg:flex"
          style={{ width: widths.nav - 16 }}
        >
          <MailIcon className="size-5" /> Mail
        </span>
        <MailSearch
          key={query.text === "" ? "empty" : "query"}
          ref={search}
          defaultValue={query.text}
          mailLabels={mailLabels}
          onSearch={(text, parsed) => {
            setQuery(text ? { text, parsed } : { text: "" })
            setSelected([])
            setOpenId(undefined)
            setActiveId(undefined)
          }}
          className="max-w-2xl flex-1"
        />
        <div className="ml-auto flex items-center gap-1">
          {iconButton(
            density === "compact" ? "Comfortable rows" : "Compact rows",
            density === "compact" ? <Rows3Icon /> : <Rows4Icon />,
            () =>
              setDensity((d) => (d === "compact" ? "comfortable" : "compact"))
          )}
          {iconButton("Keyboard shortcuts (?)", <KeyboardIcon />, () =>
            setHelp(true)
          )}
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside
          className="hidden shrink-0 flex-col p-3 lg:flex"
          style={{ width: widths.nav }}
        >
          {nav}
        </aside>
        <Splitter
          label="Resize mailboxes"
          className="lg:block"
          value={widths.nav}
          min={200}
          max={360}
          onChange={(nav) => setWidths((w) => ({ ...w, nav }))}
        />
        <section
          ref={listRegion}
          aria-label="Message list"
          className={cn(
            "min-w-0 flex-1 flex-col md:flex md:flex-none",
            open ? "hidden" : "flex"
          )}
          style={{ ["--list-w" as string]: `${widths.list}px` }}
        >
          {/* Tablets: the mailboxes move into the sheet and the list gives way to the reading pane. */}
          <div className="flex min-h-0 flex-1 flex-col md:w-[min(var(--list-w),42vw)] lg:w-[min(var(--list-w),34vw)] xl:w-[var(--list-w)]">
            {query.parsed ? (
              <p className="border-b bg-muted/40 px-4 py-1.5 text-xs text-muted-foreground">
                {visible.length} results for{" "}
                <span className="font-mono">{query.text}</span>
              </p>
            ) : (
              <h1 className="sr-only">{folderName(current)}</h1>
            )}
            <MailList
              threads={summaries}
              mailLabels={mailLabels}
              activeId={activeId}
              onActiveChange={setActiveId}
              openId={openId}
              onOpen={openThread}
              selected={selected}
              onSelectedChange={setSelected}
              onAction={act}
              onSnooze={snooze}
              density={density}
              locale={LOCALE}
              now={MAIL_NOW}
              me={mailMe.email}
              bulkActions={(ids) => (
                <>
                  {moveMenu(
                    ids,
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Move to"
                      title="Move to"
                    >
                      <FolderInputIcon />
                    </Button>
                  )}
                  {labelMenu(
                    ids,
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Label as"
                      title="Label as"
                    >
                      <TagIcon />
                    </Button>
                  )}
                  {iconButton("Report spam", <OctagonAlertIcon />, () =>
                    actAnnounced("spam", ids)
                  )}
                </>
              )}
              toolbar={
                <span className="text-xs text-muted-foreground tabular-nums">
                  {summaries.length
                    ? `1–${summaries.length} of ${summaries.length}`
                    : null}
                </span>
              }
              empty={
                <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                  <MailOpenIcon className="size-10 text-muted-foreground/60" />
                  <p className="font-medium">{empty.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {empty.description}
                  </p>
                </div>
              }
              className="min-h-0 flex-1"
            />
          </div>
        </section>
        <Splitter
          label="Resize message list"
          value={widths.list}
          min={320}
          max={720}
          onChange={(list) => setWidths((w) => ({ ...w, list }))}
        />
        <section
          aria-label="Reading pane"
          className={cn(
            "min-w-0 flex-1 flex-col overflow-y-auto md:flex",
            open ? "flex" : "hidden"
          )}
        >
          {open ? (
            <MailThread
              key={open.id}
              subject={open.subject}
              messages={open.messages}
              mailLabels={mailLabels}
              threadLabels={open.labels}
              onRemoveLabel={(id) =>
                patch([open.id], (t) => ({
                  ...t,
                  labels: (t.labels ?? []).filter((l) => l !== id),
                }))
              }
              onReply={(m) => reply(m, false)}
              onReplyAll={(m) => reply(m, true)}
              onForward={forward}
              onUnsubscribe={(m) =>
                setAnnouncement(
                  `Unsubscribe request sent to ${new URL(m.unsubscribe!).host}.`
                )
              }
              renderMessageExtras={renderMessageExtras}
              onInviteResponse={(m, response) => {
                onInvite?.(m, response)
                patch([open.id], (t) => ({
                  ...t,
                  messages: t.messages.map((x) =>
                    x.id === m.id && x.invite
                      ? { ...x, invite: { ...x.invite, response } }
                      : x
                  ),
                }))
              }}
              trustedSenders={trusted}
              onTrustSender={(email) => setTrusted((t) => [...t, email])}
              me={mailMe.email}
              locale={LOCALE}
              now={MAIL_NOW}
              headerActions={
                <>
                  {iconButton("Back to list (u)", <ArrowLeftIcon />, () =>
                    setOpenId(undefined)
                  )}
                  {iconButton("Archive (e)", <ArchiveIcon />, () =>
                    actAnnounced("archive", [open.id])
                  )}
                  {iconButton("Report spam (!)", <OctagonAlertIcon />, () =>
                    actAnnounced("spam", [open.id])
                  )}
                  {iconButton("Delete (#)", <Trash2Icon />, () =>
                    actAnnounced("delete", [open.id])
                  )}
                  {iconButton("Mark as unread", <MailIcon />, () => {
                    actAnnounced("unread", [open.id])
                    setOpenId(undefined)
                  })}
                  <MailSnoozeMenu
                    title="Snooze until…"
                    locale={LOCALE}
                    onSnooze={(iso) => snooze([open.id], iso)}
                    trigger={
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground"
                      >
                        Snooze
                      </Button>
                    }
                  />
                  {moveMenu(
                    [open.id],
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Move to"
                      title="Move to"
                    >
                      <FolderInputIcon />
                    </Button>
                  )}
                  {labelMenu(
                    [open.id],
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Label as"
                      title="Label as"
                    >
                      <TagIcon />
                    </Button>
                  )}
                </>
              }
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-sm text-muted-foreground">
              <MailIcon className="size-10 opacity-50" />
              <p>No conversation selected.</p>
              <p>
                Press <kbd className="rounded bg-muted px-1">j</kbd>/
                <kbd className="rounded bg-muted px-1">k</kbd> to move,{" "}
                <kbd className="rounded bg-muted px-1">o</kbd> to open,{" "}
                <kbd className="rounded bg-muted px-1">?</kbd> for all
                shortcuts.
              </p>
            </div>
          )}
        </section>
      </div>
      <div aria-live="polite" role="status" className="sr-only">
        {announcement}
      </div>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-72 p-3">
          <SheetHeader className="p-0">
            <SheetTitle>Mailboxes</SheetTitle>
          </SheetHeader>
          {nav}
        </SheetContent>
      </Sheet>
      <MailComposerDock
        drafts={drafts}
        onDraftsChange={setDrafts}
        onSend={(draft) => deliver(draft)}
        onSchedule={(draft, at) => deliver(draft, at)}
        onSaveDraft={saveDraft}
        onDiscard={(draft) =>
          setThreads((all) => all.filter((t) => t.id !== `t-${draft.id}`))
        }
        locale={LOCALE}
        composer={{
          onSearchContacts: searchContacts,
          signatures: mailSignatures,
          identities: mailIdentities.map((i) => ({
            name: i.name,
            email: i.email,
          })),
          maxAttachmentSize: 10_000_000,
        }}
      />
      <MailShortcutsDialog open={help} onOpenChange={setHelp} />
    </div>
  )
}
