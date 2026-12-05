"use client"

import * as React from "react"

import { CrmTasks } from "@/components/opngw/crm-tasks"
import { ME, NOW, TASKS, taskRelated } from "@/examples/crm"

/** The focus mode right away: one task at a time with the related record, call and email, outcome buttons and skip. */
export default function CrmTasksFocus() {
  const [tasks, setTasks] = React.useState(() =>
    TASKS.filter((t) => t.ownerId === ME.id)
  )
  return (
    <CrmTasks
      className="w-full"
      defaultFocus
      tasks={tasks}
      now={NOW}
      related={taskRelated}
      onComplete={(id, outcome) =>
        setTasks((l) =>
          l.map((t) => (t.id === id ? { ...t, done: true, outcome } : t))
        )
      }
      onCall={() => {}}
      onEmail={() => {}}
    />
  )
}
