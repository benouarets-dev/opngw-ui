"use client"

import { Changelog } from "@/components/opngw/changelog"

/** Entries with screenshots (here a placeholder) and area tags. */
export default function ChangelogWithMedia() {
  return (
    <Changelog
      className="w-full"
      searchable={false}
      entries={[
        {
          id: "a",
          date: "2026-12-02",
          version: "0.2.0",
          title: "Status pages",
          body: "Publish a status page for your applications with uptime history.",
          tags: ["feature", "status"],
          media: (
            <div className="flex aspect-[3/1] items-center justify-center bg-[linear-gradient(135deg,color-mix(in_oklab,var(--chart-3)_25%,transparent),transparent)] text-sm text-muted-foreground">
              Screenshot
            </div>
          ),
        },
        {
          id: "b",
          date: "2026-11-20",
          title: "Fixed a race in the build cache",
          body: "Parallel builds of the same commit no longer share a corrupted layer.",
          tags: ["fix", "builds"],
        },
      ]}
    />
  )
}
