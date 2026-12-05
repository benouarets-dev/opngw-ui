"use client"

import { Changelog } from "@/components/opngw/changelog"

import { changelog } from "../page-kit"

/** A changelog timeline with tag filters, search and a subscribe link. */
export default function ChangelogDemo() {
  return (
    <Changelog
      className="w-full"
      entries={changelog}
      tags={["feature", "improvement", "fix", "breaking"]}
      subscribeHref="#rss"
    />
  )
}
