"use client"

import * as React from "react"

import { AnnouncementBanner } from "@/components/opngw/announcement"
import { Button } from "@/components/ui/button"

/** A dismissible banner with a link; it can be brought back. */
export default function AnnouncementDemo() {
  const [shown, setShown] = React.useState(true)
  return (
    <div className="w-full overflow-hidden rounded-xl border">
      {shown ? (
        <AnnouncementBanner
          href="#changelog"
          tone="gradient"
          onDismiss={() => setShown(false)}
        >
          <b>opngw 0.2</b> is out: dashboards pro, status pages and product
          tours.
        </AnnouncementBanner>
      ) : (
        <div className="p-3">
          <Button size="sm" variant="outline" onClick={() => setShown(true)}>
            Show the banner again
          </Button>
        </div>
      )}
      <div className="h-24 bg-muted/30" />
    </div>
  )
}
