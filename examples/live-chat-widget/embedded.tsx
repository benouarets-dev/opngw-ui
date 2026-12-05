"use client"

import { toast } from "sonner"

import { LiveChatWidget } from "@/components/opngw/live-chat-widget"
import {
  CHAT_AGENTS,
  useChatSimulation,
  VISITOR_CHAT,
} from "@/examples/support"

/** Embedded in a contact page, with thumbs for the rating. */
export default function LiveChatEmbedded() {
  const chat = useChatSimulation(VISITOR_CHAT)
  return (
    <LiveChatWidget
      variant="embedded"
      agents={CHAT_AGENTS}
      messages={chat.messages}
      typing={chat.typing}
      onSend={chat.send}
      ended={chat.ended}
      onEnd={chat.end}
      csatVariant="thumbs"
      onRate={(a) => toast(a.score > 3 ? "Thanks!" : "Sorry to hear")}
      className="w-full max-w-md"
    />
  )
}
