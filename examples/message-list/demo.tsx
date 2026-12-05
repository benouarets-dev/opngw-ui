import { MessageList } from "@/components/opngw/message-list"
import { chat } from "@/examples/use-cases"

export default function MessageListDemo() {
  return (
    <div className="flex h-96 w-full max-w-xl flex-col rounded-xl border">
      <MessageList messages={chat} me="Ada Brandt" />
    </div>
  )
}
