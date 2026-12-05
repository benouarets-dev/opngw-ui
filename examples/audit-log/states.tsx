"use client"

import { RotateCwIcon } from "lucide-react"

import { AuditLog } from "@/components/opngw/audit-log"
import { InlineAlert } from "@/components/opngw/inline-alert"
import { Button } from "@/components/ui/button"

/** While the events load (`loading`) and when they fail to load (`error`). */
export default function AuditLogStates() {
  return (
    <div className="flex w-full flex-col gap-8">
      <AuditLog events={[]} loading />
      <AuditLog
        events={[]}
        error={
          <InlineAlert
            tone="danger"
            title="The audit log could not be loaded"
            actions={
              <Button size="sm" variant="outline">
                <RotateCwIcon data-icon="inline-start" />
                Try again
              </Button>
            }
          >
            The audit service did not answer in time (request id 7f3a91c2).
          </InlineAlert>
        }
      />
    </div>
  )
}
