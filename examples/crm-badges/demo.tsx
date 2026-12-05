"use client"

import * as React from "react"

import {
  ACTIVITY_TYPES,
  LIFECYCLE_STAGES,
  TASK_TYPES,
} from "@/components/opngw/crm"
import {
  ActivityIcon,
  LifecycleBadge,
  OwnerPicker,
  PriorityBadge,
  RecordAvatar,
  ScoreBadge,
  StageBadge,
  TaskTypeIcon,
} from "@/components/opngw/crm-badges"
import { PIPELINES, USERS } from "@/examples/crm"

/** Every lifecycle stage, deal stages, priorities, lead scores, record avatars, activity and task icons, and the owner picker. */
export default function CrmBadgesDemo() {
  const [owner, setOwner] = React.useState("u-1")
  return (
    <div className="grid w-full gap-5">
      <div className="flex flex-wrap gap-1.5">
        {LIFECYCLE_STAGES.map((s) => (
          <LifecycleBadge key={s} stage={s} />
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PIPELINES[0]!.stages.map((s) => (
          <StageBadge key={s.id} stage={s} />
        ))}
        <PriorityBadge priority="low" />
        <PriorityBadge priority="medium" />
        <PriorityBadge priority="high" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {[12, 38, 52, 69, 74, 97].map((s) => (
          <ScoreBadge key={s} score={s} />
        ))}
        <ScoreBadge score={88} size="lg" />
        <ScoreBadge score={21} size="sm" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <RecordAvatar
          type="person"
          name="Maya Lindqvist"
          email="maya@northwind.example"
          size="lg"
        />
        <RecordAvatar type="company" name="Northwind Analytics" size="lg" />
        <RecordAvatar type="deal" name="Platform rollout" size="lg" />
        <RecordAvatar type="ticket" name="SSO loop" size="lg" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ACTIVITY_TYPES.map((t) => (
          <ActivityIcon key={t} type={t} label={t} />
        ))}
        <span className="mx-2 h-5 w-px bg-border" />
        {TASK_TYPES.map((t) => (
          <TaskTypeIcon key={t} type={t} />
        ))}
      </div>
      <OwnerPicker users={USERS} value={owner} onChange={setOwner} />
    </div>
  )
}
