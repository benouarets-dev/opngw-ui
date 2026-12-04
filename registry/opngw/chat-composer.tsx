"use client"

import { SendHorizontalIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * The message field of a chat: Enter sends, Shift+Enter adds a line. `onSend` gets the trimmed
 * text (send it over the room's WebSocket); `onTyping` fires at most every two seconds while
 * the person types, for a typing indicator.
 */
export function ChatComposer({
  onSend,
  onTyping,
  disabled,
  placeholder = "Write a message…",
  sendLabel = "Send",
  maxLength = 2000,
  className,
}: {
  onSend: (text: string) => void
  onTyping?: () => void
  disabled?: boolean
  placeholder?: string
  sendLabel?: string
  maxLength?: number
  className?: string
}) {
  const [text, setText] = React.useState("")
  const typed = React.useRef(0)
  const send = () => {
    const value = text.trim()
    if (!value || disabled) return
    onSend(value)
    setText("")
  }
  return (
    <form
      data-slot="chat-composer"
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      className={cn(
        "flex items-end gap-2 rounded-xl border bg-background p-2 focus-within:ring-3 focus-within:ring-ring/30",
        className
      )}
    >
      <textarea
        value={text}
        rows={1}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => {
          setText(event.currentTarget.value)
          const now = Date.now()
          if (onTyping && now - typed.current > 2000) {
            typed.current = now
            onTyping()
          }
        }}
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
        className="[field-sizing:content] max-h-40 min-h-8 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
      />
      <Button type="submit" size="icon" disabled={disabled || !text.trim()}>
        <SendHorizontalIcon />
        <span className="sr-only">{sendLabel}</span>
      </Button>
    </form>
  )
}
