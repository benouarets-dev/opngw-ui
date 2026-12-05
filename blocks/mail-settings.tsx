"use client"

import { SettingsIcon } from "lucide-react"

import { SettingsSection } from "@/examples/groupware-apps"

/**
 * A mail account's settings, Stalwart-style: signatures, filters as Sieve (rule builder and
 * code), vacation responder, addresses (aliases, send-as) and forwarding, security (two-factor,
 * app passwords, sessions, S/MIME and OpenPGP keys), spam (score report, allow and block
 * lists), sharing (folder, calendar and address book ACLs), storage, and client setup.
 */
export default function MailSettingsBlock() {
  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        <SettingsIcon className="size-5" /> Mail settings
      </header>
      <SettingsSection className="min-h-0 flex-1" />
    </div>
  )
}
