"use client"

import { notify } from "@/components/opngw/inline-alert"
import { Button } from "@/components/ui/button"

const wait = (ms: number, fail = false) =>
  new Promise<string>((ok, no) =>
    setTimeout(() => (fail ? no(new Error("Timeout")) : ok("api")), ms)
  )

/** The toast helpers: tones, undo, retry and a promise. */
export default function InlineAlertToasts() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() => notify.success("Deployment ready", "api is live.")}
      >
        Success
      </Button>
      <Button variant="outline" onClick={() => notify.info("Build queued")}>
        Info
      </Button>
      <Button variant="outline" onClick={() => notify.warning("Quota at 90 %")}>
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify.error("Could not save", "The server did not answer.")
        }
      >
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify.undo("Variable deleted", () => notify.info("Restored"))
        }
      >
        Undo
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify.retry("Upload failed", () => notify.info("Retrying…"))
        }
      >
        Retry
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify.promise(wait(1200), {
            loading: "Deploying…",
            success: (name) => `${name} deployed`,
            error: "Deployment failed",
          })
        }
      >
        Promise
      </Button>
    </div>
  )
}
