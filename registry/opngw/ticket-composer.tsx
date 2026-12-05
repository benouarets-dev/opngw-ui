"use client"

import { LockIcon, MessageSquareIcon, PaperclipIcon } from "lucide-react"
import * as React from "react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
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
 * `File`s) to `send`. `canNote: false` hides the note tab (the requester's own view). `body` and
 * `onBodyChange` make the text controlled (e.g. to insert a macro); `toolbar` adds controls next
 * to "Attach files", such as the `MacroPicker`.
 */
export function TicketComposer({
  send,
  canNote = true,
  body,
  onBodyChange,
  toolbar,
  labels: custom,
  className,
}: {
  send: Action
  canNote?: boolean
  /** The text (controlled); leave undefined for an uncontrolled field. */
  body?: string
  onBodyChange?: (body: string) => void
  /** Extra controls in the footer, e.g. a macro picker. */
  toolbar?: React.ReactNode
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
      onSuccess={() => {
        setFiles([])
        if (body !== undefined) onBodyChange?.("")
      }}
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
            <UnderlineTabs value={kind} onValueChange={setKind}>
              <UnderlineTabsList className="px-2 pt-1">
                {(["message", "note"] as const).map((value) => (
                  <UnderlineTabsTrigger
                    key={value}
                    value={value}
                    className={cn(
                      // An internal note is marked in the warning colour.
                      value === "note" &&
                        "data-active:border-warning data-active:text-warning focus-visible:data-active:border-warning dark:data-active:border-warning"
                    )}
                  >
                    {value === "message" ? (
                      <MessageSquareIcon aria-hidden className="size-3.5" />
                    ) : (
                      <LockIcon aria-hidden className="size-3.5" />
                    )}
                    {value === "message" ? labels.reply : labels.note}
                  </UnderlineTabsTrigger>
                ))}
              </UnderlineTabsList>
            </UnderlineTabs>
          )}
          <Textarea
            name="body"
            required
            rows={4}
            maxLength={10000}
            {...(body !== undefined
              ? {
                  value: body,
                  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) =>
                    onBodyChange?.(event.target.value),
                }
              : {})}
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
                  title={name}
                  className="max-w-56 truncate rounded-md border bg-background px-2 py-0.5 text-xs"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center justify-between gap-2 border-t px-2 py-2">
            <div className="flex flex-wrap items-center gap-1">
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
              {toolbar}
            </div>
            {button}
          </div>
          {outcome && <div className="px-3 pb-3 empty:hidden">{outcome}</div>}
        </div>
      )}
    />
  )
}
