"use client"

import { ActivityIcon } from "lucide-react"

import { StatusPage } from "@/components/opngw/status-page"
import {
  NOW,
  incidents,
  maintenances,
  statusComponents,
} from "@/examples/page-kit"

/**
 * A public status page (status.acme.dev): the overall state, scheduled maintenance, the active
 * incident with its updates, five components with 90 days of uptime, past incidents and email
 * subscriptions.
 */
export default function PageStatusBlock() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <span className="flex items-center gap-2 font-semibold">
            <ActivityIcon className="size-5 text-primary" aria-hidden />
            Acme status
          </span>
          <a
            href="#"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            acme.dev
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <StatusPage
          components={statusComponents}
          incidents={incidents}
          maintenances={maintenances}
          updatedAt={new Date(NOW).toISOString()}
          onSubscribe={() => new Promise((r) => setTimeout(r, 400))}
        />
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Powered by opngw
      </footer>
    </div>
  )
}
