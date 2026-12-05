"use client"

import { ArrowUpIcon, SquareIcon } from "lucide-react"
import * as React from "react"

import {
  type AgentRef,
  type AgentStatus,
  AgentAvatar,
  AgentName,
  formatDateTime,
} from "@/components/opngw/agent-avatar"
import { renderMarkdown } from "@/components/opngw/markdown-editor"
import {
  type ToolCall,
  ToolCallChip,
  type ToolCallCardLabels,
} from "@/components/opngw/tool-call-card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** One message of the chat; the agent's text is Markdown. */
export interface AgentChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  /** The tools the agent called for this answer, shown as chips above the text. */
  tools?: Pick<ToolCall, "id" | "tool" | "status">[]
  /** ISO time. */
  at?: string
  /** The writer of a user message; defaults to `labels.you`. */
  author?: string
}

/** The texts of the agent chat. */
export interface AgentChatLabels {
  /** Accessible name of the message log: `{name}`. */
  log: string
  placeholder: string
  send: string
  stop: string
  you: string
  /** Read out while the agent writes: `{name}`. */
  typing: string
  empty: string
  /** Under the field. */
  hint: string
  suggestions: string
  tool?: Partial<ToolCallCardLabels>
}

export const AGENT_CHAT_LABELS: AgentChatLabels = {
  log: "Conversation with {name}",
  placeholder: "Message the agent…",
  send: "Send",
  stop: "Stop",
  you: "You",
  typing: "{name} is writing",
  empty: "Ask for a status update, hand over a task or change a plan.",
  hint: "Enter to send · Shift+Enter for a new line",
  suggestions: "Suggestions",
  tool: undefined,
}

/**
 * A chat with one agent: the agent and its state on top, the conversation as a log (the
 * agent's Markdown answers with chips for the tools it called), a blinking caret or typing
 * dots while it writes (still under reduced motion) and a composer whose send button turns
 * into "Stop" during an answer. The log follows new text while you are at its end and stays
 * put when you have scrolled up. `suggestions` offers first prompts in an empty chat.
 */
