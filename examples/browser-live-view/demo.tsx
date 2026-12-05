"use client"

import * as React from "react"

import { BrowserLiveView } from "@/components/opngw/browser-live-view"
import { createMockLiveView } from "./mock"

/**
 * An interactive Live View against an in-browser mock session: click "Add to cart", type or paste
 * a coupon code (Enter applies it), scroll, follow the link, go back and forward, open and close
 * tabs and switch the device. Press Esc twice to release the keyboard.
 */
export default function BrowserLiveViewDemo() {
  const [mock] = React.useState(() => createMockLiveView())
  return (
    <BrowserLiveView
      url="wss://control.example/api/v1/tenants/acme/applications/shop/environments/production/browser/sessions/4f1c2a9e/live?target=T01&mode=interactive"
      mode="interactive"
      transport={mock.transport}
      className="w-full"
    />
  )
}
