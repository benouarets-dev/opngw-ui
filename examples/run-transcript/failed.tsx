import { RunTranscript } from "@/components/opngw/run-transcript"
import { RUN_RIVET } from "@/examples/agents-runs"

/** A failed task run: the budget guard stopped a migration and the agent asked for a raise. */
export default function RunTranscriptFailed() {
  return <RunTranscript run={RUN_RIVET} className="w-full max-w-3xl" />
}
