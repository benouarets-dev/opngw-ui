"use client"

import { BusinessHoursEditor } from "@/components/opngw/sla-policies"
import { SCHEDULE } from "@/examples/support"

/** Business hours per weekday in a time zone, and holidays that pause SLA clocks. */
export default function BusinessHoursExample() {
  return <BusinessHoursEditor defaultValue={SCHEDULE} className="w-full" />
}
