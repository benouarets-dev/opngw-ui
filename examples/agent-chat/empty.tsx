"use client"

import * as React from "react"

import { AgentChat, type AgentChatMessage } from "@/components/opngw/agent-chat"
import { who } from "@/examples/agents"

const SUGGESTIONS = [
  "What are you working on?",
  "Summarise yesterday's runs",
  "Why did the last run fail?",
]

/**
 * A new chat with an idle support agent in a narrow panel: suggestions start the
 * conversation; the agent answers with a fixed reply.
 */
export default function AgentChatEmpty() {
  const [messages, setMessages] = React.useState<AgentChatMessage[]>([])
  return (
    <div className="flex h-[26rem] w-full max-w-sm">
      <AgentChat
        agent={who("compass")}
        status="idle"
        messages={messages}
        suggestions={SUGGESTIONS}
        onSend={(text) =>
          setMessages((all) => [
            ...all,
            { id: `u${all.length}`, role: "user", content: text },
            {
              id: `a${all.length}`,
              role: "assistant",
              tools: [
                {
                  id: `t${all.length}`,
                  tool: "tickets.search",
                  status: "success",
                },
              ],
              content:
                "I answered **14 tickets** since 08:00; two wait for a refund decision by Tobin.",
            },
          ])
        }
        className="flex-1"
      />
    </div>
  )
}
