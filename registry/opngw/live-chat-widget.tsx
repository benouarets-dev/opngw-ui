"use client"

import {
  CheckCheckIcon,
  CheckIcon,
  FileIcon,
  MessageCircleIcon,
  MinusIcon,
  PaperclipIcon,
  SendIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { CsatSurvey, type SurveyAnswer } from "@/components/opngw/csat-nps"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A file sent in a chat. */
export interface ChatAttachment {
  name: string
  /** Formatted size. */
  size?: string
  href?: string
}

/** One message of a live chat. */
export interface ChatMessage {
  id: string
  from: "visitor" | "agent" | "bot" | "system"
  author?: string
  authorEmail?: string
  text: string
  /** ISO date-time. */
  at: string
  attachments?: ChatAttachment[]
  /** Delivery of the visitor's own messages. */
  status?: "sending" | "sent" | "read"
}

/** An agent shown in the window's header. */
export interface ChatAgent {
  name: string
  email: string
}

/** The answer of the offline form. */
export interface OfflineMessage {
  name: string
  email: string
  message: string
}

/** The texts of the chat widget. */
export interface LiveChatWidgetLabels {
  title: string
  subtitleOnline: string
  subtitleOffline: string
  greeting: string
  placeholder: string
  send: string
  attach: string
  open: string
  close: string
  minimize: string
  typing: (name: string) => string
  endChat: string
  ended: string
  offlineTitle: string
  offlineDescription: string
  name: string
  email: string
  message: string
  sendOffline: string
  offlineSent: string
  rateTitle: string
  unread: (count: number) => string
  sent: string
  read: string
  poweredBy: string
}

export const LIVE_CHAT_WIDGET_LABELS: LiveChatWidgetLabels = {
  title: "Chat with us",
  subtitleOnline: "We typically reply in a few minutes",
  subtitleOffline: "We're away right now",
  greeting: "Hi there 👋 How can we help you today?",
  placeholder: "Write a message…",
  send: "Send",
  attach: "Attach a file",
  open: "Open chat",
  close: "Close chat",
  minimize: "Minimize",
  typing: (name) => `${name} is typing…`,
  endChat: "End chat",
  ended: "The chat has ended.",
  offlineTitle: "Leave us a message",
  offlineDescription: "We'll answer by email as soon as we're back.",
  name: "Name",
  email: "Email",
  message: "Message",
  sendOffline: "Send message",
  offlineSent: "Thanks! We'll get back to you by email.",
  rateTitle: "How was this chat?",
  unread: (count) => `${count} unread`,
  sent: "Sent",
  read: "Read",
  poweredBy: "Powered by opngw",
}

const time = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale ?? "en-US", {
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(iso))

/** Keeps a scroll container at the bottom: mount it (with a new key) after the last message. */
function stickToBottom(node: HTMLElement | null) {
  const parent = node?.parentElement
  if (parent) parent.scrollTop = parent.scrollHeight
}

/** Three bouncing dots. */
export function TypingDots({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex gap-1", className)}>
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="size-1.5 animate-bounce rounded-full bg-current opacity-60"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </span>
  )
}

/**
 * The messages of a chat as bubbles: own ones (`side`) on the right in the primary colour,
 * others on the left with avatar, system lines centred, attachments as file chips, delivery
 * ticks, and a typing indicator. It keeps itself scrolled to the newest message.
 */
export function ChatMessages({
  messages,
  self = "visitor",
  typing,
  locale = "en-US",
  greeting,
  visitor,
  labels: custom,
  className,
}: {
  messages: ChatMessage[]
  /** Name and email of the visitor, for messages without an author. */
  visitor?: ChatAgent
  /** Whose messages sit on the right. */
  self?: "visitor" | "agent"
  /** The name of who is typing, if anyone. */
  typing?: string
  locale?: string
  /** A first bubble from the team. */
  greeting?: React.ReactNode
  labels?: Partial<LiveChatWidgetLabels>
  className?: string
}) {
  const labels = { ...LIVE_CHAT_WIDGET_LABELS, ...custom }
  const mine = (m: ChatMessage) =>
    self === "visitor" ? m.from === "visitor" : m.from === "agent"
  return (
    <div
      role="log"
      aria-live="polite"
      className={cn("flex flex-col gap-3 overflow-y-auto p-4", className)}
    >
      {greeting && (
        <div className="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-sm">
          {greeting}
        </div>
      )}
      {messages.map((m, i) => {
        if (m.from === "system")
          return (
            <p
              key={m.id}
              className="self-center text-center text-xs text-muted-foreground"
            >
              {m.text}
            </p>
          )
        const own = mine(m)
        const prev = messages[i - 1]
        const grouped = prev && prev.from === m.from && prev.author === m.author
        return (
          <div
            key={m.id}
            className={cn(
              "flex max-w-[85%] gap-2",
              own ? "flex-row-reverse self-end" : "self-start",
              grouped && "-mt-2"
            )}
          >
            {!own &&
              (grouped ? (
                <span className="w-7 shrink-0" />
              ) : (
                <UserAvatar
                  name={
                    m.author ??
                    (m.from === "visitor" ? visitor?.name : undefined) ??
                    "?"
                  }
                  email={
                    m.authorEmail ??
                    (m.from === "visitor" ? visitor?.email : undefined) ??
                    m.author ??
                    "?"
                  }
                  className="size-7 rounded-full"
                />
              ))}
            <div className={cn("flex flex-col gap-1", own && "items-end")}>
              {!own && !grouped && m.author && (
                <span className="text-xs text-muted-foreground">
                  {m.author}
                </span>
              )}
              <div
                className={cn(
                  "rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap",
                  own
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-muted"
                )}
              >
                {m.text}
                {m.attachments?.map((a) => (
                  <a
                    key={a.name}
                    href={a.href ?? "#"}
                    className={cn(
                      "mt-1.5 flex items-center gap-2 rounded-lg border px-2 py-1 text-xs",
                      own
                        ? "border-primary-foreground/30"
                        : "border-border bg-background"
                    )}
                  >
                    <FileIcon aria-hidden className="size-3.5" />
                    <span className="truncate">{a.name}</span>
                    {a.size && <span className="opacity-70">{a.size}</span>}
                  </a>
                ))}
              </div>
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                {time(m.at, locale)}
                {own && m.status === "read" && (
                  <CheckCheckIcon
                    aria-label={labels.read}
                    className="size-3 text-info"
                  />
                )}
                {own && m.status === "sent" && (
                  <CheckIcon aria-label={labels.sent} className="size-3" />
                )}
              </span>
            </div>
          </div>
        )
      })}
      {typing && (
        <div className="flex items-center gap-2 self-start text-xs text-muted-foreground">
          <span className="rounded-2xl rounded-bl-md bg-muted px-3 py-3">
            <TypingDots />
          </span>
          <span>{labels.typing(typing)}</span>
        </div>
      )}
      <span
        key={`${messages.length}-${typing ?? ""}`}
        ref={stickToBottom}
        aria-hidden
      />
    </div>
  )
}

/**
 * The message box of a chat: a growing text field (Enter sends, Shift+Enter breaks the line), an
 * attach button and Send. `onSend` gets the text and the chosen files; `onTyping` fires while
 * typing (for a "typing…" signal).
 */
export function ChatInput({
  onSend,
  onTyping,
  disabled,
  attachments = true,
  labels: custom,
  className,
}: {
  onSend: (text: string, files: File[]) => void
  onTyping?: () => void
  disabled?: boolean
  attachments?: boolean
  labels?: Partial<LiveChatWidgetLabels>
  className?: string
}) {
  const labels = { ...LIVE_CHAT_WIDGET_LABELS, ...custom }
  const [text, setText] = React.useState("")
  const [files, setFiles] = React.useState<File[]>([])
  const send = () => {
    if (!text.trim() && files.length === 0) return
    onSend(text.trim(), files)
    setText("")
    setFiles([])
  }
  return (
    <form
      className={cn("flex flex-col gap-1 border-t p-2", className)}
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-1 px-1">
          {files.map((f) => (
            <li
              key={f.name}
              className="flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs"
            >
              <FileIcon aria-hidden className="size-3" />
              {f.name}
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-1">
        {attachments && (
          <label className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50">
            <PaperclipIcon aria-hidden className="size-4" />
            <span className="sr-only">{labels.attach}</span>
            <input
              type="file"
              multiple
              disabled={disabled}
              className="sr-only"
              onChange={(e) => setFiles([...(e.currentTarget.files ?? [])])}
            />
          </label>
        )}
        <textarea
          rows={1}
          value={text}
          disabled={disabled}
          aria-label={labels.placeholder}
          placeholder={labels.placeholder}
          onChange={(e) => {
            setText(e.target.value)
            onTyping?.()
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault()
              send()
            }
          }}
          className="field-sizing-content max-h-32 min-h-8 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          size="icon-sm"
          disabled={disabled || (!text.trim() && files.length === 0)}
        >
          <SendIcon />
          <span className="sr-only">{labels.send}</span>
        </Button>
      </div>
    </form>
  )
}

/** The form shown instead of the chat while nobody is online. */
export function OfflineForm({
  onSubmit,
  labels: custom,
}: {
  onSubmit?: (value: OfflineMessage) => void
  labels?: Partial<LiveChatWidgetLabels>
}) {
  const labels = { ...LIVE_CHAT_WIDGET_LABELS, ...custom }
  const id = React.useId()
  const [sent, setSent] = React.useState(false)
  if (sent)
    return (
      <p role="status" className="p-6 text-center text-sm">
        {labels.offlineSent}
      </p>
    )
  return (
    <form
      className="flex flex-col gap-3 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        setSent(true)
        onSubmit?.({
          name: String(data.get("name")),
          email: String(data.get("email")),
          message: String(data.get("message")),
        })
      }}
    >
      <div>
        <p className="font-medium">{labels.offlineTitle}</p>
        <p className="text-sm text-muted-foreground">
          {labels.offlineDescription}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-n`}>{labels.name}</Label>
        <Input id={`${id}-n`} name="name" required autoComplete="name" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-e`}>{labels.email}</Label>
        <Input
          id={`${id}-e`}
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-m`}>{labels.message}</Label>
        <Textarea id={`${id}-m`} name="message" required rows={4} />
      </div>
      <Button type="submit">{labels.sendOffline}</Button>
    </form>
  )
}

/** The props of the chat window shared by every variant of the widget. */
export interface LiveChatWindowProps {
  messages: ChatMessage[]
  onSend: (text: string, files: File[]) => void
  onTyping?: () => void
  /** Someone of the team is online; else the offline form shows. */
  online?: boolean
  /** The name of the agent who is typing. */
  typing?: string
  agents?: ChatAgent[]
  /** Shows the CSAT survey instead of the input. */
  ended?: boolean
  onEnd?: () => void
  onRate?: (answer: SurveyAnswer) => void
  onOffline?: (value: OfflineMessage) => void
  /** Tappable suggestions above the input before the first message. */
  quickReplies?: string[]
  csatVariant?: "stars" | "emoji" | "thumbs"
  brand?: React.ReactNode
  locale?: string
  labels?: Partial<LiveChatWidgetLabels>
}

/**
 * The customer-facing chat window: a header with the team's faces and reply time, the greeting
 * and messages with typing indicator, quick replies, the input with attachments; the offline
 * form while nobody is online and a CSAT survey once the chat ended. `onClose` adds a close and
 * `onMinimize` a minimize button.
 */
export function LiveChatWindow({
  messages,
  onSend,
  onTyping,
  online = true,
  typing,
  agents = [],
  ended,
  onEnd,
  onRate,
  onOffline,
  quickReplies = [],
  csatVariant = "emoji",
  brand,
  locale = "en-US",
  labels: custom,
  onClose,
  onMinimize,
  className,
}: LiveChatWindowProps & {
  onClose?: () => void
  onMinimize?: () => void
  className?: string
}) {
  const labels = { ...LIVE_CHAT_WIDGET_LABELS, ...custom }
  return (
    <section
      data-slot="live-chat-window"
      aria-label={labels.title}
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border bg-background shadow-xl",
        className
      )}
    >
      <header className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
        {agents.length > 0 && (
          <div className="flex -space-x-2">
            {agents.slice(0, 3).map((a) => (
              <UserAvatar
                key={a.email}
                name={a.name}
                email={a.email}
                className="size-8 rounded-full ring-2 ring-primary"
              />
            ))}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">
            {brand ?? labels.title}
          </span>
          <span className="flex items-center gap-1.5 text-xs opacity-80">
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full",
                online ? "bg-success" : "bg-muted-foreground"
              )}
            />
            {online ? labels.subtitleOnline : labels.subtitleOffline}
          </span>
        </div>
        {onMinimize && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onMinimize}
            className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
          >
            <MinusIcon />
            <span className="sr-only">{labels.minimize}</span>
          </Button>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
          >
            <XIcon />
            <span className="sr-only">{labels.close}</span>
          </Button>
        )}
      </header>
      {!online && messages.length === 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <OfflineForm onSubmit={onOffline} labels={custom} />
        </div>
      ) : (
        <>
          <ChatMessages
            messages={messages}
            typing={typing}
            locale={locale}
            greeting={labels.greeting}
            labels={custom}
            className="min-h-0 flex-1"
          />
          {ended ? (
            <div className="border-t p-4">
              <p className="mb-2 text-center text-xs text-muted-foreground">
                {labels.ended}
              </p>
              <CsatSurvey
                bare
                variant={csatVariant}
                question={labels.rateTitle}
                onSubmit={onRate}
              />
            </div>
          ) : (
            <>
              {messages.length === 0 && quickReplies.length > 0 && (
                <div className="flex flex-wrap justify-end gap-1.5 px-3 pb-2">
                  {quickReplies.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSend(q, [])}
                      className="rounded-full border border-primary/40 px-3 py-1 text-xs text-primary hover:bg-primary/10"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <ChatInput onSend={onSend} onTyping={onTyping} labels={custom} />
              {onEnd && messages.length > 0 && (
                <button
                  type="button"
                  onClick={onEnd}
                  className="pb-2 text-center text-xs text-muted-foreground hover:text-foreground"
                >
                  {labels.endChat}
                </button>
              )}
            </>
          )}
        </>
      )}
    </section>
  )
}

/**
 * The live chat widget in three variants: `bubble` (a round launcher in the corner with an
 * unread count that opens a floating window), `panel` (a launcher tab that opens a full-height
 * side panel) and `embedded` (the window inline in the page). `fixed: false` positions the
 * bubble and panel inside the nearest positioned parent (for previews).
 */
export function LiveChatWidget({
  variant = "bubble",
  defaultOpen = false,
  unread = 0,
  fixed = true,
  side = "right",
  className,
  ...windowProps
}: LiveChatWindowProps & {
  variant?: "bubble" | "panel" | "embedded"
  defaultOpen?: boolean
  /** Shown on the launcher while closed. */
  unread?: number
  fixed?: boolean
  side?: "left" | "right"
  className?: string
}) {
  const labels = { ...LIVE_CHAT_WIDGET_LABELS, ...windowProps.labels }
  const [open, setOpen] = React.useState(defaultOpen)
  const pos = fixed ? "fixed" : "absolute"
  if (variant === "embedded")
    return (
      <LiveChatWindow {...windowProps} className={cn("h-[32rem]", className)} />
    )
  if (variant === "panel")
    return (
      <div data-slot="live-chat-widget" className={className}>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(
              pos,
              "top-1/2 z-40 flex -translate-y-1/2 items-center gap-2 bg-primary px-2 py-3 text-sm font-medium text-primary-foreground shadow-lg [writing-mode:vertical-rl]",
              side === "right"
                ? "right-0 rounded-l-lg"
                : "left-0 rotate-180 rounded-r-lg"
            )}
          >
            <MessageCircleIcon aria-hidden className="size-4 rotate-90" />
            {labels.title}
            {unread > 0 && (
              <span className="rounded-full bg-destructive px-1.5 text-xs text-white">
                {unread}
              </span>
            )}
          </button>
        )}
        {open && (
          <LiveChatWindow
            {...windowProps}
            onClose={() => setOpen(false)}
            className={cn(
              pos,
              "inset-y-0 z-40 w-full rounded-none border-y-0 sm:w-96",
              side === "right" ? "right-0 border-r-0" : "left-0 border-l-0"
            )}
          />
        )}
      </div>
    )
  return (
    <div data-slot="live-chat-widget" className={className}>
      {open && (
        <LiveChatWindow
          {...windowProps}
          onMinimize={() => setOpen(false)}
          className={cn(
            pos,
            "bottom-20 z-40 h-[min(36rem,calc(100%-6rem))] w-[calc(100%-2rem)] sm:w-96",
            side === "right" ? "right-4" : "left-4"
          )}
        />
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          pos,
          "bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-none",
          side === "right" ? "right-4" : "left-4"
        )}
      >
        {open ? (
          <XIcon aria-hidden className="size-6" />
        ) : (
          <MessageCircleIcon aria-hidden className="size-6" />
        )}
        {!open && unread > 0 && (
          <span
            aria-label={labels.unread(unread)}
            className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-destructive text-xs font-medium text-white"
          >
            {unread}
          </span>
        )}
      </button>
    </div>
  )
}
