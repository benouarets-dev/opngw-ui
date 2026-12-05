import { EmptyState } from "@/components/opngw/empty-state"
import { Button } from "@/components/ui/button"

/** The presets: first use, no results, error, permission denied and offline. */
export default function EmptyStateVariants() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <EmptyState
        variant="first-use"
        title="Deploy your first application"
        description="Import a repository or start from a template."
      >
        <Button>New application</Button>
      </EmptyState>
      <EmptyState
        variant="no-results"
        title="No deployments match"
        description="Try another branch or clear the filters."
      >
        <Button variant="outline">Clear filters</Button>
      </EmptyState>
      <EmptyState
        variant="error"
        title="Could not load the logs"
        description="The log service did not answer in time."
      >
        <Button variant="outline">Try again</Button>
      </EmptyState>
      <EmptyState
        variant="permission"
        title="Billing is for owners"
        description="Ask an owner of acme to change the plan."
      />
      <EmptyState
        variant="offline"
        size="sm"
        className="md:col-span-2"
        title="You are offline"
        description="Changes are saved when the connection is back."
      />
    </div>
  )
}
