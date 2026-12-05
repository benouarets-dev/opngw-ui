"use client"

import { Image } from "@tiptap/extension-image"
import { Placeholder } from "@tiptap/extensions"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import {
  BoldIcon,
  CalendarClockIcon,
  ChevronDownIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  Maximize2Icon,
  Minimize2Icon,
  MinusIcon,
  PaperclipIcon,
  QuoteIcon,
  SendIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  addressName,
  fill,
  formatBytes,
  formatMailDate,
  isEmail,
  type MailAddress,
  parseAddresses,
} from "@/components/opngw/mail-shared"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A file attached to a draft. */
export interface MailDraftAttachment {
  id: string
  name: string
  size: number
  type: string
  /** The picked or dropped file; absent for attachments already on the server. */
  file?: File
  url?: string
}

/** A message being written. */
export interface MailDraft {
  id: string
  /** The sending identity's address. */
  from?: string
  to: MailAddress[]
  cc?: MailAddress[]
  bcc?: MailAddress[]
  subject: string
  /** The body as HTML, without the signature. */
  html: string
  attachments?: MailDraftAttachment[]
  /** The chosen signature; `""` for none. */
  signatureId?: string
  /** The message this answers. */
  inReplyTo?: string
}

/** A signature to choose from. */
export interface MailSignature {
  id: string
  name: string
  /** HTML. */
  html: string
}

/** A sending identity (address or alias). */
export interface MailIdentityOption {
  email: string
  name?: string
}

/** The draft's body with its signature appended, as it is sent. */
export function mailDraftHtml(draft: MailDraft, signatures: MailSignature[]) {
  const signature = signatures.find((s) => s.id === draft.signatureId)
  return signature
    ? `${draft.html}<div class="signature"><p>-- </p>${signature.html}</div>`
    : draft.html
}

/** An empty draft with a fresh id. */
export function createMailDraft(draft: Partial<MailDraft> = {}): MailDraft {
  return {
    id: draft.id ?? `draft-${Math.random().toString(36).slice(2, 10)}`,
    to: [],
    subject: "",
    html: "",
    ...draft,
  }
}

export interface MailComposerLabels {
  composer: string
  from: string
  to: string
  cc: string
  bcc: string
  addCc: string
  addBcc: string
  subject: string
  body: string
  placeholder: string
  recipientPlaceholder: string
  removeRecipient: string
  invalidRecipient: string
  suggestions: string
  formatting: string
  bold: string
  italic: string
  link: string
  linkPrompt: string
  bulletList: string
  orderedList: string
  quote: string
  attach: string
  inlineImage: string
  removeAttachment: string
  dropFiles: string
  tooLarge: string
  attachmentLimit: string
  signature: string
  noSignature: string
  send: string
  sendOptions: string
  schedule: string
  scheduleTitle: string
  scheduleAt: string
  scheduleConfirm: string
  presets: {
    tomorrowMorning: string
    tomorrowAfternoon: string
    monday: string
  }
  discard: string
  saving: string
  saved: string
  noRecipients: string
}

export const MAIL_COMPOSER_LABELS: MailComposerLabels = {
  composer: "New message",
  from: "From",
  to: "To",
  cc: "Cc",
  bcc: "Bcc",
  addCc: "Cc",
  addBcc: "Bcc",
  subject: "Subject",
  body: "Message",
  placeholder: "Write your message…",
  recipientPlaceholder: "Name or address",
  removeRecipient: "Remove {email}",
  invalidRecipient: "{email} is not a valid address",
  suggestions: "Contacts",
  formatting: "Formatting",
  bold: "Bold",
  italic: "Italic",
  link: "Link",
  linkPrompt: "Link address",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  quote: "Quote",
  attach: "Attach files",
  inlineImage: "Insert image",
  removeAttachment: "Remove {name}",
  dropFiles: "Drop files to attach",
  tooLarge: "{name} is too large: attachments may add up to {max}.",
  attachmentLimit: "{used} of {max}",
  signature: "Signature",
  noSignature: "No signature",
  send: "Send",
  sendOptions: "More send options",
  schedule: "Schedule send",
  scheduleTitle: "Schedule send",
  scheduleAt: "Pick date and time",
  scheduleConfirm: "Schedule",
  presets: {
    tomorrowMorning: "Tomorrow morning",
    tomorrowAfternoon: "Tomorrow afternoon",
    monday: "Monday morning",
  },
  discard: "Discard draft",
  saving: "Saving…",
  saved: "Draft saved",
  noRecipients: "Add at least one recipient.",
}

