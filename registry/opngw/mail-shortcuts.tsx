"use client"

import * as React from "react"

import { isTyping } from "@/components/opngw/mail-shared"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

/** What a mail shortcut does. */
export type MailShortcutAction =
  | "next"
  | "previous"
  | "open"
  | "back"
  | "select"
  | "archive"
  | "delete"
  | "spam"
  | "star"
  | "markRead"
  | "markUnread"
  | "reply"
  | "replyAll"
  | "forward"
  | "compose"
  | "search"
  | "goInbox"
  | "goStarred"
  | "goSent"
  | "goDrafts"
  | "help"

/** The Gmail key map: keys (a sequence for `g i`) and their group. */
export const MAIL_SHORTCUTS: {
  action: MailShortcutAction
  keys: string[]
  group: "navigate" | "act" | "write" | "go"
}[] = [
  { action: "next", keys: ["j"], group: "navigate" },
  { action: "previous", keys: ["k"], group: "navigate" },
  { action: "open", keys: ["o"], group: "navigate" },
  { action: "back", keys: ["u"], group: "navigate" },
  { action: "search", keys: ["/"], group: "navigate" },
  { action: "help", keys: ["?"], group: "navigate" },
  { action: "select", keys: ["x"], group: "act" },
  { action: "archive", keys: ["e"], group: "act" },
  { action: "delete", keys: ["#"], group: "act" },
  { action: "spam", keys: ["!"], group: "act" },
  { action: "star", keys: ["s"], group: "act" },
  { action: "markRead", keys: ["Shift", "i"], group: "act" },
  { action: "markUnread", keys: ["Shift", "u"], group: "act" },
  { action: "compose", keys: ["c"], group: "write" },
  { action: "reply", keys: ["r"], group: "write" },
  { action: "replyAll", keys: ["a"], group: "write" },
  { action: "forward", keys: ["f"], group: "write" },
  { action: "goInbox", keys: ["g", "i"], group: "go" },
  { action: "goStarred", keys: ["g", "s"], group: "go" },
  { action: "goSent", keys: ["g", "t"], group: "go" },
  { action: "goDrafts", keys: ["g", "d"], group: "go" },
]

const SINGLE: Record<string, MailShortcutAction> = {
  j: "next",
  k: "previous",
  o: "open",
  Enter: "open",
  u: "back",
  "/": "search",
  "?": "help",
  x: "select",
  e: "archive",
  "#": "delete",
  "!": "spam",
  s: "star",
  I: "markRead",
  U: "markUnread",
  c: "compose",
  r: "reply",
  a: "replyAll",
  f: "forward",
}
const AFTER_G: Record<string, MailShortcutAction> = {
  i: "goInbox",
  s: "goStarred",
  t: "goSent",
  d: "goDrafts",
}

/**
 * Gmail's keyboard shortcuts (`j`/`k`, `o`, `u`, `e`, `#`, `r`, `a`, `f`, `c`, `/`, `x`, `s`,
 * `g i` …) for the handlers given. Returns a ref callback: put it on any element that lives as
 * long as the shortcuts should (it listens on the document). Keys typed into fields, editors
 * and dialogs are ignored, as are presses with ⌘, Ctrl or Alt.
 */
export function useMailShortcuts(
  handlers: Partial<Record<MailShortcutAction, () => void>>,
  { enabled = true }: { enabled?: boolean } = {}
) {
  const pendingG = React.useRef(0)
  return (node: HTMLElement | null) => {
    if (!node || !enabled) return
    const onKey = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        isTyping(event.target) ||
        (event.target instanceof Element &&
          event.target.closest("[role=dialog],[role=menu],[role=listbox]"))
      )
        return
      let action: MailShortcutAction | undefined
      if (pendingG.current && event.timeStamp - pendingG.current < 1500) {
        pendingG.current = 0
        action = AFTER_G[event.key]
      } else if (event.key === "g") {
        pendingG.current = event.timeStamp
        return
      } else {
        // Enter only opens from the page itself; on buttons and links it clicks them.
        if (
          event.key === "Enter" &&
          event.target instanceof Element &&
          event.target.closest("button,a,[role=grid]")
        )
          return
        action = SINGLE[event.key]
      }
      const handler = action && handlers[action]
      if (handler) {
        event.preventDefault()
        handler()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }
}

export interface MailShortcutsDialogLabels {
  title: string
  description: string
  then: string
  groups: Record<"navigate" | "act" | "write" | "go", string>
  actions: Record<MailShortcutAction, string>
}

export const MAIL_SHORTCUTS_DIALOG_LABELS: MailShortcutsDialogLabels = {
  title: "Keyboard shortcuts",
  description: "Single keys work whenever you are not typing.",
  then: "then",
  groups: {
    navigate: "Navigate",
    act: "Act on conversations",
    write: "Write",
    go: "Go to",
  },
  actions: {
    next: "Next (older) conversation",
    previous: "Previous (newer) conversation",
    open: "Open conversation",
    back: "Back to the list",
    select: "Select conversation",
    archive: "Archive",
    delete: "Delete",
    spam: "Report spam",
    star: "Star or unstar",
    markRead: "Mark as read",
    markUnread: "Mark as unread",
    reply: "Reply",
    replyAll: "Reply all",
    forward: "Forward",
    compose: "Compose",
    search: "Search mail",
    goInbox: "Inbox",
    goStarred: "Starred",
    goSent: "Sent",
    goDrafts: "Drafts",
    help: "Show keyboard shortcuts",
  },
}

/** The list of mail shortcuts in a dialog, grouped. Open it from the `help` handler. */
export function MailShortcutsDialog({
  open,
  onOpenChange,
  shortcuts = MAIL_SHORTCUTS,
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  shortcuts?: typeof MAIL_SHORTCUTS
  labels?: Partial<MailShortcutsDialogLabels>
}) {
  const labels = {
    ...MAIL_SHORTCUTS_DIALOG_LABELS,
    ...custom,
    groups: { ...MAIL_SHORTCUTS_DIALOG_LABELS.groups, ...custom?.groups },
    actions: { ...MAIL_SHORTCUTS_DIALOG_LABELS.actions, ...custom?.actions },
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {(Object.keys(labels.groups) as (keyof typeof labels.groups)[]).map(
            (group) => (
              <section key={group} className="flex flex-col gap-1">
                <h3 className="text-xs font-medium text-muted-foreground">
                  {labels.groups[group]}
                </h3>
                <ul className="flex flex-col divide-y">
                  {shortcuts
                    .filter((s) => s.group === group)
                    .map((s) => (
                      <li
                        key={s.action}
                        className="flex items-center justify-between gap-4 py-1.5 text-sm"
                      >
                        <span>{labels.actions[s.action]}</span>
                        <KbdGroup>
                          {s.keys.map((k, i) => (
                            <React.Fragment key={k}>
                              {group === "go" && i > 0 ? (
                                <span className="text-xs text-muted-foreground">
                                  {labels.then}
                                </span>
                              ) : null}
                              <Kbd>{k}</Kbd>
                            </React.Fragment>
                          ))}
                        </KbdGroup>
                      </li>
                    ))}
                </ul>
              </section>
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
