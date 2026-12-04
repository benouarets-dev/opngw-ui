"use client"

import { Code } from "@/components/opngw/code"

/** `size="sm"` for a short command. */
export default function CodeSmall() {
  return (
    <div className="w-full max-w-xl">
      <Code value="opngw deploy --env production" language="bash" size="sm" />
    </div>
  )
}