/* ------------------------------------------------------------------------------------------
 * Recipients
 * ---------------------------------------------------------------------------------------- */

/**
 * An address field: chips for the addresses, a contact search (`onSearchContacts`) as a
 * combobox, and free typing completed with Enter, Tab, comma or by pasting a list.
 */
export function MailRecipientInput({
  value,
  onChange,
  onSearchContacts,
  label,
  id: idProp,
  autoFocus,
  labels: custom,
  className,
}: {
  value: MailAddress[]
  onChange: (value: MailAddress[]) => void
  onSearchContacts?: (query: string) => Promise<MailAddress[]> | MailAddress[]
  /** The field's visible label ("To"). */
  label: string
  id?: string
  autoFocus?: boolean
  labels?: Partial<MailComposerLabels>
  className?: string
}) {
  const labels = { ...MAIL_COMPOSER_LABELS, ...custom }
  const generated = React.useId()
  const id = idProp ?? generated
  const [text, setText] = React.useState("")
  const [options, setOptions] = React.useState<MailAddress[]>([])
  const [active, setActive] = React.useState(0)
  const search = React.useRef(0)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const listId = `${id}-list`

  const add = (addresses: MailAddress[]) => {
    const known = new Set(value.map((a) => a.email.toLowerCase()))
    const fresh = addresses.filter((a) => !known.has(a.email.toLowerCase()))
    if (fresh.length) onChange([...value, ...fresh])
    setText("")
    setOptions([])
  }
  const commit = () => {
    const raw = text.trim().replace(/[,;]$/, "")
    if (!raw) return false
    const parsed = parseAddresses(raw)
    add(parsed.length ? parsed : [{ email: raw }])
    return true
  }
  const query = (q: string) => {
    clearTimeout(timer.current)
    if (!onSearchContacts || q.trim().length < 1) {
      setOptions([])
      return
    }
    const ticket = ++search.current
    timer.current = setTimeout(async () => {
      const found = await onSearchContacts(q.trim())
      if (ticket !== search.current) return
      const known = new Set(value.map((a) => a.email.toLowerCase()))
      setOptions(found.filter((a) => !known.has(a.email.toLowerCase())))
      setActive(0)
    }, 120)
  }
  const open = options.length > 0

  return (
    <div className={cn("relative flex min-w-0 flex-1", className)}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1">
        {value.map((address) => {
          const valid = isEmail(address.email)
          return (
            <span
              key={address.email}
              title={
                valid
                  ? address.email
                  : fill(labels.invalidRecipient, { email: address.email })
              }
              className={cn(
                "inline-flex h-6 max-w-56 items-center gap-1 rounded-full pr-0.5 pl-2 text-xs",
                valid
                  ? "bg-muted"
                  : "bg-destructive/10 text-destructive ring-1 ring-destructive/40"
              )}
            >
              <span className="truncate">
                {address.name ? addressName(address) : address.email}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange(value.filter((a) => a.email !== address.email))
                }
                aria-label={fill(labels.removeRecipient, {
                  email: address.email,
                })}
                className="grid size-5 place-items-center rounded-full hover:bg-foreground/10"
              >
                <XIcon className="size-3" />
              </button>
            </span>
          )
        })}
        <input
          id={id}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          value={text}
          placeholder={value.length ? undefined : labels.recipientPlaceholder}
          onChange={(event) => {
            const next = event.target.value
            if (/[,;]\s*$/.test(next) && next.trim().length > 1) {
              const parsed = parseAddresses(next)
              if (parsed.length) {
                add(parsed)
                return
              }
            }
            setText(next)
            query(next)
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text")
            const parsed = parseAddresses(pasted)
            if (parsed.length > 1) {
              event.preventDefault()
              add(parsed)
            }
          }}
          onKeyDown={(event) => {
            if (open && event.key === "ArrowDown") {
              event.preventDefault()
              setActive((a) => (a + 1) % options.length)
            } else if (open && event.key === "ArrowUp") {
              event.preventDefault()
              setActive((a) => (a - 1 + options.length) % options.length)
            } else if (event.key === "Enter" || (event.key === "Tab" && text)) {
              if (open) {
                event.preventDefault()
                add([options[active]])
              } else if (commit()) {
                event.preventDefault()
              }
            } else if (event.key === "Escape" && open) {
              event.preventDefault()
              event.stopPropagation()
              setOptions([])
            } else if (event.key === "Backspace" && !text && value.length) {
              onChange(value.slice(0, -1))
            }
          }}
          onBlur={() => {
            // Leave time for a click on an option.
            setTimeout(() => {
              setOptions([])
            }, 150)
            commit()
          }}
          className="h-6 min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.suggestions}
          className="absolute top-full left-0 z-50 mt-1 max-h-64 w-full max-w-sm overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {options.map((option, index) => (
            <li
              key={option.email}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => {
                event.preventDefault()
                add([option])
              }}
              onMouseMove={() => setActive(index)}
              className={cn(
                "flex cursor-pointer flex-col rounded-md px-2 py-1.5 text-sm",
                index === active && "bg-accent text-accent-foreground"
              )}
            >
              <span className="font-medium">{addressName(option)}</span>
              <span className="text-xs text-muted-foreground">
                {option.email}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Schedule
 * ---------------------------------------------------------------------------------------- */

