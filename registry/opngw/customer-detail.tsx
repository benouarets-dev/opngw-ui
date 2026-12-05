"use client"

import {
  MailIcon,
  PhoneIcon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  formatDate,
  formatMoney,
  formatNumber,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import {
  CONSENT_LABELS,
  ConsentBadge,
  type ConsentState,
  type CustomerSegment,
  type ShopCustomer,
} from "@/components/opngw/customer-list"
import { AddressLines } from "@/components/opngw/order-detail"
import { type Order, OrderList } from "@/components/opngw/order-list"
import { TagInput } from "@/components/opngw/tag-input"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the customer detail. */
export interface CustomerDetailLabels {
  /** Customer since `{date}`. */
  since: string
  totalSpent: string
  orders: string
  averageOrder: string
  predictedLtv: string
  lastOrder: string
  recentOrders: string
  contact: string
  addresses: string
  /** Shown while the customer has no address. */
  noAddresses: string
  defaultAddress: string
  makeDefault: string
  removeAddress: string
  addAddress: string
  marketing: string
  emailMarketing: string
  smsMarketing: string
  /** Updated `{date}`. */
  consentUpdated: string
  segments: string
  tags: string
  notes: string
  saveNote: string
  taxExempt: string
  noOrders: string
  name: string
  line1: string
  postalCode: string
  city: string
  country: string
  save: string
  cancel: string
  consent: Record<ConsentState, string>
}

export const CUSTOMER_DETAIL_LABELS: CustomerDetailLabels = {
  since: "Customer since {date}",
  totalSpent: "Amount spent",
  orders: "Orders",
  averageOrder: "Average order value",
  predictedLtv: "Predicted lifetime value",
  lastOrder: "Last order",
  recentOrders: "Orders",
  contact: "Contact",
  addresses: "Addresses",
  noAddresses: "No addresses yet.",
  defaultAddress: "Default",
  makeDefault: "Make default",
  removeAddress: "Remove address",
  addAddress: "Add address",
  marketing: "Marketing",
  emailMarketing: "E-mail",
  smsMarketing: "SMS",
  consentUpdated: "Updated {date}",
  segments: "Segments",
  tags: "Tags",
  notes: "Notes",
  saveNote: "Save note",
  taxExempt: "Collect no tax",
  noOrders: "No orders yet.",
  name: "Name",
  line1: "Street and number",
  postalCode: "Postal code",
  city: "City",
  country: "Country",
  save: "Save",
  cancel: "Cancel",
  consent: CONSENT_LABELS,
}

/**
 * One customer of a shop: KPIs (amount spent, orders, average order value, a predicted lifetime
 * value), the customer's orders, contact, addresses with a default and an add form, marketing
 * consent for e-mail and SMS with the time of the last change, segments, tags, a tax exemption
 * and notes. Keeps its own copy seeded from `customer` and reports each change via `onChange`.
 */
export function CustomerDetail({
  customer: initial,
  orders = [],
  segments = [],
  predictedLtv,
  onChange,
  orderHref,
  now = () => new Date().toISOString(),
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  /** The customer; the component keeps its own copy for edits. */
  customer: ShopCustomer
  /** The customer's orders, newest first. */
  orders?: Order[]
  /** Segments to name the customer's segment ids. */
  segments?: CustomerSegment[]
  /** A forecast of the lifetime value in cents, e.g. from a model. */
  predictedLtv?: number
  /** Every edit (tags, note, consent, addresses) with the whole updated customer. */
  onChange?: (customer: ShopCustomer) => void
  /** A link per order in the orders card. */
  orderHref?: (order: Order) => string
  /** The current time as ISO text, stamped on new notes and consent changes. */
  now?: () => string
  labels?: Partial<CustomerDetailLabels>
  className?: string
}) {
  const labels = { ...CUSTOMER_DETAIL_LABELS, ...custom }
  const [c, setC] = React.useState(initial)
  const [adding, setAdding] = React.useState(false)
  const seq = React.useRef(1)
  const money = { locale, currency }
  const update = (patch: Partial<ShopCustomer>) => {
    const next = { ...c, ...patch }
    setC(next)
    onChange?.(next)
  }
  const aov = c.ordersCount ? Math.round(c.totalSpent / c.ordersCount) : 0
  const kpis: [string, string][] = [
    [labels.totalSpent, formatMoney(c.totalSpent, money)],
    [labels.orders, formatNumber(c.ordersCount, locale)],
    [labels.averageOrder, formatMoney(aov, money)],
    predictedLtv !== undefined
      ? [labels.predictedLtv, formatMoney(predictedLtv, money)]
      : [
          labels.lastOrder,
          c.lastOrderAt ? formatDate(c.lastOrderAt, locale) : "—",
        ],
  ]
  const segmentNames = segments.filter((s) => c.segments.includes(s.id))

  const consentSwitch = (channel: "email" | "sms", label: string) => (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm">
        <Switch
          aria-label={label}
          checked={c.marketing[channel] === "subscribed"}
          onCheckedChange={(on) =>
            update({
              marketing: {
                ...c.marketing,
                [channel]: on ? "subscribed" : "unsubscribed",
                updatedAt: now(),
              },
            })
          }
        />
        {label}
      </span>
      <ConsentBadge state={c.marketing[channel]} labels={labels.consent} />
    </div>
  )

  return (
    <div
      data-slot="customer-detail"
      className={cn("@container/customer flex flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-center gap-3">
        <UserAvatar
          name={c.name}
          email={c.email}
          className="size-12 text-base"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">{c.name}</h2>
          <p className="text-sm text-muted-foreground">
            {c.location ? `${c.location} · ` : ""}
            {labels.since.replace("{date}", formatDate(c.createdAt, locale))}
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {segmentNames.map((s) => (
            <Badge key={s.id} variant="secondary">
              {s.label}
            </Badge>
          ))}
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 @2xl/customer:grid-cols-4">
        {kpis.map(([label, value]) => (
          <Card key={label} size="sm" className="gap-1 px-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid gap-4 @3xl/customer:grid-cols-[1fr_18rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {orders.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              {labels.noOrders}
            </Card>
          ) : (
            <OrderList
              orders={orders}
              compact
              pageSize={5}
              hrefFor={orderHref}
              {...money}
            />
          )}
          <Card>
            <CardHeader>
              <CardTitle>{labels.notes}</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  update({
                    note: String(
                      new FormData(e.currentTarget).get("note") ?? ""
                    ),
                  })
                }}
              >
                <Textarea
                  name="note"
                  aria-label={labels.notes}
                  defaultValue={c.note}
                  rows={3}
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  className="self-end"
                >
                  {labels.saveNote}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <aside className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.contact}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <a
                href={`mailto:${c.email}`}
                className="flex items-center gap-1.5 break-all text-primary hover:underline"
              >
                <MailIcon aria-hidden className="size-3.5 shrink-0" /> {c.email}
              </a>
              {c.phone && (
                <p className="flex items-center gap-1.5">
                  <PhoneIcon
                    aria-hidden
                    className="size-3.5 text-muted-foreground"
                  />{" "}
                  {c.phone}
                </p>
              )}
              <label className="mt-2 flex items-center gap-2">
                <Switch
                  checked={!!c.taxExempt}
                  onCheckedChange={(taxExempt) => update({ taxExempt })}
                />
                {labels.taxExempt}
              </label>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.marketing}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {consentSwitch("email", labels.emailMarketing)}
              {consentSwitch("sms", labels.smsMarketing)}
              {c.marketing.updatedAt && (
                <p className="text-xs text-muted-foreground">
                  {labels.consentUpdated.replace(
                    "{date}",
                    formatDate(c.marketing.updatedAt, locale)
                  )}
                </p>
              )}
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.addresses}</CardTitle>
              <CardAction>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => setAdding(true)}
                >
                  <PlusIcon />
                  <span className="sr-only">{labels.addAddress}</span>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {c.addresses.length === 0 && !adding && (
                <p className="text-sm text-muted-foreground">
                  {labels.noAddresses}
                </p>
              )}
              {c.addresses.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start gap-2 rounded-lg border p-2"
                >
                  <div className="flex-1">
                    {a.default && (
                      <Badge variant="secondary" className="mb-1">
                        {labels.defaultAddress}
                      </Badge>
                    )}
                    <AddressLines address={a} />
                  </div>
                  <div className="flex flex-col">
                    {!a.default && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() =>
                          update({
                            addresses: c.addresses.map((x) => ({
                              ...x,
                              default: x.id === a.id,
                            })),
                          })
                        }
                      >
                        <StarIcon />
                        <span className="sr-only">{labels.makeDefault}</span>
                      </Button>
                    )}
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() =>
                        update({
                          addresses: c.addresses.filter((x) => x.id !== a.id),
                        })
                      }
                    >
                      <Trash2Icon />
                      <span className="sr-only">{labels.removeAddress}</span>
                    </Button>
                  </div>
                </div>
              ))}
              {adding && (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const d = new FormData(e.currentTarget)
                    const get = (k: string) => String(d.get(k) ?? "").trim()
                    update({
                      addresses: [
                        ...c.addresses,
                        {
                          id: `addr-new-${seq.current++}`,
                          name: get("name") || c.name,
                          line1: get("line1"),
                          postalCode: get("postalCode"),
                          city: get("city"),
                          country: get("country"),
                          default: c.addresses.length === 0,
                        },
                      ],
                    })
                    setAdding(false)
                  }}
                >
                  <Input
                    name="name"
                    aria-label={labels.name}
                    placeholder={labels.name}
                    defaultValue={c.name}
                  />
                  <Input
                    name="line1"
                    required
                    aria-label={labels.line1}
                    placeholder={labels.line1}
                  />
                  <div className="grid grid-cols-[6rem_1fr] gap-2">
                    <Input
                      name="postalCode"
                      required
                      aria-label={labels.postalCode}
                      placeholder={labels.postalCode}
                    />
                    <Input
                      name="city"
                      required
                      aria-label={labels.city}
                      placeholder={labels.city}
                    />
                  </div>
                  <Input
                    name="country"
                    required
                    aria-label={labels.country}
                    placeholder={labels.country}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setAdding(false)}
                    >
                      {labels.cancel}
                    </Button>
                    <Button type="submit" size="sm">
                      {labels.save}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle>{labels.tags}</CardTitle>
            </CardHeader>
            <CardContent>
              <TagInput
                label={labels.tags}
                defaultValue={c.tags}
                onChange={(tags) => update({ tags })}
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
