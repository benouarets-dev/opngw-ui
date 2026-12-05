"use client"

import { MenuIcon, MessagesSquareIcon } from "lucide-react"
import * as React from "react"

import { ChatComposer } from "@/components/opngw/chat-composer"
import { LiveIndicator } from "@/components/opngw/live-indicator"
import { type ChatMessage, MessageList } from "@/components/opngw/message-list"
import { PresenceList } from "@/components/opngw/presence-list"
import { RoomList } from "@/components/opngw/room-list"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { chat, rooms } from "@/examples/use-cases"

import { MockLink } from "./mock"

const time = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date())

/**
 * A realtime chat: the rooms on the left, the open room's messages, who is online and typing,
 * and the composer. Sending adds the message at once; Grace answers a moment later, as another
 * browser would through the room's Durable Object.
 */
export default function ChatRoomBlock() {
  const [messages, setMessages] = React.useState<ChatMessage[]>(chat)
  const [typing, setTyping] = React.useState(false)
  const send = (text: string) => {
    setMessages((all) => [
      ...all,
      { id: `me-${all.length}`, author: "Ada Brandt", text, time: time() },
    ])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages((all) => [
        ...all,
        {
          id: `g-${all.length}`,
          author: "Grace Holm",
          text: "Got it!",
          time: time(),
        },
      ])
    }, 1500)
  }
  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        {/* Phones: the rooms open as a sheet. */}
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Rooms"
                className="-ml-2 md:hidden"
              />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-2">
            <SheetHeader className="px-2">
              <SheetTitle>Rooms</SheetTitle>
            </SheetHeader>
            <RoomList rooms={rooms} current="general" linkAs={MockLink} />
          </SheetContent>
        </Sheet>
        <MessagesSquareIcon className="size-5" /> Chat
        <LiveIndicator state="connected" className="ml-auto" />
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 border-r p-2 md:block">
          <RoomList rooms={rooms} current="general" linkAs={MockLink} />
        </aside>
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
            <h1 className="min-w-0 truncate font-medium"># general</h1>
            <PresenceList
              members={[
                { name: "Ada Brandt" },
                { name: "Grace Holm", typing },
                { name: "Linus Peters" },
                { name: "Mara Jensen" },
              ]}
            />
          </div>
          <MessageList messages={messages} me="Ada Brandt" />
          <div className="p-3">
            <ChatComposer onSend={send} />
          </div>
        </section>
      </div>
    </div>
  )
}
