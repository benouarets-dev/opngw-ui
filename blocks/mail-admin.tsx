"use client"

import { ServerCogIcon } from "lucide-react"

import { AdminSection } from "@/examples/groupware-apps"

/**
 * The mail server's admin: domains with their DNS checklist (MX, SPF, DKIM, DMARC, MTA-STS,
 * TLS-RPT), accounts, groups and lists, the outbound queue (retry, cancel), DMARC aggregate and
 * TLS-RPT reports with charts, the delivery log and the spam filter settings.
 */
export default function MailAdminBlock() {
  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        <ServerCogIcon className="size-5" /> Mail admin
      </header>
      <AdminSection className="min-h-0 flex-1" />
    </div>
  )
}
