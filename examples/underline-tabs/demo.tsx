"use client"

import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"

/** Tabs with panels; arrow keys move between tabs, the list scrolls sideways on phones. */
export default function UnderlineTabsDemo() {
  return (
    <UnderlineTabs defaultValue="overview" className="w-full max-w-xl">
      <UnderlineTabsList aria-label="Project">
        <UnderlineTabsTrigger value="overview">Overview</UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="deployments">
          Deployments
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="logs">Logs</UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="settings">Settings</UnderlineTabsTrigger>
      </UnderlineTabsList>
      <UnderlineTabsContent value="overview" className="text-muted-foreground">
        Traffic, errors and the latest deployment at a glance.
      </UnderlineTabsContent>
      <UnderlineTabsContent
        value="deployments"
        className="text-muted-foreground"
      >
        Every build with its commit, author and status.
      </UnderlineTabsContent>
      <UnderlineTabsContent value="logs" className="text-muted-foreground">
        Request and function logs from the last hour.
      </UnderlineTabsContent>
      <UnderlineTabsContent value="settings" className="text-muted-foreground">
        Domains, environment variables and build settings.
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}
