"use client"

import * as React from "react"

import { BotProtection } from "@/components/opngw/bot-protection"
import { PageHeader } from "@/components/opngw/page-header"
import { RateLimitRules } from "@/components/opngw/rate-limit-rules"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { WafRules } from "@/components/opngw/waf-rules"
import {
  BOT_HISTOGRAM,
  BOT_SETTINGS,
  BOT_USER_AGENTS,
  INSPECTED_REQUEST,
  RATE_LIMIT_RULES,
  testWafRequest,
  VIRTUAL_PATCHES,
  WAF_EXCLUSIONS,
  WAF_RULE_SETS,
} from "@/examples/security"

import { BASE, MockConsole } from "./mock"

/**
 * The gateway's request protection: WAF rule sets with modes, virtual patches, false-positive
 * exclusions, a request inspector and a test tool; rate-limit rules with charts and a validated
 * editor; and bot protection with challenge type, threshold, verified bots and the score
 * histogram.
 */
export default function SecurityWafBlock() {
  const [sets, setSets] = React.useState(WAF_RULE_SETS)
  const [patches, setPatches] = React.useState(VIRTUAL_PATCHES)
  const [exclusions, setExclusions] = React.useState(WAF_EXCLUSIONS)
  const [rules, setRules] = React.useState(RATE_LIMIT_RULES)
  const [bots, setBots] = React.useState(BOT_SETTINGS)
  return (
    <MockConsole pathname={`${BASE}/firewall`}>
      <PageHeader
        title="WAF & rate limits"
        description="Managed rules, virtual patches, rate limits and bot protection for every route of this tenant."
      />
      <UnderlineTabs defaultValue="waf">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="waf">WAF</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="rate">Rate limits</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="bots">Bots</UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="waf">
          <WafRules
            ruleSets={sets}
            patches={patches}
            exclusions={exclusions}
            inspected={INSPECTED_REQUEST}
            onModeChange={(id, mode) =>
              setSets((s) => s.map((x) => (x.id === id ? { ...x, mode } : x)))
            }
            onTogglePatch={(id, enabled) =>
              setPatches((p) =>
                p.map((x) => (x.id === id ? { ...x, enabled } : x))
              )
            }
            onAddExclusion={(x) =>
              setExclusions((e) => [...e, { ...x, id: `ex-${e.length + 1}` }])
            }
            onRemoveExclusion={(id) =>
              setExclusions((e) => e.filter((x) => x.id !== id))
            }
            onTest={testWafRequest}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="rate">
          <RateLimitRules
            rules={rules}
            onToggle={(id, enabled) =>
              setRules((r) =>
                r.map((x) => (x.id === id ? { ...x, enabled } : x))
              )
            }
            onDelete={(id) => setRules((r) => r.filter((x) => x.id !== id))}
            onSave={(rule) =>
              setRules((r) =>
                rule.id
                  ? r.map((x) =>
                      x.id === rule.id ? { ...x, ...rule, id: x.id } : x
                    )
                  : [...r, { ...rule, id: `rl-${r.length + 1}`, stats: [] }]
              )
            }
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="bots">
          <BotProtection
            settings={bots}
            onChange={setBots}
            histogram={BOT_HISTOGRAM}
            userAgents={BOT_USER_AGENTS}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </MockConsole>
  )
}
