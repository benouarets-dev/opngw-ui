"use client"

import { LockIcon, MessageSquareIcon, PaperclipIcon } from "lucide-react"
import * as React from "react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the composer. */
export interface TicketComposerLabels {
  reply: string
  note: string
  replyPlaceholder: string
  notePlaceholder: string
  attach: string
  sendReply: string
  addNote: string
  sent: string
  noted: string
}

export const TICKET_COMPOSER_LABELS: TicketComposerLabels = {
  reply: "Reply",
  note: "Internal note",
  replyPlaceholder: "Write a reply to the requester…",
  notePlaceholder: "Write a note only agents can see…",
  attach: "Attach files",
  sendReply: "Send reply",
  addNote: "Add note",
  sent: "Reply sent",
  noted: "Note added",
}

/**
 * Answers a ticket: "Reply" (the requester sees it) or "Internal note" (agents only), a text
 * field and attachments. Submits `kind` (`message` or `note`), `body` and `files` (zero or more
 * `File`s) to `send`. `canNote: false` hides the note tab (the requester's own view).
 */
export function TicketComposer({
  send,
  canNote = true,
  labels: custom,
  className,
}: {
  send: Action
  canNote?: boolean
  labels?: Partial<TicketComposerLabels>
  className?: string
}) {
  const labels = { ...TICKET_COMPOSER_LABELS, ...custom }
  const [kind, setKind] = React.useState<"message" | "note">("message")
  const [files, setFiles] = React.useState<string[]>([])
  const note = kind === "note"
  return (
    <ActionForm
      action={send}
      submit={note ? labels.addNote : labels.sendReply}
      success={note ? labels.noted : labels.sent}
      onSuccess={() => setFiles([])}
      className={className}
      layout={({ outcome, button }) => (
        <div
          className={cn(
            "flex flex-col overflow-hidden rounded-xl border bg-background focus-within:ring-3 focus-within:ring-ring/30",
            note && "border-warning/40 bg-warning/5 dark:bg-warning/10"
          )}
        >
          <input type="hidden" name="kind" value={kind} />
          {canNote && (
            <div role="tablist" className="flex gap-1 border-b px-2 pt-2">
              {(["message", "note"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={kind === value}
                  onClick={() => setKind(value)}
                  className={cn(
                    "-mb-px inline-flex items-center gap-1.5 border-b-2 border-transparent px-2 pb-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
                    kind === value && "border-foreground text-foreground",
                    kind === value &&
                      value === "note" &&
                      "border-warning text-warning"
                  )}
                >
                  {value === "message" ? (
                    <MessageSquareIcon aria-hidden className="size-3.5" />
                  ) : (
                    <LockIcon aria-hidden className="size-3.5" />
                  )}
                  {value === "message" ? labels.reply : labels.note}
                </button>
              ))}
            </div>
          )}
          <Textarea
            name="body"
            required
            rows={4}
            maxLength={10000}
            aria-label={note ? labels.note : labels.reply}
            placeholder={
              note ? labels.notePlaceholder : labels.replyPlaceholder
            }
            className="min-h-24 resize-y rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-1.5 px-3 pb-2">
              {files.map((name) => (
                <li
                  key={name}
                  className="rounded-md border bg-background px-2 py-0.5 text-xs"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between gap-2 border-t px-2 py-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50">
              <PaperclipIcon aria-hidden className="size-4" />
              {labels.attach}
              <input
                type="file"
                name="files"
                multiple
                className="sr-only"
                onChange={(event) =>
                  setFiles(
                    [...(event.currentTarget.files ?? [])].map((f) => f.name)
                  )
                }
              />
            </label>
            {button}
          </div>
          {outcome && <div className="px-3 pb-3 empty:hidden">{outcome}</div>}
        </div>
      )}
    />
  )
}
