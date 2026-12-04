"use client"

import { CheckCircle2Icon, LifeBuoyIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { PageHeader } from "@/components/opngw/page-header"
import { SiteHeader } from "@/components/opngw/site-header"
import { TicketForm } from "@/components/opngw/ticket-form"
import { Card, CardContent } from "@/components/ui/card"

import { MockLink } from "./mock"

/** The public request form of a help desk; submitting shows the confirmation with the number. */
export default function TicketRequestBlock() {
  const [number, setNumber] = React.useState<string | null>(null)
  const submit = async (): Promise<FormState> => {
    await new Promise((r) => setTimeout(r, 600))
    setNumber("#1043")
    return { ok: true }
  }
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <LifeBuoyIcon className="size-5" /> Help desk
          </>
        }
        nav={[
          { href: "/new", label: "New request", current: true },
          { href: "/inbox", label: "Inbox" },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
        <PageHeader
          title="How can we help?"
          description="Tell us what happened. We answer urgent requests within 30 minutes."
        />
        <Card>
          <CardContent>
            {number ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <CheckCircle2Icon className="size-8 text-success" />
                <p className="text-lg font-medium">Request {number} received</p>
                <p className="text-sm text-muted-foreground">
                  Keep the link of the next page to follow the answers.
                </p>
              </div>
            ) : (
              <TicketForm
                submit={submit}
                categories={[
                  { value: "orders", label: "Orders and payment" },
                  { value: "account", label: "Account and login" },
                  { value: "bug", label: "Something is broken" },
                  { value: "other", label: "Something else" },
                ]}
              />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
