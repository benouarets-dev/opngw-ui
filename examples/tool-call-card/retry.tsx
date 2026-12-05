"use client"

import * as React from "react"

import { type ToolCall, ToolCallCard } from "@/components/opngw/tool-call-card"
import { TOOL_FAILED } from "@/examples/agents-runs"

/**
 * "Retry" on a failed call: the call runs again (a timer started by the click stands in for
 * the agent) and succeeds once the budget was raised.
 */
export default function ToolCallCardRetry() {
  const [call, setCall] = React.useState<ToolCall>(TOOL_FAILED)
  return (
    <ToolCallCard
      key={call.status}
      call={call}
      className="w-full max-w-xl"
      onRetry={() => {
        setCall({
          ...TOOL_FAILED,
          status: "running",
          error: undefined,
          durationMs: undefined,
        })
        window.setTimeout(() => {
          setCall({
            ...TOOL_FAILED,
            status: "success",
            error: undefined,
            durationMs: 3_420,
            attempts: 2,
            result: { applied: true, tables: ["shopping_lists", "list_items"] },
          })
        }, 1200)
      }}
    />
  )
}
