"use client"

import { PlanPicker } from "@/components/opngw/plan-picker"
import { plans } from "@/examples/gaps"

/** Plans with a monthly/yearly switch; the customer is on Hobby. */
export default function PlanPickerDemo() {
  return <PlanPicker plans={plans} current="hobby" className="w-full" />
}
