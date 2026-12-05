import { BindingList } from "@/components/opngw/binding-list"
import { BINDINGS } from "@/blocks/app-data"

/** Bindings of two components with linked targets and the add row. */
export default function BindingListDemo() {
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-lg border bg-card text-sm">
      <BindingList groups={BINDINGS} addHref="#" />
    </div>
  )
}
