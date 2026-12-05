"use client"

import * as React from "react"

import {
  MailClientSetup,
  MailForwarding,
  MailQuota,
  MailboxSharing,
} from "@/components/opngw/mail-account"
import {
  gwEndpoints,
  gwSharedResources,
  gwSharedWithMe,
} from "@/examples/groupware"

/** Quota, sharing with ACLs, forwarding and the client setup with copy buttons. */
export default function MailAccountDemo() {
  const [resources, setResources] = React.useState(gwSharedResources)
  const [forwarding, setForwarding] = React.useState({
    enabled: true,
    to: ["ada@brandt.example"],
    keepCopy: true,
  })
  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <MailQuota
        used={3.4e9}
        limit={10e9}
        parts={{ mail: 2.6e9, files: 0.7e9, calendars: 0.1e9 }}
        locale="en-GB"
      />
      <MailboxSharing
        resources={resources}
        onChange={setResources}
        sharedWithMe={gwSharedWithMe}
      />
      <MailForwarding value={forwarding} onChange={setForwarding} />
      <MailClientSetup username="ada@opngw.com" endpoints={gwEndpoints} />
    </div>
  )
}
