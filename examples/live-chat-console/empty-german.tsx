"use client"

import { LiveChatConsole } from "@/components/opngw/live-chat-console"
import { NOW } from "@/examples/support"

/**
 * A quiet shift in German: no visitor is waiting or chatting, so the list shows its empty state
 * and the chat pane asks to pick a conversation.
 */
export default function LiveChatConsoleEmptyGerman() {
  return (
    <LiveChatConsole
      conversations={[]}
      now={NOW}
      locale="de-DE"
      onSend={() => {}}
      labels={{
        conversations: "Unterhaltungen",
        waiting: "Wartend",
        active: "Aktiv",
        ended: "Beendet",
        empty: "Keine Unterhaltungen. Neue Chats erscheinen hier.",
        pick: "Wähle eine Unterhaltung.",
        accept: "Chat annehmen",
        end: "Chat beenden",
        createTicket: "Ticket erstellen",
        back: "Zurück",
        waitingFor: (minutes) =>
          minutes < 1 ? "wartet seit eben" : `wartet seit ${minutes} min`,
      }}
      className="w-full"
    />
  )
}
