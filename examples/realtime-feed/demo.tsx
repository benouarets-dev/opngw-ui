"use client"

import { RealtimeFeed } from "@/components/opngw/realtime-feed"

import {
  mockFavicon,
  NOW,
  REALTIME_VISITS,
  realtimeClock,
  subscribeRealtime,
} from "../analytics"

/** Live, anonymous hits from a simulated stream: current visitors, pageviews per minute, active pages. */
export default function RealtimeFeedDemo() {
  return (
    <RealtimeFeed
      className="w-full"
      visits={REALTIME_VISITS}
      subscribe={subscribeRealtime}
      now={NOW}
      clock={realtimeClock}
      favicon={mockFavicon}
    />
  )
}
