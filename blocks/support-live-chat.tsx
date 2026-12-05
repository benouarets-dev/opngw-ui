"use client"

import { MessageCircleIcon } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import {
  AgentCapacity,
  AgentStatusMenu,
  QueueCounts,
} from "@/components/opngw/agent-workspace"
import {
  type ChatConversation,
  LiveChatConsole,
} from "@/components/opngw/live-chat-console"
import { LiveChatWidget } from "@/components/opngw/live-chat-widget"
import { MacroPicker } from "@/components/opngw/macros-manager"
import { SiteHeader } from "@/components/opngw/site-header"
import {
  CHAT_AGENTS,
  CONVERSATIONS,
  MACRO_CONTEXT,
  MACROS,
  NOW,
  QUEUES,
  TEAM,
} from "@/examples/support"

import { MockLink } from "./mock"

/**
 * Live chat, both sides at once: the agent console (queues, conversations, visitor details,
 * macros) on the left and the customer's chat window on the right, wired together — what the
 * visitor writes lands in the console and the agent's answer in the widget.
 */
export default function SupportLiveChatBlock() {
  const [conversations, setConversations] = React.useState(CONVERSATIONS)
  const [ended, setEnded] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const n = React.useRef(0)
  const stamp = () =>
    new Date(new Date(NOW).getTime() + ++n.current * 20000).toISOString()
  const patch = (id: string, fn: (c: ChatConversation) => ChatConversation) =>
    setConversations((list) => list.map((c) => (c.id === id ? fn(c) : c)))
  const sarah = conversations.find((c) => c.id === "cv1")!
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <MessageCircleIcon className="size-5" /> Northwind Support
          </>
        }
        nav={[
          { href: "/tickets", label: "Tickets" },
          { href: "/chat", label: "Live chat", current: true },
          { href: "/help", label: "Help centre" },
        ]}
        actions={
          <AgentStatusMenu name="Mia Hoffmann" email="mia@northwind.example" />
        }
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-[96rem] flex-col gap-4 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <QueueCounts queues={QUEUES} className="w-full lg:w-auto lg:flex-1" />
          <AgentCapacity layout="inline" load={TEAM[0].load} />
        </div>
        <div className="grid gap-4 xl:grid-cols-[1fr_24rem]">
          <LiveChatConsole
            conversations={conversations}
            defaultSelected="cv1"
            now={NOW}
            className="h-[40rem]"
            onSelect={(id) => patch(id, (c) => ({ ...c, unread: 0 }))}
            onAccept={(id) =>
              patch(id, (c) => ({
                ...c,
                status: "active",
                messages: [
                  ...c.messages,
                  {
                    id: `j${n.current}`,
                    from: "system",
                    text: "Mia Hoffmann joined",
                    at: stamp(),
                  },
                ],
              }))
            }
            onEnd={(id) => {
              patch(id, (c) => ({
                ...c,
                status: "ended",
                messages: [
                  ...c.messages,
                  {
                    id: `e${n.current}`,
                    from: "system",
                    text: "Chat ended",
                    at: stamp(),
                  },
                ],
              }))
              if (id === "cv1") setEnded(true)
            }}
            onCreateTicket={() => toast("Ticket #4841 created from the chat")}
            onSend={(id, text, files) =>
              patch(id, (c) => ({
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `a${n.current}`,
                    from: "agent",
                    author: "Mia Hoffmann",
                    authorEmail: "mia@northwind.example",
                    text,
                    at: stamp(),
                    attachments: files.map((f) => ({ name: f.name })),
                  },
                ],
              }))
            }
            toolbar={
              <MacroPicker
                macros={MACROS}
                context={{ ...MACRO_CONTEXT, "requester.firstName": "Sarah" }}
                onApply={({ text }) => {
                  setDraft(text)
                  void navigator.clipboard?.writeText(text).catch(() => {})
                  toast("Macro copied — paste it into the reply")
                }}
              />
            }
          />
          <section aria-label="Customer view" className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground uppercase">
              Customer view (Sarah)
            </p>
            <LiveChatWidget
              variant="embedded"
              agents={CHAT_AGENTS}
              brand="Northwind Goods"
              messages={sarah.messages}
              onSend={(text, files) =>
                patch("cv1", (c) => ({
                  ...c,
                  typing: false,
                  unread: (c.unread ?? 0) + 1,
                  messages: [
                    ...c.messages,
                    {
                      id: `v${n.current}`,
                      from: "visitor",
                      text,
                      at: stamp(),
                      status: "sent",
                      attachments: files.map((f) => ({ name: f.name })),
                    },
                  ],
                }))
              }
              onTyping={() =>
                patch("cv1", (c) => (c.typing ? c : { ...c, typing: true }))
              }
              ended={ended}
              onEnd={() => {
                setEnded(true)
                patch("cv1", (c) => ({ ...c, status: "ended" }))
              }}
              onRate={(a) => toast(`Sarah rated the chat ${a.score}/5`)}
              className="h-[37.5rem]"
            />
            {draft && (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                Last macro: {draft}
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
