"use client"

import { PlanPicker } from "@/components/opngw/plan-picker"
import { plans } from "@/examples/gaps"

export default function PlanPickerDemo() {
  return <PlanPicker plans={plans} current="hobby" className="w-full" />
}