export function AgentChat({
  agent,
  status,
  messages,
  streaming = false,
  onSend,
  onStop,
  suggestions,
  disabled,
  actions,
  locale,
  timeZone,
  linkAs = "a",
  labels: custom,
  className,
}: {
  /** The agent you talk to. */
  agent: AgentRef
  /** Its state, as a dot on the avatar. */
  status?: AgentStatus
  messages: AgentChatMessage[]
  /** The agent is writing: the last agent message grows, Send becomes Stop. */
  streaming?: boolean
  /** Called with the trimmed text; the field clears. */
  onSend: (text: string) => void
  /** Called by "Stop" while `streaming`. */
  onStop?: () => void
  /** First prompts shown in an empty chat. */
  suggestions?: string[]
  /** E.g. while the agent is paused. */
  disabled?: boolean
  /** On the right of the header, e.g. a menu. */
  actions?: React.ReactNode
  /** For message times; default "en-US". */
  locale?: string
  /** For message times; default UTC, so server and browser agree. */
  timeZone?: string
  /** Links in Markdown answers; defaults to `<a>`. */
  linkAs?: React.ElementType
  labels?: Partial<AgentChatLabels>
  className?: string
}) {
  const labels = { ...AGENT_CHAT_LABELS, ...custom }
  const [text, setText] = React.useState("")
  const hintId = React.useId()
  const stuck = React.useRef(true)
  const scroller = React.useRef<HTMLDivElement | null>(null)

  // Follows the end of the log while its content grows, unless the reader scrolled up.
  const observe = React.useCallback((content: HTMLDivElement | null) => {
    if (!content) return
    const observer = new ResizeObserver(() => {
      const box = scroller.current
      if (box && stuck.current) box.scrollTop = box.scrollHeight
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  function send() {
    const value = text.trim()
    if (!value || streaming || disabled) return
    onSend(value)
    setText("")
    stuck.current = true
  }

  const last = messages.at(-1)
  const waiting = streaming && last?.role !== "assistant"

  return (
    <section
      data-slot="agent-chat"
      className={cn(
        "@container flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-card",
        className
      )}
    >
      <header className="flex min-w-0 items-center gap-2 border-b px-4 py-3">
        <AgentName
          agent={agent}
          status={status}
          size="md"
          linkAs={linkAs}
          className="flex-1"
        />
        {actions}
      </header>
      <div
        ref={scroller}
        onScroll={(event) => {
          const box = event.currentTarget
          stuck.current =
            box.scrollHeight - box.scrollTop - box.clientHeight < 24
        }}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <div
          ref={observe}
          role="log"
          aria-live="polite"
          aria-label={labels.log.replace("{name}", agent.name)}
          className="flex flex-col gap-4 px-4 py-4"
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-start gap-3 py-6">
              <p className="text-sm text-muted-foreground">{labels.empty}</p>
              {suggestions && suggestions.length > 0 && (
                <ul
                  aria-label={labels.suggestions}
                  className="flex flex-wrap gap-2"
                >
                  {suggestions.map((s) => (
                    <li key={s}>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={disabled}
                        onClick={() => onSend(s)}
                        className="h-auto py-1.5 text-left whitespace-normal"
                      >
                        {s}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {messages.map((m, i) => {
            const writing =
              streaming && m.role === "assistant" && i === messages.length - 1
            return m.role === "user" ? (
              <article
                key={m.id}
                className="ml-auto flex max-w-[85%] min-w-0 flex-col items-end gap-1"
              >
                <p className="text-xs text-muted-foreground">
                  {m.author ?? labels.you}
                  {m.at && (
                    <time dateTime={m.at} className="ml-2 tabular-nums">
                      {formatDateTime(m.at, locale, timeZone, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  )}
                </p>
                <div className="rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground">
                  {m.content}
                </div>
              </article>
            ) : (
              <article
                key={m.id}
                aria-busy={writing || undefined}
                className="flex max-w-full min-w-0 gap-2.5 @lg:max-w-[85%]"
              >
                <AgentAvatar agent={agent} size="sm" className="mt-0.5" />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="text-xs text-muted-foreground">
                    {agent.name}
                    {m.at && (
                      <time dateTime={m.at} className="ml-2 tabular-nums">
                        {formatDateTime(m.at, locale, timeZone, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    )}
                  </p>
                  {m.tools && m.tools.length > 0 && (
                    <ul className="flex min-w-0 flex-wrap gap-1.5">
                      {m.tools.map((t) => (
                        <li key={t.id} className="min-w-0">
                          <ToolCallChip call={t} labels={labels.tool} />
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex min-w-0 flex-col gap-2 text-sm break-words">
                    {renderMarkdown(m.content, linkAs, m.id)}
                    {writing && (
                      <span
                        aria-hidden
                        className="-mt-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-foreground/70 motion-reduce:animate-none"
                      />
                    )}
                  </div>
                </div>
              </article>
            )
          })}
          {waiting && (
            <div className="flex items-center gap-2.5">
              <AgentAvatar agent={agent} size="sm" />
              <span
                role="status"
                className="flex items-center gap-1 rounded-2xl bg-muted px-3 py-2.5"
              >
                <span className="sr-only">
                  {labels.typing.replace("{name}", agent.name)}
                </span>
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    aria-hidden
                    className="size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none"
                    style={{ animationDelay: `${d * 150}ms` }}
                  />
                ))}
              </span>
            </div>
          )}
        </div>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="flex flex-col gap-1.5 border-t p-3"
      >
        <div className="flex items-end gap-2 rounded-lg border bg-background px-2 py-1.5 focus-within:ring-3 focus-within:ring-ring/50">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                send()
              }
            }}
            rows={1}
            disabled={disabled}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            aria-describedby={hintId}
            className="field-sizing-content max-h-40 min-h-8 flex-1 resize-none bg-transparent px-1 py-1 text-base outline-none placeholder:text-muted-foreground disabled:opacity-50 md:text-sm"
          />
          {streaming ? (
            <Button
              type="button"
              size="icon-sm"
              variant="secondary"
              aria-label={labels.stop}
              title={labels.stop}
              onClick={onStop}
            >
              <SquareIcon className="fill-current" />
            </Button>
          ) : (
            <Button
              type="submit"
              size="icon-sm"
              aria-label={labels.send}
              title={labels.send}
              disabled={disabled || !text.trim()}
            >
              <ArrowUpIcon />
            </Button>
          )}
        </div>
        <p
          id={hintId}
          className="hidden text-xs text-muted-foreground @md:block"
        >
          {labels.hint}
        </p>
      </form>
    </section>
  )
}
