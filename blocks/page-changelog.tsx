"use client"

import * as React from "react"

import {
  AnnouncementBanner,
  WhatsNewDialog,
} from "@/components/opngw/announcement"
import { Changelog } from "@/components/opngw/changelog"
import { FeedbackWidget } from "@/components/opngw/feedback-widget"
import { ShareMenu } from "@/components/opngw/share-menu"
import { Button } from "@/components/ui/button"
import { changelog } from "@/examples/page-kit"

/**
 * A public changelog: a release banner, the timeline with tag filters and search, a share menu,
 * the what's-new dialog the console shows after an update, and a feedback widget.
 */
export default function PageChangelogBlock() {
  const [open, setOpen] = React.useState(false)
  const [banner, setBanner] = React.useState(true)
  return (
    <div className="min-h-svh bg-background">
      {banner && (
        <AnnouncementBanner
          tone="primary"
          onDismiss={() => setBanner(false)}
          href="#c1"
        >
          opngw 0.2.0 is out.
        </AnnouncementBanner>
      )}
      <main className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold tracking-tight">Changelog</h1>
            <p className="text-muted-foreground">
              New features, improvements and fixes in opngw.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(true)}>
              What&apos;s new
            </Button>
            <ShareMenu
              url="https://opngw.com/changelog"
              title="opngw changelog"
            />
          </div>
        </div>
        <Changelog
          entries={changelog}
          tags={["feature", "improvement", "fix", "breaking"]}
          subscribeHref="#rss"
        />
        <FeedbackWidget
          className="max-w-md"
          scale="thumbs"
          title="Was this changelog useful?"
          onSubmit={() => {}}
        />
      </main>
      <WhatsNewDialog
        open={open}
        onOpenChange={setOpen}
        items={changelog.slice(0, 3).map((c) => ({
          id: c.id,
          title: c.title,
          description: c.body,
          date: c.date,
          tag: c.version ? `v${c.version}` : undefined,
        }))}
      />
    </div>
  )
}
