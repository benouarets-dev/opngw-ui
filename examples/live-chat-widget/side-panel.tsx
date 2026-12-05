"use client"

import { toast } from "sonner"

import { LiveChatWidget } from "@/components/opngw/live-chat-widget"
import {
  CHAT_AGENTS,
  useChatSimulation,
  VISITOR_CHAT,
} from "@/examples/support"

/** The side panel: a vertical tab on the edge opens a full-height chat with a conversation in progress. */
export default function LiveChatSidePanel() {
  const chat = useChatSimulation(VISITOR_CHAT)
  return (
    <div className="relative h-[40rem] w-full overflow-hidden rounded-xl border bg-muted/30">
      <LiveChatWidget
        variant="panel"
        fixed={false}
        unread={1}
        agents={CHAT_AGENTS}
        messages={chat.messages}
        typing={chat.typing}
        onSend={chat.send}
        ended={chat.ended}
        onEnd={chat.end}
        csatVariant="stars"
        onRate={(a) => toast(`Rated ${a.score}/5`)}
      />
    </div>
  )
}
