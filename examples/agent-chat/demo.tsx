"use client"

import * as React from "react"

import { AgentChat, type AgentChatMessage } from "@/components/opngw/agent-chat"
import { who } from "@/examples/agents"
import { CHAT, STREAM_REPLY } from "@/examples/agents-runs"

/**
 * Talking to the chief executive agent: earlier answers carry their tool chips. Send a message
 * and the answer streams in word by word (timers started by the send stand in for the server);
 * "Stop" ends it where it is.
 */
export default function AgentChatDemo() {
  const [messages, setMessages] = React.useState<AgentChatMessage[]>(CHAT)
  const [streaming, setStreaming] = React.useState(false)
  const timers = React.useRef<number[]>([])

  const stop = () => {
    for (const t of timers.current) window.clearTimeout(t)
    timers.current = []
    setStreaming(false)
    setMessages((all) =>
      all.map((m) =>
        m.tools?.some((t) => t.status === "running")
          ? {
              ...m,
              tools: m.tools.map((t) => ({ ...t, status: "success" as const })),
            }
          : m
      )
    )
  }

  // Clears pending timers when the example unmounts.
  const root = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    return () => {
      for (const t of timers.current) window.clearTimeout(t)
    }
  }, [])

  function send(text: string) {
    const n = messages.length
    setMessages((all) => [
      ...all,
      { id: `u${n}`, role: "user", author: "Mira", content: text },
    ])
    setStreaming(true)
    const id = `a${n}`
    const words = STREAM_REPLY.split(" ")
    timers.current.push(
      window.setTimeout(() => {
        setMessages((all) => [
          ...all,
          {
            id,
            role: "assistant",
            content: "",
            tools: [
              { id: `${id}-t`, tool: "budget.summary", status: "running" },
            ],
          },
        ])
      }, 700)
    )
    words.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(
          () => {
            setMessages((all) =>
              all.map((m) =>
                m.id === id
                  ? {
                      ...m,
                      content: words.slice(0, i + 1).join(" "),
                      tools: m.tools?.map((t) => ({
                        ...t,
                        status: "success" as const,
                      })),
                    }
                  : m
              )
            )
            if (i === words.length - 1) {
              timers.current = []
              setStreaming(false)
            }
          },
          1300 + i * 70
        )
      )
    })
  }

  return (
    <div ref={root} className="flex h-[32rem] w-full max-w-2xl">
      <AgentChat
        agent={who("atlas")}
        status="working"
        messages={messages}
        streaming={streaming}
        onSend={send}
        onStop={stop}
        className="flex-1"
      />
    </div>
  )
}
