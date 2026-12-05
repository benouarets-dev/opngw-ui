"use client"

import {
  ArrowLeftIcon,
  ClockIcon,
  GlobeIcon,
  InfoIcon,
  MapPinIcon,
  MonitorIcon,
  TicketIcon,
  UserRoundIcon,
} from "lucide-react"
import * as React from "react"

import {
  ChatInput,
  ChatMessages,
  type ChatMessage,
  LIVE_CHAT_WIDGET_LABELS,
  type LiveChatWidgetLabels,
} from "@/components/opngw/live-chat-widget"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/** What the console knows about a visitor. */
export interface ChatVisitor {
  name: string
  email: string
  location?: string
  /** e.g. "14:32 (UTC+1)". */
  localTime?: string
  browser?: string
  os?: string
  /** The page they are on now. */
  currentPage?: string
  /** Visited pages, newest first. */
  pages?: { title: string; url: string; at: string }[]
  /** Earlier chats and tickets. */
  history?: { id: string; title: string; at: string; href?: string }[]
  /** Custom attributes, e.g. plan and lifetime value. */
  attributes?: { label: string; value: React.ReactNode }[]
  tags?: string[]
}

/** One conversation in the agent console. */
export interface ChatConversation {
  id: string
  visitor: ChatVisitor
  status: "waiting" | "active" | "ended"
  messages: ChatMessage[]
  unread?: number
  /** ISO date-time of the first message. */
  startedAt: string
  /** The visitor is typing. */
  typing?: boolean
}

/** The texts of the agent console. */
export interface LiveChatConsoleLabels {
  conversations: string
  waiting: string
  active: string
  ended: string
  empty: string
  pick: string
  accept: string
  end: string
  createTicket: string
  back: string
  visitor: string
  location: string
  localTime: string
  device: string
  currentPage: string
  pages: string
  history: string
  details: string
  tags: string
  noHistory: string
  waitingFor: (minutes: number) => string
}

export const LIVE_CHAT_CONSOLE_LABELS: LiveChatConsoleLabels = {
  conversations: "Conversations",
  waiting: "Waiting",
  active: "Active",
  ended: "Ended",
  empty: "No conversations.",
  pick: "Pick a conversation.",
  accept: "Accept chat",
  end: "End chat",
  createTicket: "Create ticket",
  back: "Back",
  visitor: "Visitor",
  location: "Location",
  localTime: "Local time",
  device: "Device",
  currentPage: "Current page",
  pages: "Pages viewed",
  history: "Past conversations",
  details: "Details",
  tags: "Tags",
  noHistory: "First conversation.",
  waitingFor: (m) => `waiting ${m} min`,
}

const time = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale ?? "en-US", {
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(iso))

