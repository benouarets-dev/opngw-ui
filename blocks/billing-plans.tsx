"use client"

import { PageHeader } from "@/components/opngw/page-header"
import { PlanPicker } from "@/components/opngw/plan-picker"
import { UsageMeter } from "@/components/opngw/usage-meter"
import { plans, usage } from "@/examples/gaps"

import { MockConsole } from "./mock"

/** The organization's billing: usage against the quotas this period, and the plans to move to. */
export default function BillingPlansBlock() {
  return (
    <MockConsole pathname="/settings/billing">
      <PageHeader
        title="Billing"
        description="Acme is on the Hobby plan. Usage resets on the first of each month."
      />
      <UsageMeter items={usage} period="Dec 1 – Dec 31, 2026" />
      <PlanPicker plans={plans} current="hobby" />
    </MockConsole>
  )
}
