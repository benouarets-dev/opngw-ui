import { RunTrace } from "@/components/opngw/run-transcript"
import { RUN_PIXEL } from "@/examples/agents-runs"

/** The trace alone in a narrow panel: each bar moves under its span's name. */
export default function RunTranscriptNarrow() {
  return <RunTrace spans={RUN_PIXEL.spans ?? []} className="w-full max-w-sm" />
}
