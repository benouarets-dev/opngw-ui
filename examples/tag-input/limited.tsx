"use client"

import { TagInput } from "@/components/opngw/tag-input"

/** At most three labels (the field stops at the limit), and a disabled field below. */
export default function TagInputLimited() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TagInput
        label="Labels"
        placeholder="Add a label"
        defaultValue={["frontend", "customer-facing-production-critical"]}
        max={3}
      />
      <TagInput
        label="Owners (managed by your organization)"
        defaultValue={["ada@example.com", "grace@example.com"]}
        disabled
      />
    </div>
  )
}
