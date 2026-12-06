import { ApiKeys } from "@/components/opngw/api-keys"
import { createApiKey, done } from "@/examples/server-actions"

import { NOW, apiKeys, apiScopes } from "../page-kit"

/**
 * Server-first: a Server Component page passes the keys it loaded and two Server Actions.
 * `createAction` gets `name`, `scopes` and `expiresInDays` and returns the one-time `secret`
 * (shown once in the dialog; an empty name comes back as a field error); `revokeAction` gets `id`
 * after the type-to-confirm dialog. The actions revalidate the page, so the list updates.
 */
export default function ApiKeysServer() {
  return (
    <ApiKeys
      className="w-full"
      keys={apiKeys}
      scopes={apiScopes}
      now={NOW}
      createAction={createApiKey}
      revokeAction={done}
    />
  )
}
