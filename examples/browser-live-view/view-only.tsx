"use client"

import * as React from "react"

import { BrowserLiveView } from "@/components/opngw/browser-live-view"
import { createMockLiveView } from "./mock"

/**
 * Watching only (`mode="view"`, `apps:read`): no input reaches the page, the address is plain
 * text, tabs can still be switched, and the badge says "View only". After 5 s without a change
 * the stale badge appears, since Chromium sends frames only when the page changes.
 */
export default function BrowserLiveViewViewOnly() {
  const [mock] = React.useState(() => createMockLiveView())
  return (
    <BrowserLiveView
      url="wss://control.example/api/v1/tenants/acme/applications/shop/environments/production/browser/sessions/4f1c2a9e/live?target=T01&mode=view"
      mode="view"
      transport={mock.transport}
      className="w-full"
    />
  )
}
