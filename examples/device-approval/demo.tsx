"use client"

import { DeviceApproval } from "@/components/opngw/device-approval"
import { save } from "@/examples/action-form/actions"

export default function DeviceApprovalDemo() {
  return (
    <DeviceApproval
      code="WDJB-MJHT"
      client="opngw command line tool"
      access="Use the console's functions with your rights (applications, configuration, registry), but not your passkeys, tokens or sessions."
      requested="Jan 15, 2026, 11:58 AM"
      expires="Jan 15, 2026, 12:13 PM"
      approve={save}
      deny={save}
    />
  )
}
