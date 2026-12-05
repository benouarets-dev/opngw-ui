"use client"

import * as React from "react"
import { toast } from "sonner"

import { formatDate } from "@/components/opngw/commerce-format"
import {
  DEFAULT_DISCOUNT,
  type Discount,
  DiscountBuilder,
} from "@/components/opngw/discount-builder"
import { PageHeader } from "@/components/opngw/page-header"
import { StatusBadge } from "@/components/opngw/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  CATALOG,
  COLLECTIONS,
  CURRENCY,
  LOCALE,
  SEGMENTS,
  ShopAdminHeader,
  TODAY,
} from "@/examples/commerce"

const INITIAL: (Discount & { used: number })[] = [
  {
    ...DEFAULT_DISCOUNT,
    code: "WELCOME10",
    value: 10,
    startsAt: "2026-01-01",
    used: 1284,
  },
  {
    ...DEFAULT_DISCOUNT,
    code: "AUTUMN15",
    value: 15,
    appliesTo: "collections",
    targets: ["apparel"],
    startsAt: "2026-11-01",
    endsAt: "2026-11-30",
    used: 212,
  },
  {
    ...DEFAULT_DISCOUNT,
    method: "automatic",
    code: "Free shipping over €75",
    type: "free_shipping",
    minimum: "amount",
    minimumValue: 7500,
    startsAt: "2026-06-01",
    used: 3920,
  },
  {
    ...DEFAULT_DISCOUNT,
    code: "BLACKFRIDAY",
    value: 25,
    startsAt: "2026-11-27",
    endsAt: "2026-11-30",
    used: 0,
  },
]

/**
 * Discounts: the list of codes and automatic discounts with status and usage, and the builder
 * for a new one; saving adds it to the list.
 */
export default function ShopDiscountsBlock() {
  const [discounts, setDiscounts] = React.useState(INITIAL)
  const [editing, setEditing] = React.useState(false)
  return (
    <div className="min-h-svh bg-background">
      <ShopAdminHeader current="discounts" />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <PageHeader title={editing ? "Create discount" : "Discounts"}>
          {!editing && (
            <Button size="sm" onClick={() => setEditing(true)}>
              Create discount
            </Button>
          )}
        </PageHeader>
        {editing ? (
          <DiscountBuilder
            collections={COLLECTIONS.map((c) => ({ id: c.id, label: c.name }))}
            products={CATALOG.map((p) => ({ id: p.id, label: p.name }))}
            segments={SEGMENTS}
            today={TODAY}
            defaultValue={{ ...DEFAULT_DISCOUNT, startsAt: TODAY }}
            onDiscard={() => setEditing(false)}
            onSave={(d) => {
              setDiscounts((all) => [{ ...d, used: 0 }, ...all])
              setEditing(false)
              toast(`${d.code} created`)
            }}
            locale={LOCALE}
            currency={CURRENCY}
          />
        ) : (
          <Card className="gap-0 py-0">
            <ul className="divide-y">
              {discounts.map((d) => {
                const scheduled = d.startsAt > TODAY
                const expired = d.endsAt !== null && d.endsAt < TODAY
                return (
                  <li
                    key={d.code}
                    className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
                  >
                    <span className="min-w-40 font-mono font-medium">
                      {d.code}
                    </span>
                    <StatusBadge
                      tone={
                        expired ? "neutral" : scheduled ? "info" : "success"
                      }
                    >
                      {expired ? "Expired" : scheduled ? "Scheduled" : "Active"}
                    </StatusBadge>
                    <span className="text-muted-foreground">
                      {d.method === "automatic" ? "Automatic" : "Code"} ·{" "}
                      {formatDate(d.startsAt, LOCALE)}
                      {d.endsAt ? ` – ${formatDate(d.endsAt, LOCALE)}` : ""}
                    </span>
                    <span className="ml-auto text-muted-foreground tabular-nums">
                      {d.used.toLocaleString(LOCALE)} used
                    </span>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </main>
    </div>
  )
}
