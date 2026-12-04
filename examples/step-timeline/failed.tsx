import { StepTimeline } from "@/components/opngw/step-timeline"

/** A document pipeline whose step failed for good after its retries. */
export default function StepTimelineFailed() {
  return (
    <StepTimeline
      label="Processing"
      className="w-full max-w-md"
      steps={[
        {
          id: "checksum",
          title: "Checksum",
          state: "done",
          detail: "sha256 9f2c…e01a",
        },
        {
          id: "extract",
          title: "Extract text",
          state: "retrying",
          detail: "Timed out, next attempt in 20 s",
          attempts: 2,
        },
        {
          id: "thumbnail",
          title: "Thumbnail",
          state: "failed",
          detail: "Unsupported image format",
          attempts: 3,
        },
        { id: "index", title: "Index", state: "pending" },
      ]}
    />
  )
}
