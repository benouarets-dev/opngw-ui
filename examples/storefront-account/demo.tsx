"use client"

import * as React from "react"

import { CardInput } from "@/components/opngw/card-input"
import {
  AccountAddresses,
  AccountLayout,
  AccountOrders,
  AccountPaymentMethods,
  AccountSubscriptions,
  type AccountSection,
} from "@/components/opngw/storefront-account"
import { Button } from "@/components/ui/button"
import {
  ACCOUNT_ORDERS,
  COUNTRIES,
  CURRENCY,
  INTERVALS,
  LOCALE,
  SAVED_ADDRESSES,
  SAVED_PAYMENTS,
  SUBSCRIPTIONS,
  TODAY,
} from "@/examples/storefront"

/** A customer account with orders, subscriptions, addresses and payment methods in a sidebar. */
export default function StorefrontAccountDemo({
  layout = "sidebar",
}: {
  layout?: "sidebar" | "tabs"
}) {
  const [section, setSection] = React.useState<AccountSection>("orders")
  const [addresses, setAddresses] = React.useState(SAVED_ADDRESSES)
  const [payments, setPayments] = React.useState(SAVED_PAYMENTS)
  const [subs, setSubs] = React.useState(SUBSCRIPTIONS)
  const patch = (id: string, p: Partial<(typeof subs)[number]>) =>
    setSubs((l) => l.map((s) => (s.id === id ? { ...s, ...p } : s)))
  return (
    <AccountLayout
      className="w-full"
      name="Avery"
      layout={layout}
      section={section}
      onSectionChange={setSection}
      onSignOut={() => undefined}
    >
      {section === "orders" && (
        <AccountOrders
          orders={ACCOUNT_ORDERS}
          onView={() => undefined}
          onTrack={() => undefined}
          onReorder={() => undefined}
          locale={LOCALE}
          currency={CURRENCY}
        />
      )}
      {section === "subscriptions" && (
        <AccountSubscriptions
          subscriptions={subs}
          intervals={INTERVALS}
          onIntervalChange={(id, interval) => patch(id, { interval })}
          onPause={(id) => patch(id, { status: "paused" })}
          onResume={(id) => patch(id, { status: "active" })}
          onSkip={(id) => patch(id, { skipped: true })}
          onCancel={(id) => patch(id, { status: "cancelled" })}
          locale={LOCALE}
          currency={CURRENCY}
        />
      )}
      {section === "addresses" && (
        <AccountAddresses
          addresses={addresses}
          countries={COUNTRIES}
          onSave={(a) =>
            setAddresses((l) =>
              a.id
                ? l.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id } : x))
                : [...l, { ...a, id: `a${l.length + 1}` }]
            )
          }
          onDelete={(id) => setAddresses((l) => l.filter((x) => x.id !== id))}
          onSetDefault={(id) =>
            setAddresses((l) =>
              l.map((x) => ({ ...x, isDefault: x.id === id }))
            )
          }
        />
      )}
      {section === "payments" && (
        <AccountPaymentMethods
          methods={payments}
          today={TODAY}
          onRemove={(id) => setPayments((l) => l.filter((x) => x.id !== id))}
          onSetDefault={(id) =>
            setPayments((l) => l.map((x) => ({ ...x, isDefault: x.id === id })))
          }
          addForm={(close) => (
            <div className="flex flex-col gap-4">
              <CardInput withName now={new Date(`${TODAY}T00:00:00Z`)} />
              <Button
                onClick={() => {
                  setPayments((l) => [
                    ...l,
                    {
                      id: `pm${l.length + 1}`,
                      brand: "Visa",
                      last4: "1881",
                      expMonth: 4,
                      expYear: 2030,
                    },
                  ])
                  close()
                }}
              >
                Save card
              </Button>
            </div>
          )}
        />
      )}
    </AccountLayout>
  )
}
