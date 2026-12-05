"use client"

import * as React from "react"

import {
  type RateLimitRule,
  RateLimitRules,
} from "@/components/opngw/rate-limit-rules"

/**
 * No rules yet: the empty state with the button that opens the editor; a saved rule appears with
 * an empty chart until traffic comes in.
 */
export default function RateLimitRulesEmpty() {
  const [rules, setRules] = React.useState<RateLimitRule[]>([])
  return (
    <RateLimitRules
      className="w-full"
      rules={rules}
      onToggle={(id, enabled) =>
        setRules((r) => r.map((x) => (x.id === id ? { ...x, enabled } : x)))
      }
      onDelete={(id) => setRules((r) => r.filter((x) => x.id !== id))}
      onSave={(rule) =>
        setRules((r) =>
          rule.id
            ? r.map((x) => (x.id === rule.id ? { ...x, ...rule, id: x.id } : x))
            : [...r, { ...rule, id: `rl-${r.length + 1}`, stats: [] }]
        )
      }
    />
  )
}
