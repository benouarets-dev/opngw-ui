import { UsageMeter } from "@/components/opngw/usage-meter"

/** The loading skeleton while usage is fetched, and the empty state of a plan without quotas. */
export default function UsageMeterStates() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <UsageMeter items={[]} loading period="Dec 1 – Dec 31, 2026" />
      <UsageMeter
        items={[]}
        title="Add-ons"
        empty="This plan has no metered add-ons."
      />
    </div>
  )
}
