"use client"

import * as React from "react"

import { WebsiteSwitcher } from "@/components/opngw/website-switcher"

import { mockFavicon, SITES } from "../analytics"

/** The site list with favicons and current visitors. */
export default function WebsiteSwitcherDemo() {
  const [site, setSite] = React.useState(SITES[0].id)
  return (
    <WebsiteSwitcher
      sites={SITES}
      value={site}
      onValueChange={setSite}
      favicon={mockFavicon}
      onAdd={() => {}}
    />
  )
}
