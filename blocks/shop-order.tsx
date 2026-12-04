"use client"

import { PackageIcon, PlayIcon, StoreIcon } from "lucide-react"
import * as React from "react"

import { DetailList } from "@/components/opngw/detail-list"
import { SectionCard } from "@/components/opngw/section-card"
import { SiteHeader } from "@/components/opngw/site-header"
import { StatusBadge } from "@/components/opngw/status-badge"
import {
  type StepState,
  StepTimeline,
  type TimelineStep,
} from "@/components/opngw/step-timeline"
import { Button } from "@/components/ui/button"

import { MockLink } from "./mock"

const STEPS = [
  { id: "placed", title: "Order placed" },
  { id: "reserve", title: "Stock reserved" },
  { id: "payment", title: "Payment captured" },
  { id: "pack", title: "Packed" },
  { id: "ship", title: "Shipped" },
  { id: "delivered", title: "Delivered" },
]

/** What the workflow is doing at each tick of the simulation. */
const SCRIPT: {
  at: number
  state: StepState
  detail?: string
  attempts?: number
}[] = [
  { at: 0, state: "done" },
  { at: 1, state: "done", detail: "2 items reserved" },
  {
    at: 2,
    state: "retrying",
    detail: "Provider busy, trying again",
    attempts: 1,
  },
  {
    at: 2,
    state: "done",
    detail: "Captured on the second attempt",
    attempts: 2,
  },
  { at: 3, state: "waiting", detail: "Waiting for the next pickup" },
  { at: 3, state: "done" },
  { at: 4, state: "done", detail: "Tracking NW-48213-DE" },
  { at: 5, state: "done" },
]

/**
 * An order's page: status, the fulfilment workflow as a step timeline (a retried payment, a
 * sleep before packing), the items and the shipping address. "Simulate" plays the workflow.
 */
export default function ShopOrderBlock() {
  const [tick, setTick] = React.useState(3)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const play = () => {
    if (timer.current) clearTimeout(timer.current)
    setTick(0)
    let n = 0
    const next = () => {
      n++
      setTick(n)
      if (n < SCRIPT.length) timer.current = setTimeout(next, 900)
    }
    timer.current = setTimeout(next, 600)
  }
  const steps: TimelineStep[] = STEPS.map((step, i) => {
    const seen = SCRIPT.slice(0, tick).filter((s) => s.at === i)
    const last = seen.at(-1)
    const current = SCRIPT[tick]
    if (last && !(current?.at === i)) {
      return {
        ...step,
        state: last.state,
        detail: last.detail,
        attempts: last.attempts,
      }
    }
    if (current?.at === i) {
      return {
        ...step,
        state: current.state === "done" ? "running" : current.state,
        detail: current.detail,
        attempts: current.attempts,
      }
    }
    return { ...step, state: "pending" }
  })
  const finished = tick >= SCRIPT.length
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <StoreIcon className="size-5" /> Northwind Goods
          </>
        }
        nav={[
          { href: "/", label: "Shop" },
          { href: "/orders", label: "Orders", current: true },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PackageIcon className="size-6 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Order #1043
            </h1>
            <StatusBadge tone={finished ? "success" : "info"} pulse={!finished}>
              {finished ? "Delivered" : "In progress"}
            </StatusBadge>
          </div>
          <Button variant="outline" size="sm" onClick={play}>
            <PlayIcon data-icon="inline-start" />
            Simulate
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
          <SectionCard
            title="Fulfilment"
            description="A durable workflow: every step is recorded, retried and resumed."
          >
            <StepTimeline label="Fulfilment" steps={steps} />
          </SectionCard>
          <div className="flex flex-col gap-6">
            <DetailList
              title="Items"
              columns={1}
              rows
              items={[
                { label: "2 × Stoneware mug", value: "€36.00" },
                { label: "1 × Dot-grid notebook", value: "€12.00" },
                { label: "Shipping", value: "€4.90" },
                { label: "Total", value: "€52.90" },
              ]}
            />
            <SectionCard title="Ship to">
              <p className="text-sm leading-relaxed">
                Mara Jensen
                <br />
                Lindenstraße 12
                <br />
                10969 Berlin, Germany
              </p>
            </SectionCard>
          </div>
        </div>
      </main>
    </div>
  )
}
