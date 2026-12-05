"use client"

import * as React from "react"

import { RateLimitRules } from "@/components/opngw/rate-limit-rules"

import { RATE_LIMIT_RULES } from "../security"

/** Rate-limit rules with charts; the editor validates and previews the rule. */
export default function RateLimitRulesDemo() {
  const [rules, setRules] = React.useState(RATE_LIMIT_RULES)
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
