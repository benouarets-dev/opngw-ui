import {
  type CampaignTotals,
  fmt,
  formatCount,
  formatRate,
} from "@/components/opngw/newsletter-shared"
import {
  TimeSeriesCard,
  type TimeSeriesRow,
} from "@/components/opngw/time-series-card"
import { TopListCard } from "@/components/opngw/top-list"
import { cn } from "@/lib/utils"

/** The texts of the campaign statistics. */
export interface CampaignStatsLabels {
  figures: string
  sent: string
  delivered: string
  opens: string
  clicks: string
  bounces: string
  unsubscribes: string
  complaints: string
  /** Under a figure: `{rate}` of the base. */
  ofSent: string
  ofDelivered: string
  /** Click-to-open rate: `{rate}`. */
  clickToOpen: string
  activity: string
  activityDescription: string
  time: string
  topLinks: string
  /** A link row's display: `{clicks}` clicks. */
  linkClicks: string
  noLinks: string
  empty: string
}

export const CAMPAIGN_STATS_LABELS: CampaignStatsLabels = {
  figures: "Delivery and engagement",
  sent: "Sent",
  delivered: "Delivered",
  opens: "Unique opens",
  clicks: "Unique clicks",
  bounces: "Bounces",
  unsubscribes: "Unsubscribes",
  complaints: "Spam complaints",
  ofSent: "{rate} of sent",
  ofDelivered: "{rate} of delivered",
  clickToOpen: "{rate} click-to-open",
  activity: "Opens and clicks",
  activityDescription: "Unique opens and clicks over time",
  time: "Time",
  topLinks: "Top links",
  linkClicks: "{clicks}",
  noLinks: "No clicks yet",
  empty: "No figures yet: the statistics appear once the campaign sends.",
}

/** One point of the activity series: a pre-formatted x label and the counts. */
export interface CampaignActivityPoint {
  /** The x label, already formatted (e.g. "Nov 20 08:00"). */
  at: string
  opens: number
  clicks: number
}

/** A clicked link and its unique clicks. */
export interface CampaignLinkClicks {
  url: string
  clicks: number
  /** A readable label instead of the URL. */
  label?: string
}

/**
 * The statistics of one campaign: sends, deliveries, unique opens and clicks, bounces,
 * unsubscribes and spam complaints with their rates (delivered and bounces of sent, the rest of
 * delivered, plus click-to-open), opens and clicks over time on one axis with a legend and a
 * table view, and the top links. Every figure comes from the props; without `totals` it shows
 * the empty state. Renders on the server (the chart is a client child taking plain data).
 */
export function CampaignStats({
  totals,
  series = [],
  links = [],
  kind = "line",
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The campaign's figures; leave out before it sends. */
  totals?: CampaignTotals
  /** Opens and clicks over time, oldest first. */
  series?: CampaignActivityPoint[]
  /** The clicked links; sorted by clicks here. */
  links?: CampaignLinkClicks[]
  /** The activity chart's marks. */
  kind?: "line" | "bar"
  /** BCP 47 locale of the numbers. */
  locale?: string
  /** Texts; see `CAMPAIGN_STATS_LABELS`. */
  labels?: Partial<CampaignStatsLabels>
  className?: string
}) {
  const labels = { ...CAMPAIGN_STATS_LABELS, ...custom }
  if (!totals)
    return (
      <p
        data-slot="campaign-stats"
        className={cn(
          "rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground",
          className
        )}
      >
        {labels.empty}
      </p>
    )
  const rate = (part: number, whole: number) => formatRate(part, whole, locale)
  const figures: {
    key: string
    label: string
    value: number
    hint?: string
  }[] = [
    { key: "sent", label: labels.sent, value: totals.sent },
    {
      key: "delivered",
      label: labels.delivered,
      value: totals.delivered,
      hint: fmt(labels.ofSent, { rate: rate(totals.delivered, totals.sent) }),
    },
    {
      key: "opens",
      label: labels.opens,
      value: totals.opens,
      hint: fmt(labels.ofDelivered, {
        rate: rate(totals.opens, totals.delivered),
      }),
    },
    {
      key: "clicks",
      label: labels.clicks,
      value: totals.clicks,
      hint: `${fmt(labels.ofDelivered, { rate: rate(totals.clicks, totals.delivered) })} · ${fmt(labels.clickToOpen, { rate: rate(totals.clicks, totals.opens) })}`,
    },
    {
      key: "bounces",
      label: labels.bounces,
      value: totals.bounces,
      hint: fmt(labels.ofSent, { rate: rate(totals.bounces, totals.sent) }),
    },
    {
      key: "unsubscribes",
      label: labels.unsubscribes,
      value: totals.unsubscribes,
      hint: fmt(labels.ofDelivered, {
        rate: rate(totals.unsubscribes, totals.delivered),
      }),
    },
    {
      key: "complaints",
      label: labels.complaints,
      value: totals.complaints,
      hint: fmt(labels.ofDelivered, {
        rate: rate(totals.complaints, totals.delivered),
      }),
    },
  ]
  const sorted = [...links].sort((a, b) => b.clicks - a.clicks)
  return (
    <div
      data-slot="campaign-stats"
      className={cn("@container/stats flex min-w-0 flex-col gap-4", className)}
    >
      <section aria-label={labels.figures}>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border @xl/stats:grid-cols-4 @5xl/stats:grid-cols-7">
          {figures.map((f) => (
            <div key={f.key} className="flex flex-col gap-1 bg-card p-4">
              <dt className="text-xs text-muted-foreground">{f.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {formatCount(f.value, locale)}
              </dd>
              {f.hint && (
                <dd className="text-xs text-muted-foreground tabular-nums">
                  {f.hint}
                </dd>
              )}
            </div>
          ))}
        </dl>
      </section>
      <div className="grid gap-4 @4xl/stats:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <TimeSeriesCard
          title={labels.activity}
          description={labels.activityDescription}
          data={series as unknown as TimeSeriesRow[]}
          series={[
            { key: "opens", label: labels.opens },
            { key: "clicks", label: labels.clicks },
          ]}
          kind={kind}
          stacked={false}
          legend
          locale={locale}
          labels={{ x: labels.time }}
        />
        <TopListCard
          title={labels.topLinks}
          empty={labels.noLinks}
          rows={sorted.map((l) => ({
            key: l.url,
            label: (
              <span className="truncate" title={l.url}>
                {l.label ?? l.url.replace(/^https?:\/\//, "")}
              </span>
            ),
            value: l.clicks,
            display: fmt(labels.linkClicks, {
              clicks: formatCount(l.clicks, locale),
            }),
          }))}
        />
      </div>
    </div>
  )
}
