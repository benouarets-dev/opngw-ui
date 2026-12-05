import { UsageMeter } from "@/components/opngw/usage-meter"
import { Button } from "@/components/ui/button"
import { usage } from "@/examples/gaps"

/** Four quotas in a billing period: one near, one over the limit, with an "Upgrade" action. */
export default function UsageMeterDemo() {
  return (
    <UsageMeter
      items={usage}
      period="Dec 1 – Dec 31, 2026"
      action={<Button size="sm">Upgrade</Button>}
      className="w-full max-w-lg"
    />
  )
}
