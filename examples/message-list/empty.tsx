import { MessageList } from "@/components/opngw/message-list"

/** A new room without messages: the `empty` slot takes a short invitation to start. */
export default function MessageListEmpty() {
  return (
    <div className="flex h-72 w-full max-w-xl flex-col rounded-xl border">
      <MessageList
        messages={[]}
        me="Ada Brandt"
        label="Messages in #launch-week"
        empty={
          <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
            <p className="text-sm font-medium">
              This is the start of #launch-week
            </p>
            <p className="text-sm text-muted-foreground">
              Say hello, or share the plan for the week.
            </p>
          </div>
        }
      />
    </div>
  )
}
