import { MessageList } from "@/components/opngw/message-list"

/**
 * Long content: a multi-line message, an unbroken URL that must wrap, a system line and a
 * message still pending on the viewer's side.
 */
export default function MessageListLongMessages() {
  return (
    <div className="flex h-96 w-full max-w-md flex-col rounded-xl border">
      <MessageList
        me="Ada Brandt"
        messages={[
          {
            id: "1",
            author: "Tomas Ruiz",
            time: "09:02",
            text: "Morning! Quick summary of last night's incident: the queue workers ran out of memory after the 02:00 import, retries piled up, and the dashboard lagged for about 40 minutes. Nothing was lost; the import finished at 03:10. I'll write it up properly before lunch.",
          },
          {
            id: "2",
            author: "Tomas Ruiz",
            time: "09:03",
            text: "Logs: https://logs.northwind.example/explore?query=service%3Dqueue-worker%20level%3Derror&from=2026-12-05T01%3A50%3A00Z&to=2026-12-05T03%3A15%3A00Z",
          },
          {
            id: "3",
            author: "",
            time: "09:05",
            system: true,
            text: "Mira Lindqvist joined the room",
          },
          {
            id: "4",
            author: "Ada Brandt",
            time: "09:06",
            text: "Thanks. Can we cap the import batch size until the write-up is done?",
            pending: true,
          },
        ]}
      />
    </div>
  )
}
