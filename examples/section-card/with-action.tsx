import { SectionCard } from "@/components/opngw/section-card"
import { Button } from "@/components/ui/button"

/** An action in the header instead of the arrow link, with padded content. */
export default function SectionCardWithAction() {
  return (
    <SectionCard
      className="w-full max-w-lg"
      title="Environment variables"
      description="Available at build and run time."
      action={
        <Button size="sm" variant="outline">
          Add
        </Button>
      }
    >
      <p className="text-sm text-muted-foreground">No variables yet.</p>
    </SectionCard>
  )
}
