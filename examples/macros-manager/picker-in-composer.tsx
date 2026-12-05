"use client"

import * as React from "react"
import { toast } from "sonner"

import { describeAction, MacroPicker } from "@/components/opngw/macros-manager"
import { TicketComposer } from "@/components/opngw/ticket-composer"
import { done } from "@/examples/use-cases"
import { MACRO_CONTEXT, MACROS } from "@/examples/support"

/**
 * The macro picker in the ticket composer's toolbar: search, browse with the preview, and press
 * Enter — the rendered text lands in the reply and the actions are applied to the ticket.
 */
export default function MacroPickerInComposer() {
  const [body, setBody] = React.useState("")
  return (
    <TicketComposer
      send={done}
      body={body}
      onBodyChange={setBody}
      toolbar={
        <MacroPicker
          macros={MACROS}
          context={MACRO_CONTEXT}
          onApply={({ text, actions }) => {
            setBody((b) => (b ? `${b}\n\n${text}` : text))
            for (const a of actions) toast(describeAction(a))
          }}
        />
      }
      className="w-full"
    />
  )
}
