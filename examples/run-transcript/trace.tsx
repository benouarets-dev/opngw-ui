import { RunTranscript } from "@/components/opngw/run-transcript"
import { RUN_PIXEL } from "@/examples/agents-runs"

/**
 * The same run opened on its trace: generations, tool calls (one timed out and was retried), a
 * guardrail and the handoff on one time axis. Select a span for its tokens and cost.
 */
export default function RunTranscriptTrace() {
  return (
    <RunTranscript
      run={RUN_PIXEL}
      defaultTab="trace"
      className="w-full max-w-3xl"
    />
  )
}
