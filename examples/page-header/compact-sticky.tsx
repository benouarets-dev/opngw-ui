import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"

/** `variant="compact"` and `sticky`: one dense row that stays at the top while the page scrolls. */
export default function PageHeaderCompactSticky() {
  return (
    <div className="h-72 w-full overflow-y-auto rounded-xl border px-4">
      <PageHeader
        variant="compact"
        sticky
        title="Environment variables"
        description="12 variables, 3 secrets"
      >
        <Button size="sm" variant="outline">
          Import .env
        </Button>
        <Button size="sm">Add variable</Button>
      </PageHeader>
      <ul className="flex flex-col gap-2 py-4 font-mono text-sm">
        {Array.from({ length: 16 }, (_, i) => (
          <li key={i} className="rounded-md border px-3 py-2">
            VARIABLE_{i + 1}=value
          </li>
        ))}
      </ul>
    </div>
  )
}
