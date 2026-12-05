"use client"

import { ArrowLeftIcon } from "lucide-react"
import * as React from "react"

import {
  type CrmActivity,
  formatMoney,
  formatNumber,
  type LifecycleStage,
} from "@/components/opngw/crm"
import { CrmAssociations } from "@/components/opngw/crm-associations"
import { CrmPropertiesPanel } from "@/components/opngw/crm-properties-panel"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CrmTimeline } from "@/components/opngw/crm-timeline"
import { DealPipeline } from "@/components/opngw/deal-pipeline"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  activitiesOf,
  associationSections,
  COMPANIES,
  COMPANY_PROPERTIES,
  companyValues,
  CrmFrame,
  CURRENCY,
  DEALS,
  FEATURED,
  LOCALE,
  logActivity,
  LOST_REASONS,
  NOW,
  PIPELINES,
  PROPERTY_GROUPS,
  TODAY,
  USERS,
  WON_REASONS,
} from "@/examples/crm"

import { MockLink } from "./mock"

/**
 * A company record: the header with logo, lifecycle stage and key facts, the properties on the
 * left, tabs for the activity timeline, the people (buying committee with roles) and the
 * company's deals as a small board, and the associations on the right.
 */
export default function CrmCompanyBlock() {
  const co = FEATURED.company
  const [values, setValues] = React.useState(() => companyValues(co))
  const [activities, setActivities] = React.useState<CrmActivity[]>(() =>
    activitiesOf({ companyId: co.id })
  )
  const [deals, setDeals] = React.useState(() =>
    DEALS.filter((d) => d.companyId === co.id)
  )
  const [tab, setTab] = React.useState<"activity" | "people" | "deals">(
    "activity"
  )
  const sections = associationSections("company")
  const [people, setPeople] = React.useState(() =>
    sections.filter((s) => s.type === "person")
  )
  const money = (n: number) =>
    formatMoney(n, { locale: LOCALE, currency: CURRENCY, compact: true })

  return (
    <CrmFrame current="Companies">
      <CrmRecordHeader
        back={
          <MockLink
            href="/crm/companies"
            className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" /> Companies
          </MockLink>
        }
        type="company"
        name={String(values.name)}
        email={co.domain}
        subtitle={co.domain}
        lifecycle={values.lifecycle as LifecycleStage}
        ownerId={String(values.owner)}
        users={USERS}
        onOwnerChange={(owner) => setValues((v) => ({ ...v, owner }))}
        tags={co.tags}
        starred
        onStarChange={() => {}}
        onEmail={() => setTab("activity")}
        onCall={() => setTab("activity")}
        onTask={() => setTab("activity")}
        properties={[
          { label: "Industry", value: String(values.industry) },
          {
            label: "Employees",
            value: formatNumber(Number(values.employees), LOCALE),
          },
          { label: "Annual revenue", value: money(Number(values.revenue)) },
          {
            label: "Open deals",
            value: `${deals.filter((d) => !d.stageId.endsWith("won") && !d.stageId.endsWith("lost")).length}`,
          },
          {
            label: "Pipeline",
            value: money(deals.reduce((s, d) => s + d.amount, 0)),
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_19rem]">
        <aside className="rounded-xl border bg-card p-3 lg:self-start">
          <CrmPropertiesPanel
            title="About this company"
            layout="stacked"
            properties={COMPANY_PROPERTIES}
            values={values}
            onChange={(key, value) =>
              setValues((v) => ({ ...v, [key]: value }))
            }
            groups={PROPERTY_GROUPS.slice(0, 2)}
            users={USERS}
          />
        </aside>
        <div className="flex min-w-0 flex-col gap-4">
          <UnderlineTabs value={tab} onValueChange={setTab}>
            <UnderlineTabsList aria-label="Company sections">
              {(["activity", "people", "deals"] as const).map((t) => (
                <UnderlineTabsTrigger key={t} value={t} className="capitalize">
                  {t}
                </UnderlineTabsTrigger>
              ))}
            </UnderlineTabsList>
          </UnderlineTabs>
          {tab === "activity" && (
            <CrmTimeline
              activities={activities}
              users={USERS}
              now={NOW}
              onLog={(draft) =>
                setActivities((l) => [
                  logActivity(draft, { companyId: co.id }),
                  ...l,
                ])
              }
              onPinChange={(id, pinned) =>
                setActivities((l) =>
                  l.map((a) => (a.id === id ? { ...a, pinned } : a))
                )
              }
            />
          )}
          {tab === "people" && (
            <CrmAssociations
              variant="grid"
              collapsible={false}
              maxVisible={12}
              sections={people}
              onRoleChange={(_, id, role) =>
                setPeople((l) =>
                  l.map((s) => ({
                    ...s,
                    items: s.items.map((i) =>
                      i.id === id ? { ...i, role: role ?? undefined } : i
                    ),
                  }))
                )
              }
            />
          )}
          {tab === "deals" && (
            <DealPipeline
              pipelines={PIPELINES}
              deals={deals}
              users={USERS}
              companies={COMPANIES}
              now={TODAY}
              cardVariant="compact"
              wonReasons={WON_REASONS}
              lostReasons={LOST_REASONS}
              onDealMove={(m) =>
                setDeals((l) =>
                  l.map((d) =>
                    d.id === m.dealId
                      ? { ...d, stageId: m.toStageId, stageEnteredAt: TODAY }
                      : d
                  )
                )
              }
            />
          )}
        </div>
        <aside className="lg:col-span-2 xl:col-span-1">
          <CrmAssociations
            sections={sections.filter((s) => s.type !== "person")}
            linkAs={MockLink}
          />
        </aside>
      </div>
    </CrmFrame>
  )
}
