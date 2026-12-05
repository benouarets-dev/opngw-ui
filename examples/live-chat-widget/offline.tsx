"use client"

import { toast } from "sonner"

import { LiveChatWidget } from "@/components/opngw/live-chat-widget"

/** Nobody online: the window shows the offline form instead of the chat. */
export default function LiveChatOffline() {
  return (
    <LiveChatWidget
      variant="embedded"
      online={false}
      messages={[]}
      onSend={() => {}}
      onOffline={(m) => toast(`Message from ${m.email} saved`)}
      className="w-full max-w-md"
    />
  )
}
