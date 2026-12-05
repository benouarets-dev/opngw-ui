"use client"

import * as React from "react"

import { type ApiKey, ApiKeys } from "@/components/opngw/api-keys"

import { NOW, apiKeys, apiScopes } from "../page-kit"

/** Keys with scopes, last use and expiry; create (shown once) and revoke (type the name). */
export default function ApiKeysDemo() {
  const [keys, setKeys] = React.useState<ApiKey[]>(apiKeys)
  return (
    <ApiKeys
      className="w-full"
      keys={keys}
      scopes={apiScopes}
      now={NOW}
      onCreate={({ name, scopes, expiresInDays }) => {
        const secret = `opngw_live_${name.replace(/\W/g, "").slice(0, 4)}Xk29fQ7mLw81vRt3`
        setKeys((k) => [
          {
            id: secret,
            name,
            prefix: secret.slice(0, 15),
            scopes,
            createdAt: new Date(NOW).toISOString(),
            createdBy: "Mara Lindqvist",
            lastUsedAt: null,
            expiresAt: expiresInDays
              ? new Date(NOW + expiresInDays * 86_400_000).toISOString()
              : null,
          },
          ...k,
        ])
        return secret
      }}
      onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
    />
  )
}
