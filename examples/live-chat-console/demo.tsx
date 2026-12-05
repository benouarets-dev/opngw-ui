"use client"

import * as React from "react"
import { toast } from "sonner"

import type { ChatConversation } from "@/components/opngw/live-chat-console"
import { LiveChatConsole } from "@/components/opngw/live-chat-console"
import { MacroPicker } from "@/components/opngw/macros-manager"
import { CONVERSATIONS, MACRO_CONTEXT, MACROS, NOW } from "@/examples/support"

const VISITOR_REPLIES = ["Great, thanks!", "Perfect 🙏", "Okay, that helps."]

/**
 * The agent side: accept a waiting chat, answer (the visitor types back), end it or create a
 * ticket; the visitor's location, pages and history on the right.
 */
export default function LiveChatConsoleDemo() {
  const [conversations, setConversations] = React.useState(CONVERSATIONS)
  const n = React.useRef(0)
  const patch = (id: string, fn: (c: ChatConversation) => ChatConversation) =>
    setConversations((list) => list.map((c) => (c.id === id ? fn(c) : c)))
  const stamp = () =>
    new Date(new Date(NOW).getTime() + ++n.current * 20000).toISOString()
  return (
    <LiveChatConsole
      conversations={conversations}
      defaultSelected="cv1"
      now={NOW}
      onSelect={(id) => patch(id, (c) => ({ ...c, unread: 0 }))}
      onAccept={(id) =>
        patch(id, (c) => ({
          ...c,
          status: "active",
          typing: false,
          messages: [
            ...c.messages,
            {
              id: `sys-${n.current}`,
              from: "system",
              text: "Mia Hoffmann joined",
              at: stamp(),
            },
          ],
        }))
      }
      onEnd={(id) =>
        patch(id, (c) => ({
          ...c,
          status: "ended",
          messages: [
            ...c.messages,
            {
              id: `end-${n.current}`,
              from: "system",
              text: "Chat ended",
              at: stamp(),
            },
          ],
        }))
      }
      onCreateTicket={(id) => toast(`Ticket created from chat ${id}`)}
      onSend={(id, text) => {
        patch(id, (c) => ({
          ...c,
          messages: [
            ...c.messages,
            {
              id: `ag-${n.current}`,
              from: "agent",
              author: "Mia Hoffmann",
              authorEmail: "mia@northwind.example",
              text,
              at: stamp(),
            },
          ],
        }))
        setTimeout(() => patch(id, (c) => ({ ...c, typing: true })), 600)
        setTimeout(
          () =>
            patch(id, (c) => ({
              ...c,
              typing: false,
              messages: [
                ...c.messages,
                {
                  id: `vi-${n.current}`,
                  from: "visitor",
                  text: VISITOR_REPLIES[n.current % VISITOR_REPLIES.length],
                  at: stamp(),
                },
              ],
            })),
          2000
        )
      }}
      toolbar={
        <MacroPicker
          macros={MACROS}
          context={MACRO_CONTEXT}
          onApply={({ macro }) => toast(`Macro “${macro.title}” copied`)}
        />
      }
      className="w-full"
    />
  )
}
