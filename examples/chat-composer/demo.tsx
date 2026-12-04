"use client"

import { toast } from "sonner"

import { ChatComposer } from "@/components/opngw/chat-composer"

export default function ChatComposerDemo() {
  return (
    <ChatComposer
      className="w-full max-w-xl"
      onSend={(text) => toast(`Sent: ${text}`)}
    />
  )
}
