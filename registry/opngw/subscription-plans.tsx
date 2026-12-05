"use client"

import { PencilIcon, PlusIcon, RepeatIcon, Trash2Icon } from "lucide-react"
import * as React from "react"

import {
  formatMoney,
  formatNumber,
  type MoneyFormat,
  useControlled,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export type BillingInterval = "day" | "week" | "month" | "year"

/** A selling plan: how often a subscription bills, the trial and the price rule. */
export interface SubscriptionPlan {
  id: string
  name: string
  interval: BillingInterval
  intervalCount: number
  /** Free days before the first charge. */
  trialDays: number
  /** `percent_off` the product price, or a `fixed` price in cents. */
  pricing: { type: "percent_off" | "fixed"; value: number }
  /** Charges before it ends; `null` until cancelled. */
  billingCycles: number | null
  active: boolean
  /** e.g. how many subscribers. */
  subscribers?: number
}

/** The texts of the subscription plans. */
export interface SubscriptionPlansLabels {
  title: string
  description: string
  add: string
  edit: string
  remove: string
  name: string
  every: string
  intervals: Record<BillingInterval, [string, string]>
  trial: string
  trialDays: string
  noTrial: string
  pricing: string
  percentOff: string
  fixedPrice: string
  discount: string
  price: string
  cycles: string
  untilCancelled: string
  active: string
  inactive: string
  save: string
  cancel: string
  /** `{count}` subscribers. */
  subscribers: string
  /** `subscribers` when the count is singular. */
  subscribersOne?: string
  /** Example for a `{price}` product. */
  example: string
  /** `{price}` every `{interval}`. */
  perInterval: string
  /** `{days}`-day free trial. */
  trialBadge: string
  empty: string
  oneTime: string
  subscribe: string
  /** Save `{percent}`. */
  save_percent: string
}

export const SUBSCRIPTION_PLANS_LABELS: SubscriptionPlansLabels = {
  title: "Subscription plans",
  description: "How often subscribers are charged and at which price.",
  add: "Add plan",
  edit: "Edit plan",
  remove: "Remove plan",
  name: "Plan name",
  every: "Bill every",
  intervals: {
    day: ["day", "days"],
    week: ["week", "weeks"],
    month: ["month", "months"],
    year: ["year", "years"],
  },
  trial: "Free trial",
  trialDays: "Trial days",
  noTrial: "No trial",
  pricing: "Pricing",
  percentOff: "Percentage off the product price",
  fixedPrice: "Fixed price",
  discount: "Discount (%)",
  price: "Price",
  cycles: "Number of charges",
  untilCancelled: "Until cancelled",
  active: "Active",
  inactive: "Inactive",
  save: "Save plan",
  cancel: "Cancel",
  subscribers: "{count} subscribers",
  subscribersOne: "{count} subscriber",
  example: "For a {price} product",
  perInterval: "{price} every {interval}",
  trialBadge: "{days}-day free trial",
  empty: "No plans yet. Add one to sell subscriptions.",
  oneTime: "One-time purchase",
  subscribe: "Subscribe",
  save_percent: "Save {percent}",
}

/** "month" or "3 months" in the labels' words. */
export function intervalText(
  interval: BillingInterval,
  count: number,
  labels: Pick<SubscriptionPlansLabels, "intervals"> = SUBSCRIPTION_PLANS_LABELS
) {
  const [one, many] = labels.intervals[interval]
  return count === 1 ? one : `${count} ${many}`
}

/** The price of one charge of a plan for a product price, in cents. */
export function planPrice(plan: SubscriptionPlan, productPrice: number) {
  return plan.pricing.type === "fixed"
    ? plan.pricing.value
    : Math.round(productPrice * (1 - plan.pricing.value / 100))
}

const NEW_PLAN: SubscriptionPlan = {
  id: "",
  name: "",
  interval: "month",
  intervalCount: 1,
  trialDays: 0,
  pricing: { type: "percent_off", value: 10 },
  billingCycles: null,
  active: true,
}

/**
 * The selling plans of subscriptions (admin): interval and count, a free trial, the price
 * rule (percentage off or a fixed price), the number of charges, active or not, and the
 * subscriber count; each card shows what a product at `examplePrice` costs. Add and edit in a
 * dialog. Controlled through `value`/`onValueChange` or uncontrolled with `defaultValue`.
 */
export function SubscriptionPlans({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  examplePrice = 3000,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  value?: SubscriptionPlan[]
  defaultValue?: SubscriptionPlan[]
  onValueChange?: (plans: SubscriptionPlan[]) => void
  /** The product price of the example line, in cents. */
  examplePrice?: number
  labels?: Partial<SubscriptionPlansLabels>
  className?: string
}) {
  const labels = { ...SUBSCRIPTION_PLANS_LABELS, ...custom }
  const [plans, setPlans] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const [editing, setEditing] = React.useState<SubscriptionPlan | null>(null)
  const seq = React.useRef(1)
  const money = { locale, currency }
  return (
    <Card data-slot="subscription-plans" className={className}>
      <CardHeader>
        <CardTitle>{labels.title}</CardTitle>
        <CardDescription>{labels.description}</CardDescription>
        <CardAction>
          <Button size="sm" onClick={() => setEditing(NEW_PLAN)}>
            <PlusIcon /> {labels.add}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {plans.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <li
                key={plan.id}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border p-4",
                  !plan.active && "opacity-60"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <RepeatIcon
                      aria-hidden
                      className="size-4 text-muted-foreground"
                    />
                    <span className="font-medium">{plan.name}</span>
                  </div>
                  <Switch
                    aria-label={`${labels.active}: ${plan.name}`}
                    checked={plan.active}
                    onCheckedChange={(active) =>
                      setPlans(
                        plans.map((p) =>
                          p.id === plan.id ? { ...p, active } : p
                        )
                      )
                    }
                  />
                </div>
                <p className="text-2xl font-semibold tabular-nums">
                  {formatMoney(planPrice(plan, examplePrice), money)}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}
                    / {intervalText(plan.interval, plan.intervalCount, labels)}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {labels.example.replace(
                    "{price}",
                    formatMoney(examplePrice, money)
                  )}
                </p>
                <div className="flex flex-wrap gap-1">
                  {plan.pricing.type === "percent_off" &&
                    plan.pricing.value > 0 && (
                      <Badge variant="secondary">
                        −
                        {formatNumber(plan.pricing.value / 100, locale, {
                          style: "percent",
                        })}
                      </Badge>
                    )}
                  {plan.trialDays > 0 && (
                    <Badge variant="outline">
                      {labels.trialBadge.replace(
                        "{days}",
                        String(plan.trialDays)
                      )}
                    </Badge>
                  )}
                  <Badge variant="outline">
                    {plan.billingCycles === null
                      ? labels.untilCancelled
                      : `${plan.billingCycles} × ${labels.cycles.toLowerCase()}`}
                  </Badge>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2 text-xs text-muted-foreground">
                  <span>
                    {plan.subscribers !== undefined &&
                      pluralLabel(
                        plan.subscribers,
                        labels.subscribers,
                        labels.subscribersOne,
                        locale
                      ).replace(
                        "{count}",
                        formatNumber(plan.subscribers, locale)
                      )}
                  </span>
                  <span className="flex gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => setEditing(plan)}
                    >
                      <PencilIcon />
                      <span className="sr-only">
                        {labels.edit}: {plan.name}
                      </span>
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() =>
                        setPlans(plans.filter((p) => p.id !== plan.id))
                      }
                    >
                      <Trash2Icon />
                      <span className="sr-only">
                        {labels.remove}: {plan.name}
                      </span>
                    </Button>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          {editing && (
            <PlanForm
              plan={editing}
              labels={labels}
              money={money}
              onCancel={() => setEditing(null)}
              onSave={(plan) => {
                if (plan.id)
                  setPlans(plans.map((p) => (p.id === plan.id ? plan : p)))
                else
                  setPlans([
                    ...plans,
                    { ...plan, id: `plan-new-${seq.current++}` },
                  ])
                setEditing(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}

function PlanForm({
  plan: initial,
  labels,
  money,
  onCancel,
  onSave,
}: {
  plan: SubscriptionPlan
  labels: SubscriptionPlansLabels
  money: MoneyFormat
  onCancel: () => void
  onSave: (plan: SubscriptionPlan) => void
}) {
  const [plan, setPlan] = React.useState(initial)
  const set = (patch: Partial<SubscriptionPlan>) =>
    setPlan({ ...plan, ...patch })
  const id = React.useId()
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (plan.name.trim()) onSave({ ...plan, name: plan.name.trim() })
      }}
    >
      <DialogHeader>
        <DialogTitle>{initial.id ? labels.edit : labels.add}</DialogTitle>
      </DialogHeader>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>{labels.name}</FieldLabel>
          <Input
            id={`${id}-name`}
            required
            value={plan.name}
            onChange={(e) => set({ name: e.currentTarget.value })}
          />
        </Field>
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-count`}>{labels.every}</FieldLabel>
            <Input
              id={`${id}-count`}
              type="number"
              min={1}
              max={52}
              value={plan.intervalCount}
              onChange={(e) =>
                set({
                  intervalCount: Math.max(
                    1,
                    Number(e.currentTarget.value) || 1
                  ),
                })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-interval`} className="invisible">
              {labels.every}
            </FieldLabel>
            <NativeSelect
              id={`${id}-interval`}
              className="w-full"
              value={plan.interval}
              onChange={(e) =>
                set({ interval: e.currentTarget.value as BillingInterval })
              }
            >
              {(["day", "week", "month", "year"] as const).map((i) => (
                <NativeSelectOption key={i} value={i}>
                  {labels.intervals[i][plan.intervalCount === 1 ? 0 : 1]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-ptype`}>{labels.pricing}</FieldLabel>
            <NativeSelect
              id={`${id}-ptype`}
              className="w-full"
              value={plan.pricing.type}
              onChange={(e) =>
                set({
                  pricing: {
                    type: e.currentTarget.value as "fixed" | "percent_off",
                    value: e.currentTarget.value === "fixed" ? 2500 : 10,
                  },
                })
              }
            >
              <NativeSelectOption value="percent_off">
                {labels.percentOff}
              </NativeSelectOption>
              <NativeSelectOption value="fixed">
                {labels.fixedPrice}
              </NativeSelectOption>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-pvalue`}>
              {plan.pricing.type === "fixed" ? labels.price : labels.discount}
            </FieldLabel>
            {plan.pricing.type === "fixed" ? (
              <MoneyInput
                id={`${id}-pvalue`}
                value={plan.pricing.value}
                min={0}
                onValueChange={(v) =>
                  set({ pricing: { type: "fixed", value: v ?? 0 } })
                }
                {...money}
              />
            ) : (
              <Input
                id={`${id}-pvalue`}
                type="number"
                min={0}
                max={100}
                value={plan.pricing.value}
                onChange={(e) =>
                  set({
                    pricing: {
                      type: "percent_off",
                      value: Math.min(
                        100,
                        Math.max(0, Number(e.currentTarget.value) || 0)
                      ),
                    },
                  })
                }
              />
            )}
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-trial`}>{labels.trialDays}</FieldLabel>
            <Input
              id={`${id}-trial`}
              type="number"
              min={0}
              value={plan.trialDays}
              onChange={(e) =>
                set({
                  trialDays: Math.max(0, Number(e.currentTarget.value) || 0),
                })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-cycles`}>{labels.cycles}</FieldLabel>
            <Input
              id={`${id}-cycles`}
              type="number"
              min={0}
              placeholder={labels.untilCancelled}
              value={plan.billingCycles ?? ""}
              onChange={(e) =>
                set({
                  billingCycles:
                    e.currentTarget.value === "" ||
                    e.currentTarget.value === "0"
                      ? null
                      : Number(e.currentTarget.value),
                })
              }
            />
          </Field>
        </div>
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit">{labels.save}</Button>
      </DialogFooter>
    </form>
  )
}

/**
 * The purchase option on a product page: one-time purchase or subscribe and save with a plan
 * per interval, prices computed from `price` (cents). `onValueChange` gets `null` for one-time
 * or the plan id.
 */
export function SubscriptionPlanPicker({
  plans,
  price,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: MoneyFormat & {
  plans: SubscriptionPlan[]
  price: number
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (planId: string | null) => void
  name?: string
  labels?: Partial<SubscriptionPlansLabels>
  className?: string
}) {
  const labels = { ...SUBSCRIPTION_PLANS_LABELS, ...custom }
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue,
    onValueChange
  )
  const active = plans.filter((p) => p.active)
  const best = Math.max(
    0,
    ...active.map((p) => Math.round((1 - planPrice(p, price) / price) * 100))
  )
  const money = { locale, currency }
  const id = React.useId()
  const subscribing = value !== null
  return (
    <fieldset
      data-slot="subscription-plan-picker"
      className={cn("flex flex-col gap-2", className)}
    >
      <legend className="sr-only">{labels.pricing}</legend>
      <label
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm",
          !subscribing && "border-primary bg-primary/5"
        )}
      >
        <input
          type="radio"
          name={`${id}-mode`}
          className="size-4 accent-primary"
          checked={!subscribing}
          onChange={() => setValue(null)}
        />
        <span className="flex-1 font-medium">{labels.oneTime}</span>
        <span className="tabular-nums">{formatMoney(price, money)}</span>
      </label>
      <div
        className={cn(
          "flex flex-col gap-2 rounded-lg border p-3 text-sm",
          subscribing && "border-primary bg-primary/5"
        )}
      >
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="radio"
            name={`${id}-mode`}
            className="size-4 accent-primary"
            checked={subscribing}
            onChange={() => setValue(active[0]?.id ?? null)}
          />
          <span className="flex-1 font-medium">{labels.subscribe}</span>
          {best > 0 && (
            <Badge>
              {labels.save_percent.replace("{percent}", `${best} %`)}
            </Badge>
          )}
        </label>
        {subscribing && (
          <NativeSelect
            aria-label={labels.every}
            className="w-full"
            value={value ?? ""}
            onChange={(e) => setValue(e.currentTarget.value)}
          >
            {active.map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {labels.perInterval
                  .replace("{price}", formatMoney(planPrice(p, price), money))
                  .replace(
                    "{interval}",
                    intervalText(p.interval, p.intervalCount, labels)
                  )}
                {p.trialDays > 0
                  ? ` · ${labels.trialBadge.replace("{days}", String(p.trialDays))}`
                  : ""}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </div>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </fieldset>
  )
}
