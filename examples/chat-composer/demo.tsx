"use client"

import { toast } from "sonner"

import { ChatComposer } from "@/components/opngw/chat-composer"

/** Enter sends, Shift+Enter adds a line; the field keeps the focus after sending. */
export default function ChatComposerDemo() {
  return (
    <ChatComposer
      className="w-full max-w-xl"
      onSend={(text) => toast(`Sent: ${text}`)}
    />
  )
}
