import { ToolCallCard } from "@/components/opngw/tool-call-card"
import {
  TOOL_FAILED,
  TOOL_READ,
  TOOL_RUNNING,
  TOOL_TESTS,
} from "@/examples/agents-runs"

/**
 * Four calls of one run: a file read, a test run that needed two attempts, a pull request still
 * running and a migration the budget guard stopped (open, so the error shows at once).
 */
export default function ToolCallCardDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <ToolCallCard call={TOOL_READ} />
      <ToolCallCard call={TOOL_TESTS} />
      <ToolCallCard call={TOOL_RUNNING} />
      <ToolCallCard call={TOOL_FAILED} />
    </div>
  )
}
