"use client"

import { ChatComposer } from "@/components/opngw/chat-composer"

/** A read-only member of an archived room: the field and the button are disabled. */
export default function ChatComposerDisabled() {
  return (
    <ChatComposer
      className="w-full max-w-xl"
      disabled
      placeholder="This room is archived"
      label="Message"
      onSend={() => {}}
    />
  )
}
