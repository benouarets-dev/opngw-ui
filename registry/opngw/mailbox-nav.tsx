"use client"

import {
  ArchiveIcon,
  CalendarClockIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  ClockIcon,
  FileIcon,
  FolderIcon,
  InboxIcon,
  OctagonAlertIcon,
  PencilIcon,
  PlusIcon,
  SendIcon,
  StarIcon,
  TagIcon,
  Trash2Icon,
  CheckIcon,
  type LucideIcon,
} from "lucide-react"
import * as React from "react"

import {
  addressName,
  fill,
  isMailDrag,
  labelColor,
  type MailLabel,
  readDraggedThreads,
} from "@/components/opngw/mail-shared"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** The folders every mailbox has. */
export type MailSystemFolder =
  | "inbox"
  | "starred"
  | "snoozed"
  | "sent"
  | "drafts"
  | "scheduled"
  | "spam"
  | "trash"
  | "archive"

/** The order and icons of the system folders. */
export const MAIL_SYSTEM_FOLDERS: { id: MailSystemFolder; icon: LucideIcon }[] =
  [
    { id: "inbox", icon: InboxIcon },
    { id: "starred", icon: StarIcon },
    { id: "snoozed", icon: ClockIcon },
    { id: "sent", icon: SendIcon },
    { id: "drafts", icon: FileIcon },
    { id: "scheduled", icon: CalendarClockIcon },
    { id: "archive", icon: ArchiveIcon },
    { id: "spam", icon: OctagonAlertIcon },
    { id: "trash", icon: Trash2Icon },
  ]

/** A mail account the user can switch to. */
export interface MailAccount {
  id: string
  name: string
  email: string
  /** Unread messages in its inbox, shown in the switcher. */
  unread?: number
}

/** A user folder; folders nest. */
export interface MailFolder {
  id: string
  name: string
  unread?: number
  children?: MailFolder[]
}

/** A label with its unread count. */
export interface MailNavLabel extends MailLabel {
  unread?: number
}

/** Where a drop lands: a system folder, a user folder or a label. */
export type MailDropTarget =
  | { kind: "system"; id: MailSystemFolder }
  | { kind: "folder"; id: string }
  | { kind: "label"; id: string }

export interface MailboxNavLabels {
  nav: string
  compose: string
  accounts: string
  switchAccount: string
  addAccount: string
  folders: string
  labels: string
  newFolder: string
  newLabel: string
  expand: string
  collapse: string
  unread: string
  total: string
  dropHere: string
  system: Record<MailSystemFolder, string>
}

export const MAILBOX_NAV_LABELS: MailboxNavLabels = {
  nav: "Mailboxes",
  compose: "Compose",
  accounts: "Accounts",
  switchAccount: "Switch account",
  addAccount: "Add account",
  folders: "Folders",
  labels: "Labels",
  newFolder: "New folder",
  newLabel: "New label",
  expand: "Expand {name}",
  collapse: "Collapse {name}",
  unread: "{count} unread",
  total: "{count} conversations",
  dropHere: "Move to {name}",
  system: {
    inbox: "Inbox",
    starred: "Starred",
    snoozed: "Snoozed",
    sent: "Sent",
    drafts: "Drafts",
    scheduled: "Scheduled",
    spam: "Spam",
    trash: "Trash",
    archive: "Archive",
  },
}

/** The id of a nav entry: system folders as is, user folders as `folder:<id>`, labels as `label:<id>`. */
export function mailNavId(target: MailDropTarget) {
  return target.kind === "system" ? target.id : `${target.kind}:${target.id}`
}

/**
 * The mail sidebar: account switcher, compose button, the system folders with unread counts,
 * user folders as a collapsible tree and coloured labels. Every entry accepts dropped messages
 * (dragged from `MailList`) and reports them through `onDropThreads`.
 */
