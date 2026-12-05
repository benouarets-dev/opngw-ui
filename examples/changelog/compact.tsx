"use client"

import { Changelog } from "@/components/opngw/changelog"

import { changelog } from "../page-kit"

/** The compact list for a side panel, pre-filtered to features. */
export default function ChangelogCompact() {
  return (
    <Changelog
      className="w-full max-w-sm"
      variant="compact"
      searchable={false}
      defaultSelected={["feature"]}
      tags={["feature", "fix"]}
      entries={changelog}
    />
  )
}
