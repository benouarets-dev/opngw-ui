import { BlocklistManager } from "@/components/opngw/blocklist-manager"

import { BLOCKLISTS, NOW } from "../security"

/**
 * Only subscribed blocklists, read-only on the server: without custom lists or allowlists their
 * tabs stay empty, and without `onToggleSubscription` the switches are disabled.
 */
export default function BlocklistManagerSubscriptionsOnly() {
  return (
    <BlocklistManager
      className="w-full"
      subscriptions={BLOCKLISTS}
      initialNow={NOW}
    />
  )
}