function presetDates(now: Date) {
  const day = (days: number, hour: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return d
  }
  return {
    tomorrowMorning: day(1, 8),
    tomorrowAfternoon: day(1, 13),
    monday: day((8 - now.getDay()) % 7 || 7, 8),
  }
}

/** `YYYY-MM-DDTHH:mm` in local time, for `datetime-local`. */
function localInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function ScheduleMenu({
  onSchedule,
  locale,
  labels,
  disabled,
}: {
  onSchedule: (iso: string) => void
  locale?: string
  labels: MailComposerLabels
  disabled?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [now, setNow] = React.useState<Date>()
  const [custom, setCustom] = React.useState("")
  const presets = now ? presetDates(now) : undefined
  const pick = (date: Date) => {
    setOpen(false)
    onSchedule(date.toISOString())
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          const current = new Date()
          setNow(current)
          setCustom(localInput(presetDates(current).tomorrowMorning))
        }
        setOpen(next)
      }}
    >
      <PopoverTrigger
        render={
          <Button
            size="icon"
            disabled={disabled}
            aria-label={labels.sendOptions}
            title={labels.schedule}
            className="rounded-l-none border-l border-primary-foreground/20"
          />
        }
      >
        <ChevronDownIcon />
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="w-72 gap-1 p-2">
        <p className="px-2 py-1 text-sm font-medium">{labels.scheduleTitle}</p>
        {presets
          ? (Object.keys(presets) as (keyof typeof presets)[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => pick(presets[key])}
                className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
              >
                <span>{labels.presets[key]}</span>
                <span className="text-xs text-muted-foreground">
                  {formatMailDate(presets[key].toISOString(), {
                    locale,
                    style: "long",
                  })}
                </span>
              </button>
            ))
          : null}
        <form
          className="mt-1 flex flex-col gap-2 border-t px-2 pt-2"
          onSubmit={(event) => {
            event.preventDefault()
            const date = new Date(custom)
            if (!Number.isNaN(date.getTime())) pick(date)
          }}
        >
          <label
            className="text-xs text-muted-foreground"
            htmlFor="schedule-at"
          >
            {labels.scheduleAt}
          </label>
          <Input
            id="schedule-at"
            type="datetime-local"
            value={custom}
            min={now ? localInput(now) : undefined}
            onChange={(event) => setCustom(event.target.value)}
          />
          <Button type="submit" size="sm">
            <CalendarClockIcon /> {labels.scheduleConfirm}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

/* ------------------------------------------------------------------------------------------
 * Composer
 * ---------------------------------------------------------------------------------------- */

export interface MailComposerProps {
  /** The draft to start from; the composer keeps its own state afterwards (remount with `key`). */
  defaultValue: MailDraft
  /** Every change, at once. */
  onChange?: (draft: MailDraft) => void
  /** Debounced by `saveDelay`, and flushed when the composer unmounts. */
  onSaveDraft?: (draft: MailDraft) => void
  saveDelay?: number
  onSend?: (draft: MailDraft) => void
  /** Shows "Schedule send"; gets the ISO date. */
  onSchedule?: (draft: MailDraft, at: string) => void
  onDiscard?: (draft: MailDraft) => void
  onSearchContacts?: (query: string) => Promise<MailAddress[]> | MailAddress[]
  signatures?: MailSignature[]
  identities?: MailIdentityOption[]
  /** The total size attachments may add up to (bytes, default 25 MB). */
  maxAttachmentSize?: number
  locale?: string
  autoFocus?: boolean
  labels?: Partial<MailComposerLabels>
  className?: string
}

