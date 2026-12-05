"use client"

import * as React from "react"

import {
  SiteSettings,
  type SiteSettingsValue,
} from "@/components/opngw/site-settings"

import { PROXY_EXAMPLE, SITE_SETTINGS } from "../analytics"

/** Domain, time zone, public share link, team, exclusions, retention and the tracking code. */
export default function SiteSettingsDemo() {
  const [value, setValue] = React.useState<SiteSettingsValue>(SITE_SETTINGS)
  return (
    <SiteSettings
      className="w-full"
      value={value}
      onChange={setValue}
      siteId="acme-cloud"
      scriptUrl="https://analytics.acme.dev/script.js"
      proxyExample={PROXY_EXAMPLE}
      onRegenerateShareUrl={() =>
        setValue((v) => ({
          ...v,
          shareUrl: `https://analytics.acme.dev/share/${Math.random().toString(36).slice(2, 12)}`,
        }))
      }
      onInvite={(email, role) =>
        setValue((v) => ({
          ...v,
          team: [
            ...v.team,
            { id: email, name: email.split("@")[0], email, role },
          ],
        }))
      }
      onDelete={() => {}}
    />
  )
}
