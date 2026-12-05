import { WafRules } from "@/components/opngw/waf-rules"

import { VIRTUAL_PATCHES, WAF_RULE_SETS } from "../security"

/**
 * An overview for auditors, on the server: rule sets and virtual patches without exclusions, the
 * request inspector or the test tool, and no callbacks, so modes and switches cannot change.
 */
export default function WafRulesReadOnly() {
  return (
    <WafRules
      className="w-full"
      ruleSets={WAF_RULE_SETS}
      patches={VIRTUAL_PATCHES}
    />
  )
}