/**
 * A message composer: From, To/Cc/Bcc with contact search and address chips, subject, a
 * rich-text body on Tiptap (bold, italic, links, lists, quotes, inline images), a signature
 * picker, attachments by button or drag and drop within a size budget, and Send with a
 * schedule menu. ⌘/Ctrl+Enter sends. Every change reaches `onChange`; `onSaveDraft` is
 * debounced and flushed on unmount.
 */
export function MailComposer({
  defaultValue,
  onChange,
  onSaveDraft,
  saveDelay = 1200,
  onSend,
  onSchedule,
  onDiscard,
  onSearchContacts,
  signatures = [],
  identities = [],
  maxAttachmentSize = 25_000_000,
  locale,
  autoFocus,
  labels: custom,
  className,
}: MailComposerProps) {
  const labels: MailComposerLabels = {
    ...MAIL_COMPOSER_LABELS,
    ...custom,
    presets: { ...MAIL_COMPOSER_LABELS.presets, ...custom?.presets },
  }
  const id = React.useId()
  const [draft, setDraft] = React.useState<MailDraft>(() => ({
    ...defaultValue,
    signatureId: defaultValue.signatureId ?? signatures[0]?.id ?? "",
    from: defaultValue.from ?? identities[0]?.email,
  }))
  const [showCc, setShowCc] = React.useState(!!draft.cc?.length)
  const [showBcc, setShowBcc] = React.useState(!!draft.bcc?.length)
  const [status, setStatus] = React.useState("")
  const [error, setError] = React.useState("")
  const [dragging, setDragging] = React.useState(false)
  const latest = React.useRef(draft)
  const saver = React.useRef(onSaveDraft)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const fileInput = React.useRef<HTMLInputElement>(null)
  const imageInput = React.useRef<HTMLInputElement>(null)

  const update = (patch: Partial<MailDraft>) => {
    const next = { ...latest.current, ...patch }
    latest.current = next
    saver.current = onSaveDraft
    setDraft(next)
    onChange?.(next)
    if (onSaveDraft) {
      clearTimeout(timer.current)
      setStatus(labels.saving)
      timer.current = setTimeout(() => {
        timer.current = undefined
        onSaveDraft(latest.current)
        setStatus(labels.saved)
      }, saveDelay)
    }
  }
  const stopSaving = () => {
    clearTimeout(timer.current)
    timer.current = undefined
  }
  // Flush a pending save when the composer goes away (closed or minimised to nothing).
  const root = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    return () => {
      if (timer.current) {
        clearTimeout(timer.current)
        timer.current = undefined
        saver.current?.(latest.current)
      }
    }
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        link: { openOnClick: false, autolink: true },
      }),
      Image.configure({ inline: true, allowBase64: true }),
      Placeholder.configure({ placeholder: labels.placeholder }),
    ],
    content: defaultValue.html,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": labels.body,
        class:
          "min-h-40 px-4 py-3 text-sm leading-relaxed outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_img]:inline [&_img]:max-h-64 [&_img]:rounded [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
    onUpdate: ({ editor: e }) => update({ html: e.isEmpty ? "" : e.getHTML() }),
  })
  const marks = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      link: !!e?.isActive("link"),
      bulletList: !!e?.isActive("bulletList"),
      orderedList: !!e?.isActive("orderedList"),
      blockquote: !!e?.isActive("blockquote"),
    }),
  })

  const attachments = draft.attachments ?? []
  const used = attachments.reduce((sum, a) => sum + a.size, 0)
  const attach = (files: FileList | File[]) => {
    let total = used
    const added: MailDraftAttachment[] = []
    for (const file of Array.from(files)) {
      if (total + file.size > maxAttachmentSize) {
        setError(
          fill(labels.tooLarge, {
            name: file.name,
            max: formatBytes(maxAttachmentSize, locale),
          })
        )
        continue
      }
      total += file.size
      added.push({
        id: `att-${Math.random().toString(36).slice(2, 10)}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        file,
      })
    }
    if (added.length) {
      if (total <= maxAttachmentSize && added.length === files.length)
        setError("")
      update({ attachments: [...attachments, ...added] })
    }
  }
  const insertImages = (files: FileList) => {
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === "string")
          editor
            ?.chain()
            .focus()
            .setImage({ src: reader.result, alt: file.name })
            .run()
      }
      reader.readAsDataURL(file)
    }
  }

  const recipients = [...draft.to, ...(draft.cc ?? []), ...(draft.bcc ?? [])]
  const ready =
    recipients.length > 0 && recipients.every((a) => isEmail(a.email))
  const send = () => {
    if (!ready) {
      setError(labels.noRecipients)
      return
    }
    stopSaving()
    onSend?.(latest.current)
  }

  const row = "flex min-h-10 items-center gap-2 border-b px-4"
  const tool = (
    active: boolean,
    label: string,
    icon: React.ReactNode,
    run: () => void
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(active && "bg-muted text-foreground")}
      onClick={run}
    >
      {icon}
    </Button>
  )

  return (
    <div
      ref={root}
      role="group"
      aria-label={draft.subject || labels.composer}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          send()
        }
      }}
      onDragOver={(event) => {
        if (!Array.from(event.dataTransfer.types).includes("Files")) return
        event.preventDefault()
        if (!dragging) setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDragging(false)
      }}
      onDropCapture={(event) => {
        if (!event.dataTransfer.files.length) return
        event.preventDefault()
        event.stopPropagation()
        setDragging(false)
        attach(event.dataTransfer.files)
      }}
      className={cn("relative flex min-h-0 flex-col bg-background", className)}
    >
      {identities.length > 1 ? (
        <div className={row}>
          <label
            htmlFor={`${id}-from`}
            className="w-12 text-sm text-muted-foreground"
          >
            {labels.from}
          </label>
          <select
            id={`${id}-from`}
            value={draft.from}
            onChange={(event) => update({ from: event.target.value })}
            className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none"
          >
            {identities.map((identity) => (
              <option key={identity.email} value={identity.email}>
                {identity.name
                  ? `${identity.name} <${identity.email}>`
                  : identity.email}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className={row}>
        <label
          htmlFor={`${id}-to`}
          className="w-12 text-sm text-muted-foreground"
        >
          {labels.to}
        </label>
        <MailRecipientInput
          id={`${id}-to`}
          label={labels.to}
          value={draft.to}
          onChange={(to) => update({ to })}
          onSearchContacts={onSearchContacts}
          autoFocus={autoFocus && !draft.to.length}
          labels={labels}
        />
        <div className="flex shrink-0 gap-1 text-sm text-muted-foreground">
          {!showCc ? (
            <button
              type="button"
              className="rounded px-1 hover:text-foreground"
              onClick={() => setShowCc(true)}
            >
              {labels.addCc}
            </button>
          ) : null}
          {!showBcc ? (
            <button
              type="button"
              className="rounded px-1 hover:text-foreground"
              onClick={() => setShowBcc(true)}
            >
              {labels.addBcc}
            </button>
          ) : null}
        </div>
      </div>
      {showCc ? (
        <div className={row}>
          <label
            htmlFor={`${id}-cc`}
            className="w-12 text-sm text-muted-foreground"
          >
            {labels.cc}
          </label>
          <MailRecipientInput
            id={`${id}-cc`}
            label={labels.cc}
            value={draft.cc ?? []}
            onChange={(cc) => update({ cc })}
            onSearchContacts={onSearchContacts}
            labels={labels}
          />
        </div>
      ) : null}
      {showBcc ? (
        <div className={row}>
          <label
            htmlFor={`${id}-bcc`}
            className="w-12 text-sm text-muted-foreground"
          >
            {labels.bcc}
          </label>
          <MailRecipientInput
            id={`${id}-bcc`}
            label={labels.bcc}
            value={draft.bcc ?? []}
            onChange={(bcc) => update({ bcc })}
            onSearchContacts={onSearchContacts}
            labels={labels}
          />
        </div>
      ) : null}
      <div className={row}>
        <input
          aria-label={labels.subject}
          placeholder={labels.subject}
          value={draft.subject}
          onChange={(event) => update({ subject: event.target.value })}
          autoFocus={autoFocus && draft.to.length > 0 && !draft.subject}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div
        role="toolbar"
        aria-label={labels.formatting}
        className="flex flex-wrap items-center gap-0.5 border-b px-2 py-1"
      >
        {tool(marks?.bold ?? false, labels.bold, <BoldIcon />, () =>
          editor?.chain().focus().toggleBold().run()
        )}
        {tool(marks?.italic ?? false, labels.italic, <ItalicIcon />, () =>
          editor?.chain().focus().toggleItalic().run()
        )}
        {tool(marks?.link ?? false, labels.link, <LinkIcon />, () => {
          if (!editor) return
          if (editor.isActive("link")) {
            editor.chain().focus().unsetLink().run()
            return
          }
          const href = window.prompt(labels.linkPrompt, "https://")
          if (href && /^(https?:|mailto:)/i.test(href))
            editor
              .chain()
              .focus()
              .extendMarkRange("link")
              .setLink({ href })
              .run()
        })}
        {tool(marks?.bulletList ?? false, labels.bulletList, <ListIcon />, () =>
          editor?.chain().focus().toggleBulletList().run()
        )}
        {tool(
          marks?.orderedList ?? false,
          labels.orderedList,
          <ListOrderedIcon />,
          () => editor?.chain().focus().toggleOrderedList().run()
        )}
        {tool(marks?.blockquote ?? false, labels.quote, <QuoteIcon />, () =>
          editor?.chain().focus().toggleBlockquote().run()
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.inlineImage}
          title={labels.inlineImage}
          onClick={() => imageInput.current?.click()}
        >
          <ImageIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
        {signatures.length ? (
          <div className="px-4 pb-3 text-sm text-muted-foreground">
            {(() => {
              const signature = signatures.find(
                (s) => s.id === draft.signatureId
              )
              return signature ? (
                <div
                  className="border-t border-dashed pt-2 [&_a]:underline"
                  // Signatures are the user's own HTML from mail-settings.
                  dangerouslySetInnerHTML={{
                    __html: `-- <br>${signature.html}`,
                  }}
                />
              ) : null
            })()}
          </div>
        ) : null}
        {attachments.length ? (
          <ul className="flex flex-wrap gap-2 px-4 pb-3">
            {attachments.map((a) => (
              <li
                key={a.id}
                className="flex h-8 max-w-64 items-center gap-2 rounded-md border bg-muted/50 pr-1 pl-2 text-xs"
              >
                <PaperclipIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate font-medium">{a.name}</span>
                <span className="shrink-0 text-muted-foreground">
                  {formatBytes(a.size, locale)}
                </span>
                <button
                  type="button"
                  aria-label={fill(labels.removeAttachment, { name: a.name })}
                  onClick={() =>
                    update({
                      attachments: attachments.filter((x) => x.id !== a.id),
                    })
                  }
                  className="grid size-6 place-items-center rounded hover:bg-muted"
                >
                  <XIcon className="size-3" />
                </button>
              </li>
            ))}
            <li className="flex items-center text-xs text-muted-foreground">
              {fill(labels.attachmentLimit, {
                used: formatBytes(used, locale),
                max: formatBytes(maxAttachmentSize, locale),
              })}
            </li>
          </ul>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="px-4 text-xs">
        {error ? <p className="py-1 text-destructive">{error}</p> : null}
      </div>
      <div className="flex items-center gap-1 border-t px-3 py-2">
        <div className="flex">
          <Button onClick={send} className={cn(onSchedule && "rounded-r-none")}>
            <SendIcon /> {labels.send}
          </Button>
          {onSchedule ? (
            <ScheduleMenu
              labels={labels}
              locale={locale}
              onSchedule={(at) => {
                if (!ready) {
                  setError(labels.noRecipients)
                  return
                }
                stopSaving()
                onSchedule(latest.current, at)
              }}
            />
          ) : null}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.attach}
          title={labels.attach}
          onClick={() => fileInput.current?.click()}
        >
          <PaperclipIcon />
        </Button>
        {signatures.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                />
              }
            >
              {signatures.find((s) => s.id === draft.signatureId)?.name ??
                labels.noSignature}
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" side="top" className="min-w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{labels.signature}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={draft.signatureId ?? ""}
                  onValueChange={(value) =>
                    update({ signatureId: String(value) })
                  }
                >
                  {signatures.map((s) => (
                    <DropdownMenuRadioItem key={s.id} value={s.id}>
                      {s.name}
                    </DropdownMenuRadioItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioItem value="">
                    {labels.noSignature}
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <span
          aria-live="polite"
          className="ml-auto truncate text-xs text-muted-foreground"
        >
          {status}
        </span>
        {onDiscard ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.discard}
            title={labels.discard}
            onClick={() => {
              stopSaving()
              onDiscard(latest.current)
            }}
          >
            <Trash2Icon />
          </Button>
        ) : null}
      </div>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          if (event.target.files) attach(event.target.files)
          event.target.value = ""
        }}
      />
      <input
        ref={imageInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          if (event.target.files) insertImages(event.target.files)
          event.target.value = ""
        }}
      />
      {dragging ? (
        <div className="pointer-events-none absolute inset-1 z-10 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary bg-background/90 text-sm font-medium text-primary">
          <UploadIcon className="size-6" />
          {labels.dropFiles}
        </div>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------
 * Dock
 * ---------------------------------------------------------------------------------------- */

export interface MailComposerDockLabels {
  dock: string
  newMessage: string
  minimize: string
  restore: string
  popOut: string
  popIn: string
  close: string
  sending: string
  scheduling: string
  sent: string
  scheduled: string
  undo: string
  undone: string
}

export const MAIL_COMPOSER_DOCK_LABELS: MailComposerDockLabels = {
  dock: "Drafts",
  newMessage: "New message",
  minimize: "Minimise",
  restore: "Restore",
  popOut: "Full screen",
  popIn: "Exit full screen",
  close: "Save and close",
  sending: "Sending…",
  scheduling: "Scheduling…",
  sent: "Message sent.",
  scheduled: "Send scheduled for {date}.",
  undo: "Undo",
  undone: "Sending undone.",
}

type WindowState = "open" | "minimized" | "maximized"

interface Pending {
  draft: MailDraft
  at?: string
  timer: ReturnType<typeof setTimeout>
}

/**
 * Gmail's compose dock: drafts as windows at the bottom right that minimise to their title
 * bar or pop out to full screen, several at once. Send (and schedule) wait `undoDelay` with an
 * Undo toast before `onSend` / `onSchedule` fire; Undo reopens the draft. The open drafts are
 * controlled through `drafts` / `onDraftsChange`.
 */
export function MailComposerDock({
  drafts,
  onDraftsChange,
  onSend,
  onSchedule,
  onSaveDraft,
  onDiscard,
  undoDelay = 5000,
  composer,
  locale,
  labels: custom,
  className,
}: {
  drafts: MailDraft[]
  onDraftsChange: (drafts: MailDraft[]) => void
  onSend: (draft: MailDraft) => void
  onSchedule?: (draft: MailDraft, at: string) => void
  onSaveDraft?: (draft: MailDraft) => void
  onDiscard?: (draft: MailDraft) => void
  /** Milliseconds to undo a send; 0 sends at once. */
  undoDelay?: number
  /** Props for every composer (contacts, signatures, identities, size limit, labels). */
  composer?: Omit<
    MailComposerProps,
    | "defaultValue"
    | "onSend"
    | "onSchedule"
    | "onDiscard"
    | "onSaveDraft"
    | "onChange"
  >
  locale?: string
  labels?: Partial<MailComposerDockLabels>
  className?: string
}) {
  const labels = { ...MAIL_COMPOSER_DOCK_LABELS, ...custom }
  const [windows, setWindows] = React.useState<Record<string, WindowState>>({})
  const [pending, setPending] = React.useState<Pending[]>([])
  const [toast, setToast] = React.useState("")
  const toastTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [titles, setTitles] = React.useState<Record<string, string>>({})
  const state = (id: string) => windows[id] ?? "open"
  const setState = (id: string, s: WindowState) =>
    setWindows((w) => ({ ...w, [id]: s }))
  const showToast = (text: string, ms?: number) => {
    clearTimeout(toastTimer.current)
    setToast(text)
    if (ms) toastTimer.current = setTimeout(() => setToast(""), ms)
  }

  const remove = (id: string) => {
    onDraftsChange(drafts.filter((d) => d.id !== id))
  }
  const queue = (draft: MailDraft, at?: string) => {
    remove(draft.id)
    const deliver = () => {
      setPending((all) => all.filter((p) => p.draft.id !== draft.id))
      if (at) onSchedule?.(draft, at)
      else onSend(draft)
      showToast(
        at
          ? fill(labels.scheduled, {
              date: formatMailDate(at, { locale, style: "long" }),
            })
          : labels.sent,
        4000
      )
    }
    if (!undoDelay) {
      deliver()
      return
    }
    const timer = setTimeout(deliver, undoDelay)
    setPending((all) => [...all, { draft, at, timer }])
    showToast("")
  }
  const undo = (item: Pending) => {
    clearTimeout(item.timer)
    setPending((all) => all.filter((p) => p !== item))
    setWindows((w) => ({ ...w, [item.draft.id]: "open" }))
    onDraftsChange([...drafts, item.draft])
    showToast(labels.undone, 3000)
  }
  const current = pending[pending.length - 1]

  return (
    <>
      <section
        aria-label={labels.dock}
        className={cn(
          "pointer-events-none fixed right-0 bottom-0 z-40 flex flex-row-reverse items-end gap-3 px-4",
          className
        )}
      >
        {drafts.map((draft) => {
          const s = state(draft.id)
          const title = titles[draft.id] ?? (draft.subject || labels.newMessage)
          const header = (
            <div
              className={cn(
                "flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-t-lg bg-foreground pr-1 pl-3 text-sm font-medium text-background dark:bg-muted dark:text-foreground",
                s === "maximized" && "rounded-t-xl"
              )}
              onClick={() =>
                setState(draft.id, s === "minimized" ? "open" : "minimized")
              }
            >
              <span className="min-w-0 flex-1 truncate">{title}</span>
              {[
                {
                  label: s === "minimized" ? labels.restore : labels.minimize,
                  icon: <MinusIcon />,
                  run: () =>
                    setState(
                      draft.id,
                      s === "minimized" ? "open" : "minimized"
                    ),
                },
                {
                  label: s === "maximized" ? labels.popIn : labels.popOut,
                  icon:
                    s === "maximized" ? <Minimize2Icon /> : <Maximize2Icon />,
                  run: () =>
                    setState(
                      draft.id,
                      s === "maximized" ? "open" : "maximized"
                    ),
                },
                {
                  label: labels.close,
                  icon: <XIcon />,
                  run: () => remove(draft.id),
                },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  aria-label={b.label}
                  title={b.label}
                  onClick={(event) => {
                    event.stopPropagation()
                    b.run()
                  }}
                  className="grid size-7 place-items-center rounded hover:bg-background/15 [&_svg]:size-3.5"
                >
                  {b.icon}
                </button>
              ))}
            </div>
          )
          return (
            <div key={draft.id} className="contents">
              {s === "maximized" ? (
                <div
                  className="pointer-events-auto fixed inset-0 z-40 bg-black/40"
                  onClick={() => setState(draft.id, "open")}
                />
              ) : null}
              <div
                role="dialog"
                aria-label={title}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && s === "maximized") {
                    event.stopPropagation()
                    setState(draft.id, "open")
                  }
                }}
                className={cn(
                  "pointer-events-auto flex flex-col overflow-hidden rounded-t-lg border border-b-0 bg-background shadow-2xl",
                  s === "minimized" && "w-64",
                  s === "open" &&
                    "h-[min(36rem,85svh)] w-[min(32rem,calc(100vw-2rem))] max-sm:fixed max-sm:inset-0 max-sm:z-50 max-sm:rounded-none",
                  s === "maximized" &&
                    "fixed inset-4 z-50 rounded-xl border-b sm:inset-x-[10%] sm:inset-y-[6%]"
                )}
              >
                {header}
                <MailComposer
                  {...composer}
                  locale={locale}
                  defaultValue={draft}
                  autoFocus
                  className={cn(
                    "min-h-0 flex-1",
                    s === "minimized" && "hidden"
                  )}
                  onChange={(next) => {
                    if (next.subject !== (titles[draft.id] ?? draft.subject))
                      setTitles((t) => ({
                        ...t,
                        [draft.id]: next.subject || labels.newMessage,
                      }))
                  }}
                  onSaveDraft={onSaveDraft}
                  onSend={(next) => queue(next)}
                  onSchedule={
                    onSchedule ? (next, at) => queue(next, at) : undefined
                  }
                  onDiscard={(next) => {
                    remove(next.id)
                    onDiscard?.(next)
                  }}
                />
              </div>
            </div>
          )
        })}
      </section>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 left-4 z-50"
      >
        {current || toast ? (
          <div className="pointer-events-auto flex items-center gap-4 rounded-lg bg-foreground px-4 py-3 text-sm text-background shadow-lg dark:bg-muted dark:text-foreground">
            <span>
              {current
                ? current.at
                  ? labels.scheduling
                  : labels.sending
                : toast}
            </span>
            {current ? (
              <button
                type="button"
                onClick={() => undo(current)}
                className="font-semibold text-primary-foreground underline-offset-2 hover:underline dark:text-primary"
              >
                {labels.undo}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  )
}
