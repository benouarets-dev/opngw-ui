"use client"

import { toast } from "sonner"

import { LiveChatWidget } from "@/components/opngw/live-chat-widget"
import { CHAT_AGENTS, useChatSimulation } from "@/examples/support"

/**
 * The bubble: open the launcher, send a message (Mia types and answers), attach a file, then
 * “End chat” for the emoji CSAT survey.
 */
export default function LiveChatWidgetDemo() {
  const chat = useChatSimulation()
  return (
    <div className="relative h-[40rem] w-full overflow-hidden rounded-xl border bg-muted/30">
      <LiveChatWidget
        variant="bubble"
        fixed={false}
        defaultOpen
        agents={CHAT_AGENTS}
        brand="Northwind Goods"
        messages={chat.messages}
        typing={chat.typing}
        onSend={chat.send}
        ended={chat.ended}
        onEnd={chat.end}
        onRate={(a) => toast(`Rated ${a.score}/5`)}
        quickReplies={["Where is my order?", "Return an item", "Sizing help"]}
      />
    </div>
  )
}
