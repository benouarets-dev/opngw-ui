"use client"

import * as React from "react"

import { CardInput } from "@/components/opngw/card-input"
import { OrderTracking } from "@/components/opngw/order-tracking"
import {
  AccountAddresses,
  AccountLayout,
  AccountOrders,
  AccountPaymentMethods,
  AccountSubscriptions,
  type AccountSection,
} from "@/components/opngw/storefront-account"
import { Wishlist } from "@/components/opngw/wishlist"
import { Button } from "@/components/ui/button"
import { img } from "@/examples/commerce"
import {
  ACCOUNT_ORDERS,
  COUNTRIES,
  CURRENCY,
  INTERVALS,
  LOCALE,
  SAVED_ADDRESSES,
  SAVED_PAYMENTS,
  SHIPMENT,
  StoreShell,
  SUBSCRIPTIONS,
  TODAY,
  useDemoCart,
} from "@/examples/storefront"

/**
 * The customer account of the shop: orders with tracking and Buy again, subscriptions (pause,
 * skip, frequency, cancel with reason), saved addresses with a form, payment methods (expired
 * flagged, add a card) and the wishlist under the orders.
 */
export default function StoreAccountBlock() {
  const cart = useDemoCart([])
  const [open, setOpen] = React.useState(false)
  const [section, setSection] = React.useState<AccountSection>("orders")
  const [tracking, setTracking] = React.useState(false)
  const [addresses, setAddresses] = React.useState(SAVED_ADDRESSES)
  const [payments, setPayments] = React.useState(SAVED_PAYMENTS)
  const [subs, setSubs] = React.useState(SUBSCRIPTIONS)
  const [wish, setWish] = React.useState([
    {
      id: "p7",
      name: "Rain jacket",
      href: "#",
      image: img("rain-jacket"),
      price: 18900,
      variant: "M",
    },
    {
      id: "p6",
      name: "Trail sneaker",
      href: "#",
      image: img("trail-sneaker"),
      price: 12900,
      savedPrice: 14900,
    },
  ])
  const patch = (id: string, p: Partial<(typeof subs)[number]>) =>
    setSubs((l) => l.map((s) => (s.id === id ? { ...s, ...p } : s)))
  return (
    <StoreShell
      current="account"
      cart={cart}
      cartOpen={open}
      onCartOpenChange={setOpen}
    >
      <AccountLayout
        name="Avery"
        section={section}
        onSectionChange={(s) => {
          setSection(s)
          setTracking(false)
        }}
        onSignOut={() => undefined}
      >
        {section === "orders" &&
          (tracking ? (
            <div className="flex flex-col gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() => setTracking(false)}
              >
                ‹ All orders
              </Button>
              <OrderTracking shipment={SHIPMENT} locale={LOCALE} />
            </div>
          ) : (
            <div className="flex flex-col gap-10">
              <AccountOrders
                orders={ACCOUNT_ORDERS}
                onView={() => setTracking(true)}
                onTrack={() => setTracking(true)}
                onReorder={() => {
                  cart.add("p10")
                  setOpen(true)
                }}
                locale={LOCALE}
                currency={CURRENCY}
              />
              <Wishlist
                layout="list"
                items={wish}
                onRemove={(id) => setWish((l) => l.filter((x) => x.id !== id))}
                onMoveToCart={(id) => {
                  cart.add(id)
                  setWish((l) => l.filter((x) => x.id !== id))
                  setOpen(true)
                }}
                locale={LOCALE}
                currency={CURRENCY}
              />
            </div>
          ))}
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
              setPayments((l) =>
                l.map((x) => ({ ...x, isDefault: x.id === id }))
              )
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
    </StoreShell>
  )
}
