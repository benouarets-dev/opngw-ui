"use client"

import { StoreIcon } from "lucide-react"

import { MetricCell } from "@/components/opngw/metric-cell"
import { MetricStrip } from "@/components/opngw/metric-strip"
import { PageHeader } from "@/components/opngw/page-header"
import { ProductForm } from "@/components/opngw/product-form"
import { SectionCard } from "@/components/opngw/section-card"
import { SiteHeader } from "@/components/opngw/site-header"
import { done } from "@/examples/use-cases"

import { MockLink } from "./mock"

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const series = (values: number[]) =>
  values.map((value, i) => ({ label: DAYS[i], value }))

/**
 * The shop's admin page: yesterday's report (written by a daily cron job) as a metric strip and
 * the form that adds a product with its image.
 */
export default function ShopAdminBlock() {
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
          { href: "/orders", label: "Orders" },
          { href: "/admin", label: "Admin", current: true },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
        <PageHeader
          title="Admin"
          description="Daily report from the cron job at 00:05 UTC, and the catalogue."
        />
        <MetricStrip title="Last 7 days" period="Daily report">
          <MetricCell
            label="Orders"
            value="38"
            points={series([3, 5, 4, 7, 6, 8, 5])}
          />
          <MetricCell
            label="Revenue"
            value="€1,942"
            points={series([140, 260, 210, 380, 300, 420, 232])}
          />
          <MetricCell
            label="Items sold"
            value="71"
            points={series([6, 9, 8, 13, 11, 15, 9])}
          />
        </MetricStrip>
        <SectionCard
          title="Add a product"
          description="The image goes to the bucket, the product to SQLite."
        >
          <ProductForm save={done} />
        </SectionCard>
      </main>
    </div>
  )
}
