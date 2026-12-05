import { BouncerList } from "@/components/opngw/bouncer-list"

import { COMPONENTS, NOW } from "../security"

/**
 * Stricter health thresholds and no actions, on the server: stale after 30 seconds and offline
 * after 10 minutes, so more components show their stale or offline state.
 */
export default function BouncerListStrictHealth() {
  return (
    <BouncerList
      className="w-full"
      components={COMPONENTS}
      initialNow={NOW}
      staleAfter={30_000}
      offlineAfter={10 * 60_000}
    />
  )
}
