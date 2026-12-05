"use client"

import * as React from "react"

import {
  SiteSettings,
  type SiteSettingsValue,
} from "@/components/opngw/site-settings"

import { SITE_SETTINGS } from "../analytics"

/**
 * The settings without the owner's actions: no proxy example, share link regeneration,
 * invitations or deletion, private sharing and a 90-day retention.
 */
export default function SiteSettingsViewer() {
  const [value, setValue] = React.useState<SiteSettingsValue>({
    ...SITE_SETTINGS,
    domain: "docs.acme.dev",
    publicShare: false,
    retentionDays: 90,
    excludedIps: [],
  })
  return (
    <SiteSettings
      className="w-full"
      value={value}
      onChange={setValue}
      siteId="acme-docs"
      scriptUrl="https://analytics.acme.dev/script.js"
    />
  )
}
