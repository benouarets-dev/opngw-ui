"use client"

import * as React from "react"

import {
  SettingsLayout,
  SettingsSection,
} from "@/components/opngw/settings-layout"
import { SettingsRows } from "@/components/opngw/settings-rows"
import { Switch } from "@/components/ui/switch"

/** `variant="tabs"`: the sections in a row above the content, with SettingsRows inside. */
export default function SettingsLayoutTabs() {
  const [active, setActive] = React.useState("notifications")
  return (
    <SettingsLayout
      className="w-full"
      variant="tabs"
      active={active}
      onSelect={setActive}
      items={[
        { id: "profile", label: "Profile" },
        { id: "notifications", label: "Notifications" },
        { id: "security", label: "Security" },
        { id: "tokens", label: "Tokens" },
      ]}
    >
      {active === "notifications" ? (
        <SettingsRows
          title="Email notifications"
          rows={[
            {
              label: "Failed deployments",
              control: (
                <Switch defaultChecked aria-label="Failed deployments" />
              ),
            },
            {
              label: "Usage alerts",
              description: "At 80 % and 100 % of a quota",
              control: <Switch defaultChecked aria-label="Usage alerts" />,
            },
            {
              label: "Product news",
              control: <Switch aria-label="Product news" />,
            },
          ]}
        />
      ) : (
        <SettingsSection title={active[0].toUpperCase() + active.slice(1)}>
          <p className="text-sm text-muted-foreground">Content of {active}.</p>
        </SettingsSection>
      )}
    </SettingsLayout>
  )
}
