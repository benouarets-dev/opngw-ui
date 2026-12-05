"use client"

import { ApiKeys } from "@/components/opngw/api-keys"

import { NOW, apiScopes } from "../page-kit"

/** No keys yet: the first-use empty state with the create button. */
export default function ApiKeysEmpty() {
  return (
    <ApiKeys
      className="w-full"
      keys={[]}
      scopes={apiScopes}
      now={NOW}
      onCreate={() => "opngw_live_demoXk29fQ7mLw81vRt3"}
    />
  )
}
