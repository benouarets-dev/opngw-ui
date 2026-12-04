"use client"

import { DeviceApproval } from "@/components/opngw/device-approval"
import { PageHeader } from "@/components/opngw/page-header"
import { save } from "@/examples/action-form/actions"

import { MockConsole } from "./mock"

/** The console's /device page: `opngw login` asks for access, the signed-in person approves or denies it. */
export default function CliDeviceApprovalBlock() {
  return (
    <MockConsole pathname="/device">
      <PageHeader
        title="Approve a sign-in"
        description="A command line tool asks to act in your name. Approve only if you started it and the code matches."
      />
      <DeviceApproval
        code="WDJB-MJHT"
        client="opngw command line tool"
        access="Use the console's functions with your rights (applications, configuration, registry), but not your passkeys, tokens or sessions."
        requested="Jan 15, 2026, 11:58 AM"
        expires="Jan 15, 2026, 12:13 PM"
        approve={save}
        deny={save}
      />
    </MockConsole>
  )
}
