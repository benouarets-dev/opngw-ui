"use client"

import { MailIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import { AudienceManager } from "@/components/opngw/audience-manager"
import { CampaignList } from "@/components/opngw/campaign-list"
import { CampaignStats } from "@/components/opngw/campaign-stats"
import {
  formatCount,
  formatRate,
  type Subscriber,
} from "@/components/opngw/newsletter-shared"
import {
  type SubscriberFilters,
  SubscriberList,
} from "@/components/opngw/subscriber-list"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  campaigns,
  campaignStats,
  newsletterLists,
  newsletterSegments,
  newsletterTags,
  segmentFields,
  subscribers,
} from "@/examples/newsletter"

const PAGE = 8

/**
 * The newsletter dashboard: headline figures (confirmed subscribers, pending double opt-ins, the
 * last issue's open and click rates), then tabs for the campaigns with the last issue's
 * statistics, the subscribers (search, filters, bulk actions, CSV import, consent records) and
 * the lists and segments.
 */
export default function NewsletterDashboardBlock() {
  const [filters, setFilters] = React.useState<SubscriberFilters>({
    query: "",
    status: "",
    list: "",
    tag: "",
  })
  const [page, setPage] = React.useState(1)
  const [rows, setRows] = React.useState<Subscriber[]>(subscribers)
  const q = filters.query.trim().toLowerCase()
  const matching = rows.filter(
    (s) =>
      (!q || s.email.includes(q) || s.name?.toLowerCase().includes(q)) &&
      (!filters.status || s.status === filters.status) &&
      (!filters.list || s.lists.includes(filters.list)) &&
      (!filters.tag || s.tags.includes(filters.tag))
  )
  const last = campaigns.find((c) => c.id === "c-42")
  const confirmed = newsletterLists.reduce((sum, l) => sum + l.count, 0)
  const pending = rows.filter((s) => s.status === "pending").length
  const t = campaignStats.totals
  const figures = [
    { label: "Confirmed subscribers", value: formatCount(confirmed) },
    { label: "Pending opt-ins", value: formatCount(pending) },
    { label: "Last issue: open rate", value: formatRate(t.opens, t.delivered) },
    {
      label: "Last issue: click rate",
      value: formatRate(t.clicks, t.delivered),
    },
  ]
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center gap-2 border-b px-4">
        <MailIcon className="size-5" aria-hidden />
        <span className="font-semibold">Newsletter</span>
        <span className="flex-1" />
        <Button size="sm" nativeButton={false} render={<a href="#new" />}>
          <PlusIcon data-icon="inline-start" />
          New campaign
        </Button>
      </header>
      <main className="@container mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border @3xl:grid-cols-4">
          {figures.map((f) => (
            <div key={f.label} className="flex flex-col gap-1 bg-card p-4">
              <dt className="text-sm text-muted-foreground">{f.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
        <UnderlineTabs defaultValue="campaigns" className="gap-4">
          <UnderlineTabsList className="w-auto">
            <UnderlineTabsTrigger value="campaigns">
              Campaigns
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="subscribers" count={rows.length}>
              Subscribers
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="audiences">
              Audiences
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
          <UnderlineTabsContent
            value="campaigns"
            className="flex flex-col gap-6"
          >
            <CampaignList
              campaigns={campaigns}
              pageSize={6}
              campaignHref="#campaign-{id}"
            />
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">{last?.name}</h2>
              <CampaignStats
                totals={campaignStats.totals}
                series={campaignStats.series}
                links={campaignStats.links}
              />
            </section>
          </UnderlineTabsContent>
          <UnderlineTabsContent value="subscribers">
            <SubscriberList
              subscribers={matching.slice((page - 1) * PAGE, page * PAGE)}
              total={matching.length}
              page={page}
              pageSize={PAGE}
              onPageChange={setPage}
              filters={filters}
              onFiltersChange={setFilters}
              lists={newsletterLists}
              tags={newsletterTags}
              exportHref="data:text/csv;charset=utf-8,email%2Cname%2Cstatus%0A"
              onTag={(ids, tag) =>
                setRows((all) =>
                  all.map((s) =>
                    ids.includes(s.id) && !s.tags.includes(tag)
                      ? { ...s, tags: [...s.tags, tag] }
                      : s
                  )
                )
              }
              onMove={(ids, list) =>
                setRows((all) =>
                  all.map((s) =>
                    ids.includes(s.id) ? { ...s, lists: [list] } : s
                  )
                )
              }
              onDelete={(ids) =>
                setRows((all) => all.filter((s) => !ids.includes(s.id)))
              }
              onImport={async () => {
                await new Promise((resolve) => setTimeout(resolve, 600))
              }}
            />
          </UnderlineTabsContent>
          <UnderlineTabsContent value="audiences">
            <AudienceManager
              lists={newsletterLists}
              segments={newsletterSegments}
              fields={segmentFields}
              tags={newsletterTags}
            />
          </UnderlineTabsContent>
        </UnderlineTabs>
      </main>
    </div>
  )
}