export function MailboxNav({
  accounts = [],
  accountId,
  onAccountChange,
  onAddAccount,
  onCompose,
  current,
  onSelect,
  counts = {},
  systemFolders = MAIL_SYSTEM_FOLDERS.map((f) => f.id),
  folders = [],
  mailLabels = [],
  onNewFolder,
  onNewLabel,
  onDropThreads,
  defaultCollapsed = [],
  labels: custom,
  className,
}: {
  accounts?: MailAccount[]
  accountId?: string
  onAccountChange?: (id: string) => void
  onAddAccount?: () => void
  onCompose?: () => void
  /** The open entry, as `mailNavId` builds it (`inbox`, `folder:receipts`, `label:work`). */
  current?: string
  onSelect?: (id: string, target: MailDropTarget) => void
  /** Unread (or, for drafts and scheduled, total) counts of the system folders. */
  counts?: Partial<Record<MailSystemFolder, number>>
  /** Which system folders to show, in this order. */
  systemFolders?: MailSystemFolder[]
  folders?: MailFolder[]
  /** User labels with colours. */
  mailLabels?: MailNavLabel[]
  onNewFolder?: () => void
  onNewLabel?: () => void
  /** Messages dropped on an entry. */
  onDropThreads?: (target: MailDropTarget, threadIds: string[]) => void
  /** Sections or folder ids collapsed at first (`"folders"`, `"labels"`, a folder id). */
  defaultCollapsed?: string[]
  labels?: Partial<MailboxNavLabels>
  className?: string
}) {
  const text: MailboxNavLabels = {
    ...MAILBOX_NAV_LABELS,
    ...custom,
    system: { ...MAILBOX_NAV_LABELS.system, ...custom?.system },
  }
  const [collapsed, setCollapsed] = React.useState(
    () => new Set(defaultCollapsed)
  )
  const [dropOver, setDropOver] = React.useState<string>()
  const toggle = (id: string) =>
    setCollapsed((all) => {
      const next = new Set(all)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const account = accounts.find((a) => a.id === accountId) ?? accounts[0]

  const dropProps = (target: MailDropTarget, name: string) => {
    const id = mailNavId(target)
    if (!onDropThreads) return {}
    return {
      onDragOver: (event: React.DragEvent) => {
        if (!isMailDrag(event.dataTransfer)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "move"
        if (dropOver !== id) setDropOver(id)
      },
      onDragLeave: (event: React.DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDropOver(undefined)
      },
      onDrop: (event: React.DragEvent) => {
        event.preventDefault()
        setDropOver(undefined)
        const ids = readDraggedThreads(event.dataTransfer)
        if (ids.length) onDropThreads(target, ids)
      },
      "data-drop-over": dropOver === id || undefined,
      title: dropOver === id ? fill(text.dropHere, { name }) : undefined,
    }
  }

  const entry = (
    target: MailDropTarget,
    name: string,
    icon: React.ReactNode,
    count: number | undefined,
    depth = 0,
    toggleButton?: React.ReactNode
  ) => {
    const id = mailNavId(target)
    const active = current === id
    return (
      <div
        className={cn(
          "group/entry flex items-center rounded-md outline-offset-[-2px] data-drop-over:bg-primary/10 data-drop-over:outline-2 data-drop-over:outline-primary data-drop-over:outline-dashed",
          active
            ? "bg-accent font-medium text-accent-foreground"
            : "hover:bg-muted"
        )}
        style={{ paddingLeft: depth * 12 }}
        {...dropProps(target, name)}
      >
        {toggleButton ?? (depth > 0 ? <span className="w-5 shrink-0" /> : null)}
        <button
          type="button"
          aria-current={active ? "page" : undefined}
          onClick={() => onSelect?.(id, target)}
          className="flex h-8 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {icon}
          <span className="min-w-0 flex-1 truncate">{name}</span>
          {count ? (
            <span
              className={cn(
                "text-xs tabular-nums",
                active ? "text-foreground" : "text-muted-foreground",
                target.kind === "system" &&
                  target.id === "inbox" &&
                  "font-semibold text-foreground"
              )}
            >
              <span aria-hidden>{count}</span>
              <span className="sr-only">
                {fill(
                  target.kind === "system" &&
                    ["drafts", "scheduled", "snoozed"].includes(target.id)
                    ? text.total
                    : text.unread,
                  { count }
                )}
              </span>
            </span>
          ) : null}
        </button>
      </div>
    )
  }

  const folderTree = (list: MailFolder[], depth: number): React.ReactNode =>
    list.map((folder) => {
      const children = folder.children ?? []
      const open = !collapsed.has(folder.id)
      return (
        <li
          key={folder.id}
          role="treeitem"
          aria-expanded={children.length ? open : undefined}
          aria-selected={current === `folder:${folder.id}`}
        >
          {entry(
            { kind: "folder", id: folder.id },
            folder.name,
            <FolderIcon className="size-4 shrink-0 text-muted-foreground" />,
            folder.unread,
            depth,
            children.length ? (
              <button
                type="button"
                onClick={() => toggle(folder.id)}
                aria-label={fill(open ? text.collapse : text.expand, {
                  name: folder.name,
                })}
                className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:text-foreground"
              >
                {open ? (
                  <ChevronDownIcon className="size-3.5" />
                ) : (
                  <ChevronRightIcon className="size-3.5" />
                )}
              </button>
            ) : undefined
          )}
          {children.length && open ? (
            <ul role="group">{folderTree(children, depth + 1)}</ul>
          ) : null}
        </li>
      )
    })

  const section = (
    id: "folders" | "labels",
    title: string,
    add: (() => void) | undefined,
    addLabel: string,
    body: React.ReactNode
  ) => {
    const open = !collapsed.has(id)
    return (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1 pr-1 pl-2">
          <button
            type="button"
            onClick={() => toggle(id)}
            aria-expanded={open}
            className="flex h-7 flex-1 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {open ? (
              <ChevronDownIcon className="size-3.5" />
            ) : (
              <ChevronRightIcon className="size-3.5" />
            )}
            {title}
          </button>
          {add ? (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={add}
              aria-label={addLabel}
              title={addLabel}
            >
              <PlusIcon />
            </Button>
          ) : null}
        </div>
        {open ? body : null}
      </div>
    )
  }

  return (
    <nav
      aria-label={text.nav}
      className={cn("flex min-h-0 flex-col gap-3 text-sm", className)}
    >
      {accounts.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={text.switchAccount}
                className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              />
            }
          >
            {account ? (
              <>
                <UserAvatar name={account.name} email={account.email} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{account.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {account.email}
                  </span>
                </span>
                <ChevronsUpDownIcon className="size-4 shrink-0 text-muted-foreground" />
              </>
            ) : null}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{text.accounts}</DropdownMenuLabel>
              {accounts.map((a) => (
                <DropdownMenuItem
                  key={a.id}
                  onClick={() => onAccountChange?.(a.id)}
                >
                  <UserAvatar
                    name={a.name || addressName(a)}
                    email={a.email}
                    className="size-6"
                  />
                  <span className="min-w-0 flex-1 truncate">{a.email}</span>
                  {a.unread ? (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {a.unread}
                    </span>
                  ) : null}
                  {a.id === account?.id ? <CheckIcon /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            {onAddAccount ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onAddAccount}>
                  <PlusIcon /> {text.addAccount}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {onCompose ? (
        <Button onClick={onCompose} className="h-10 justify-start gap-2.5">
          <PencilIcon /> {text.compose}
        </Button>
      ) : null}
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1">
        <ul className="flex flex-col gap-0.5">
          {systemFolders.map((id) => {
            const Icon =
              MAIL_SYSTEM_FOLDERS.find((f) => f.id === id)?.icon ?? FolderIcon
            return (
              <li key={id}>
                {entry(
                  { kind: "system", id },
                  text.system[id],
                  <Icon className="size-4 shrink-0 text-muted-foreground" />,
                  counts[id]
                )}
              </li>
            )
          })}
        </ul>
        {folders.length || onNewFolder
          ? section(
              "folders",
              text.folders,
              onNewFolder,
              text.newFolder,
              <ul role="tree" aria-label={text.folders}>
                {folderTree(folders, 0)}
              </ul>
            )
          : null}
        {mailLabels.length || onNewLabel
          ? section(
              "labels",
              text.labels,
              onNewLabel,
              text.newLabel,
              <ul className="flex flex-col gap-0.5">
                {mailLabels.map((label, i) => (
                  <li key={label.id}>
                    {entry(
                      { kind: "label", id: label.id },
                      label.name,
                      <TagIcon
                        className="size-4 shrink-0"
                        style={{ color: labelColor(label, i) }}
                        fill="currentColor"
                        fillOpacity={0.25}
                      />,
                      label.unread
                    )}
                  </li>
                ))}
              </ul>
            )
          : null}
      </div>
    </nav>
  )
}
