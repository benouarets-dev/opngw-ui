"use client"

import { MasterDetail } from "@/components/opngw/master-detail"
import { EmptyState } from "@/components/opngw/empty-state"
import { Button } from "@/components/ui/button"

/** `loading` shows skeleton rows; `emptyList` fills a list that has no entries at all. */
export default function MasterDetailStates() {
  return (
    <div className="grid w-full gap-4 lg:grid-cols-2">
      <MasterDetail
        className="h-80"
        loading
        items={[]}
        renderDetail={() => null}
      />
      <MasterDetail
        className="h-80"
        items={[]}
        searchable={false}
        renderDetail={() => null}
        emptyList={
          <EmptyState
            size="sm"
            bordered={false}
            variant="first-use"
            title="No webhooks yet"
            description="Send deployment events to your own endpoint."
          >
            <Button size="sm">Add webhook</Button>
          </EmptyState>
        }
      />
    </div>
  )
}
