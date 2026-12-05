"use client"

import { ArrowLeftIcon, TrophyIcon, ThumbsDownIcon } from "lucide-react"
import * as React from "react"

import {
  type CrmActivity,
  dealProbability,
  formatDate,
  formatMoney,
} from "@/components/opngw/crm"
import { CrmAssociations } from "@/components/opngw/crm-associations"
import { CrmPropertiesPanel } from "@/components/opngw/crm-properties-panel"
import { CrmRecordHeader } from "@/components/opngw/crm-record-header"
import { CrmTimeline } from "@/components/opngw/crm-timeline"
import {
  activitiesOf,
  associationSections,
  COMPANY_RELATIONS,
  CrmFrame,
  CURRENCY,
  DEAL_PROPERTIES,
  dealValues,
  FEATURED,
  LOCALE,
  logActivity,
  NOW,
  PIPELINES,
  PROPERTY_GROUPS,
  USERS,
} from "@/examples/crm"

import { MockLink } from "./mock"

/**
 * A deal record: the header with amount, close date and the stage stepper (click a stage, or win /
 * lose it from the menu), the deal's properties, its timeline with stage changes, and the
 * buying committee and company on the right.
 */
export default function CrmDealBlock() {
  const d = FEATURED.deal
  const pipeline = PIPELINES[0]!
  const [values, setValues] = React.useState(() => dealValues(d))
  const [activities, setActivities] = React.useState<CrmActivity[]>(() =>
    activitiesOf({ dealId: d.id })
  )
  const [sections, setSections] = React.useState(() =>
    associationSections("deal")
  )
  const stageName = (id: unknown) =>
    pipeline.stages.find((s) => s.id === id)?.name ?? ""

  function moveTo(stageId: string) {
    setActivities((l) => [
      {
        id: `stage-${l.length}`,
        type: "stage",
        at: NOW,
        actorId: "u-1",
        fromStage: stageName(values.stage),
        toStage: stageName(stageId),
        dealId: d.id,
      },
      ...l,
    ])
    setValues((v) => ({ ...v, stage: stageId }))
  }

  return (
    <CrmFrame current="Deals">
      <CrmRecordHeader
        back={
          <MockLink
            href="/crm/deals"
            className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" /> Deals
          </MockLink>
        }
        type="deal"
        name={String(values.name)}
        subtitle={`${formatMoney(Number(values.amount), { locale: LOCALE, currency: CURRENCY })} · closes ${formatDate(String(values.closeDate), LOCALE)}`}
        pipeline={pipeline}
        stageId={String(values.stage)}
        onStageChange={moveTo}
        ownerId={String(values.owner)}
        users={USERS}
        onOwnerChange={(owner) => setValues((v) => ({ ...v, owner }))}
        onEmail={() => {}}
        onCall={() => {}}
        onMeeting={() => {}}
        onTask={() => {}}
        properties={[
          {
            label: "Amount",
            value: formatMoney(Number(values.amount), {
              locale: LOCALE,
              currency: CURRENCY,
            }),
          },
          {
            label: "Probability",
            value: `${Math.round(dealProbability({ ...d, stageId: String(values.stage) }, pipeline) * 100)}%`,
          },
          {
            label: "Close date",
            value: formatDate(String(values.closeDate), LOCALE),
          },
          { label: "Pipeline", value: pipeline.name },
          { label: "Competitor", value: String(values.competitor ?? "—") },
        ]}
        actions={[
          {
            label: "Mark as won",
            icon: TrophyIcon,
            onSelect: () => moveTo("nb-won"),
          },
          {
            label: "Mark as lost",
            icon: ThumbsDownIcon,
            destructive: true,
            onSelect: () => moveTo("nb-lost"),
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_20rem]">
        <aside className="rounded-xl border bg-card p-3 lg:self-start">
          <CrmPropertiesPanel
            title="About this deal"
            layout="stacked"
            properties={DEAL_PROPERTIES}
            values={values}
            onChange={(key, value) =>
              key === "stage"
                ? moveTo(String(value))
                : setValues((v) => ({ ...v, [key]: value }))
            }
            groups={PROPERTY_GROUPS.slice(0, 2)}
            users={USERS}
            relations={COMPANY_RELATIONS}
          />
        </aside>
        <CrmTimeline
          className="min-w-0"
          activities={activities}
          users={USERS}
          now={NOW}
          onLog={(draft) =>
            setActivities((l) => [logActivity(draft, { dealId: d.id }), ...l])
          }
          onPinChange={(id, pinned) =>
            setActivities((l) =>
              l.map((a) => (a.id === id ? { ...a, pinned } : a))
            )
          }
          onTaskDone={(id, done) =>
            setActivities((l) =>
              l.map((a) => (a.id === id ? { ...a, done } : a))
            )
          }
        />
        <aside className="lg:col-span-2 xl:col-span-1">
          <CrmAssociations
            sections={sections}
            linkAs={MockLink}
            onRemove={(type, id) =>
              setSections((l) =>
                l.map((s) =>
                  s.type === type
                    ? { ...s, items: s.items.filter((i) => i.id !== id) }
                    : s
                )
              )
            }
            onRoleChange={(type, id, role) =>
              setSections((l) =>
                l.map((s) =>
                  s.type === type
                    ? {
                        ...s,
                        items: s.items.map((i) =>
                          i.id === id ? { ...i, role: role ?? undefined } : i
                        ),
                      }
                    : s
                )
              )
            }
          />
        </aside>
      </div>
    </CrmFrame>
  )
}
