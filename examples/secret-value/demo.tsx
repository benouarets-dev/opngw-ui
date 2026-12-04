"use client"

import { SecretValue } from "@/components/opngw/secret-value"

export default function SecretValueDemo() {
  return (
    <div className="w-full max-w-xl">
      <SecretValue value="opngw_pat_example_not_a_real_token" />
    </div>
  )
}
