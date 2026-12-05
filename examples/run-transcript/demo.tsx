import { RunTranscript } from "@/components/opngw/run-transcript"
import { RUN_PIXEL } from "@/examples/agents-runs"

/**
 * A frontend engineer's heartbeat run: the task from the CTO, its thinking (collapsed), the
 * plan, file and test tool calls, the pull request and the handoff to QA, with tokens, cost
 * and duration in the header and the trace in the second tab.
 */
export default function RunTranscriptDemo() {
  return <RunTranscript run={RUN_PIXEL} className="w-full max-w-3xl" />
}
