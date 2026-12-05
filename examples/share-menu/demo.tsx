"use client"

import { ShareMenu } from "@/components/opngw/share-menu"

/** The share menu: copy link, Markdown, embed and id, email and the system sheet. */
export default function ShareMenuDemo() {
  return (
    <ShareMenu
      url="https://console.opngw.com/acme/dashboards/saas"
      title="SaaS metrics"
      id="dash_7k2p"
      embed='<iframe src="https://console.opngw.com/embed/dash_7k2p" width="800" height="600"></iframe>'
    />
  )
}
