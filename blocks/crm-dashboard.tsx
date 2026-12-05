"use client"

import * as React from "react"

import type { CrmTask } from "@/components/opngw/crm"
import { CrmTasks } from "@/components/opngw/crm-tasks"
import { DealForecast } from "@/components/opngw/deal-forecast"
import { PageHeader } from "@/components/opngw/page-header"
import {
  ActivitiesPerRepWidget,
  ConversionFunnelWidget,
  LeaderboardWidget,
  PipelineByStageWidget,
  SalesKpis,
  WonLostWidget,
} from "@/components/opngw/sales-dashboard"
import {
  ACTIVITIES,
  CrmFrame,
  DEALS,
  FUNNEL_STEPS,
  ME,
  NOW,
  PIPELINES,
  quota,
  TASKS,
  taskRelated,
  TODAY,
  USERS,
} from "@/examples/crm"

const FROM = "2026-08-20"

/**
 * The sales dashboard: KPIs with trends, pipeline by stage, won and lost per month, the quarter
 * forecast against quota, activities per rep, the leaderboard, the funnel from lead to won and
 * today's tasks of the signed-in rep.
 */
export default function CrmDashboardBlock() {
  const reps = USERS.slice(0, 7)
  const [tasks, setTasks] = React.useState<CrmTask[]>(() =>
    TASKS.filter((t) => t.ownerId === ME.id)
  )
  return (
    <CrmFrame current="Dashboard">
      <PageHeader
        title="Sales dashboard"
        description="Last 90 days · all teams"
      />
      <SalesKpis deals={DEALS} pipelines={PIPELINES} now={TODAY} />
      <div className="grid gap-4 lg:grid-cols-2">
        <PipelineByStageWidget deals={DEALS} pipeline={PIPELINES[0]!} />
        <WonLostWidget deals={DEALS} pipelines={PIPELINES} now={TODAY} />
      </div>
      <DealForecast
        deals={DEALS}
        pipelines={PIPELINES}
        users={reps}
        quotas={(id, p) => quota(id, p)}
        now={TODAY}
        sections={["summary", "chart"]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <ActivitiesPerRepWidget
          className="lg:col-span-2"
          activities={ACTIVITIES}
          users={reps}
          from={FROM}
        />
        <LeaderboardWidget
          deals={DEALS}
          pipelines={PIPELINES}
          activities={ACTIVITIES}
          users={reps}
          from={FROM}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ConversionFunnelWidget steps={FUNNEL_STEPS} />
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold">My tasks</h2>
          <CrmTasks
            tasks={tasks}
            now={NOW}
            related={taskRelated}
            density="compact"
            onComplete={(id, outcome) =>
              setTasks((l) =>
                l.map((t) => (t.id === id ? { ...t, done: true, outcome } : t))
              )
            }
          />
        </section>
      </div>
    </CrmFrame>
  )
}
