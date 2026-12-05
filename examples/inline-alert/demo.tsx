"use client"

import { InlineAlert } from "@/components/opngw/inline-alert"
import { Button } from "@/components/ui/button"

/** The five tones in the subtle style, with titles and actions. */
export default function InlineAlertDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <InlineAlert tone="info" title="Read replicas are available">
        Add one in Settings → Databases.
      </InlineAlert>
      <InlineAlert tone="success" title="Domain verified">
        Certificates are issued within a minute.
      </InlineAlert>
      <InlineAlert
        tone="warning"
        title="You used 84 % of your build minutes"
        actions={
          <Button size="sm" variant="outline">
            Upgrade
          </Button>
        }
      >
        Builds pause at 100 % until the period renews.
      </InlineAlert>
      <InlineAlert
        tone="danger"
        title="The last deployment failed"
        actions={
          <Button size="sm" variant="outline">
            View logs
          </Button>
        }
      >
        npm run build exited with code 1.
      </InlineAlert>
      <InlineAlert tone="neutral" onDismiss={() => {}}>
        The console has a new navigation. Press ? for shortcuts.
      </InlineAlert>
    </div>
  )
}