/** The visitor's details in the console's side bar: location, device, pages, history. */
export function VisitorInfo({
  visitor,
  locale = "en-US",
  labels: custom,
  className,
}: {
  visitor: ChatVisitor
  locale?: string
  labels?: Partial<LiveChatConsoleLabels>
  className?: string
}) {
  const labels = { ...LIVE_CHAT_CONSOLE_LABELS, ...custom }
  const row = (
    Icon: React.ElementType,
    label: string,
    value?: React.ReactNode
  ) =>
    value ? (
      <div className="flex gap-2 text-sm">
        <Icon
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      </div>
    ) : null
  return (
    <aside
      data-slot="visitor-info"
      aria-label={labels.visitor}
      className={cn("flex flex-col gap-5 overflow-y-auto p-4", className)}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <UserAvatar
          name={visitor.name}
          email={visitor.email}
          className="size-14 rounded-full text-base"
        />
        <div>
          <p className="font-semibold">{visitor.name}</p>
          <p className="text-sm text-muted-foreground">{visitor.email}</p>
        </div>
        {visitor.tags && visitor.tags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1">
            {visitor.tags.map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>
        )}
      </div>
      <dl className="flex flex-col gap-3">
        {row(MapPinIcon, labels.location, visitor.location)}
        {row(ClockIcon, labels.localTime, visitor.localTime)}
        {row(
          MonitorIcon,
          labels.device,
          [visitor.browser, visitor.os].filter(Boolean).join(" · ") || undefined
        )}
        {row(GlobeIcon, labels.currentPage, visitor.currentPage)}
      </dl>
      {visitor.attributes && visitor.attributes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase">
            {labels.details}
          </h3>
          <dl className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
            {visitor.attributes.map((a) => (
              <React.Fragment key={a.label}>
                <dt className="text-muted-foreground">{a.label}</dt>
                <dd className="text-right">{a.value}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      )}
      {visitor.pages && visitor.pages.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase">
            {labels.pages}
          </h3>
          <ol className="flex flex-col gap-1.5 border-l pl-3">
            {visitor.pages.map((p) => (
              <li key={p.url + p.at} className="text-sm">
                <p className="truncate">{p.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {time(p.at, locale)} · {p.url}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground uppercase">
          {labels.history}
        </h3>
        {visitor.history?.length ? (
          <ul className="flex flex-col gap-1">
            {visitor.history.map((h) => (
              <li key={h.id}>
                <a
                  href={h.href ?? "#"}
                  className="flex justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted"
                >
                  <span className="truncate">{h.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {h.at}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{labels.noHistory}</p>
        )}
      </section>
    </aside>
  )
}

/**
 * The agent's live chat console: conversations grouped by waiting, active and ended (unread
 * counts, waiting time, typing), the open chat with Accept, End and Create ticket, the message
 * input (with a `toolbar` slot, e.g. a macro picker) and the visitor's details on the right. On
 * small screens the list and the chat take turns.
 */
export function LiveChatConsole({
  conversations,
  selected: selectedProp,
  defaultSelected,
  onSelect,
  onSend,
  onAccept,
  onEnd,
  onCreateTicket,
  onTyping,
  now,
  locale = "en-US",
  toolbar,
  labels: custom,
  chatLabels,
  className,
}: {
  conversations: ChatConversation[]
  selected?: string
  defaultSelected?: string
  onSelect?: (id: string) => void
  onSend: (conversationId: string, text: string, files: File[]) => void
  onAccept?: (conversationId: string) => void
  onEnd?: (conversationId: string) => void
  onCreateTicket?: (conversationId: string) => void
  onTyping?: (conversationId: string) => void
  /** ISO "now" for waiting times (stable in previews). */
  now?: string
  locale?: string
  toolbar?: React.ReactNode
  labels?: Partial<LiveChatConsoleLabels>
  chatLabels?: Partial<LiveChatWidgetLabels>
  className?: string
}) {
  const labels = { ...LIVE_CHAT_CONSOLE_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultSelected)
  const selectedId = selectedProp ?? inner
  const [showChat, setShowChat] = React.useState(false)
  const select = (id: string) => {
    setInner(id)
    setShowChat(true)
    onSelect?.(id)
  }
  const current = conversations.find((c) => c.id === selectedId)
  const groups = (["waiting", "active", "ended"] as const).map((status) => ({
    status,
    list: conversations.filter((c) => c.status === status),
  }))
  const [openedAt] = React.useState(() => Date.now())
  const nowMs = now ? new Date(now).getTime() : openedAt
  // The panes follow the console's own width (container queries), not the viewport: the list
  // and the chat stack below @2xl, the visitor panel opens as a sheet below @5xl.
  return (
    <div
      data-slot="live-chat-console"
      className={cn(
        "@container h-[36rem] overflow-hidden rounded-xl border bg-background",
        className
      )}
    >
      <div className="grid h-full @2xl:grid-cols-[16rem_1fr] @5xl:grid-cols-[16rem_1fr_17rem]">
        <nav
          aria-label={labels.conversations}
          className={cn(
            "flex min-h-0 flex-col overflow-y-auto border-r",
            showChat && current && "hidden @2xl:flex"
          )}
        >
          {groups.map(({ status, list }) => (
            <section key={status}>
              <h3 className="sticky top-0 z-10 flex items-center justify-between bg-muted/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
                {labels[status]}
                <span className="tabular-nums">{list.length}</span>
              </h3>
              {list.length === 0 && (
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  {labels.empty}
                </p>
              )}
              <ul>
                {list.map((c) => {
                  const last = c.messages[c.messages.length - 1]
                  const waited = Math.max(
                    0,
                    Math.round(
                      (nowMs - new Date(c.startedAt).getTime()) / 60000
                    )
                  )
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={c.id === selectedId || undefined}
                        onClick={() => select(c.id)}
                        className={cn(
                          "flex w-full gap-2 border-b px-3 py-2.5 text-left hover:bg-muted/60",
                          c.id === selectedId && "bg-muted"
                        )}
                      >
                        <span className="relative">
                          <UserAvatar
                            name={c.visitor.name}
                            email={c.visitor.email}
                            className="size-8 rounded-full"
                          />
                          {status !== "ended" && (
                            <span
                              aria-hidden
                              className={cn(
                                "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-background",
                                status === "waiting"
                                  ? "bg-warning"
                                  : "bg-success"
                              )}
                            />
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                "truncate text-sm",
                                c.unread ? "font-semibold" : "font-medium"
                              )}
                            >
                              {c.visitor.name}
                            </span>
                            {c.unread ? (
                              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
                                {c.unread}
                              </span>
                            ) : null}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {c.typing
                              ? (chatLabels?.typing?.(c.visitor.name) ??
                                LIVE_CHAT_WIDGET_LABELS.typing(c.visitor.name))
                              : last?.text}
                          </span>
                          {status === "waiting" && (
                            <span className="text-xs text-warning">
                              {labels.waitingFor(waited)}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </nav>
        {current ? (
          <>
            <section
              aria-label={current.visitor.name}
              className={cn(
                "flex min-h-0 min-w-0 flex-col",
                !showChat && "hidden @2xl:flex"
              )}
            >
              <header className="flex items-center gap-2 border-b px-3 py-2">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="@2xl:hidden"
                  onClick={() => setShowChat(false)}
                >
                  <ArrowLeftIcon />
                  <span className="sr-only">{labels.back}</span>
                </Button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">
                    {current.visitor.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {current.visitor.currentPage ?? current.visitor.email}
                  </span>
                </div>
                {current.status === "waiting" && onAccept && (
                  <Button size="sm" onClick={() => onAccept(current.id)}>
                    {labels.accept}
                  </Button>
                )}
                {onCreateTicket && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onCreateTicket(current.id)}
                  >
                    <TicketIcon />{" "}
                    <span className="sr-only @lg:not-sr-only">
                      {labels.createTicket}
                    </span>
                  </Button>
                )}
                {current.status === "active" && onEnd && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEnd(current.id)}
                  >
                    {labels.end}
                  </Button>
                )}
                <Sheet>
                  <SheetTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={labels.visitor}
                        title={labels.visitor}
                        className="@5xl:hidden"
                      />
                    }
                  >
                    <InfoIcon />
                  </SheetTrigger>
                  <SheetContent className="w-full gap-0 sm:max-w-sm">
                    <SheetHeader className="border-b">
                      <SheetTitle>{current.visitor.name}</SheetTitle>
                    </SheetHeader>
                    <VisitorInfo
                      visitor={current.visitor}
                      locale={locale}
                      labels={custom}
                      className="min-h-0 flex-1"
                    />
                  </SheetContent>
                </Sheet>
              </header>
              <ChatMessages
                messages={current.messages}
                self="agent"
                visitor={current.visitor}
                typing={current.typing ? current.visitor.name : undefined}
                locale={locale}
                labels={chatLabels}
                className="min-h-0 flex-1"
              />
              {current.status !== "ended" && (
                <div className="flex flex-col">
                  {toolbar && (
                    <div className="flex items-center gap-1 border-t px-2 pt-1">
                      {toolbar}
                    </div>
                  )}
                  <ChatInput
                    onSend={(text, files) => onSend(current.id, text, files)}
                    onTyping={onTyping ? () => onTyping(current.id) : undefined}
                    disabled={current.status === "waiting"}
                    labels={chatLabels}
                    className={toolbar ? "border-t-0" : undefined}
                  />
                </div>
              )}
            </section>
            <VisitorInfo
              visitor={current.visitor}
              locale={locale}
              labels={custom}
              className="hidden border-l @5xl:flex"
            />
          </>
        ) : (
          <div className="hidden items-center justify-center text-sm text-muted-foreground @2xl:flex">
            <UserRoundIcon aria-hidden className="mr-2 size-4" />
            {labels.pick}
          </div>
        )}
      </div>
    </div>
  )
}
