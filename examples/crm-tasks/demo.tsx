"use client"

import * as React from "react"

import type { CrmTask } from "@/components/opngw/crm"
import { CrmTasks } from "@/components/opngw/crm-tasks"
import { ME, NOW, TASKS, taskRelated } from "@/examples/crm"

/** My tasks: overdue, today and upcoming; complete one with an outcome, snooze it, or press "Start queue". */
export default function CrmTasksDemo() {
  const [tasks, setTasks] = React.useState<CrmTask[]>(() =>
    TASKS.filter((t) => t.ownerId === ME.id)
  )
  return (
    <CrmTasks
      className="w-full max-w-3xl"
      tasks={tasks}
      now={NOW}
      related={taskRelated}
      onComplete={(id, outcome) =>
        setTasks((l) =>
          l.map((t) => (t.id === id ? { ...t, done: true, outcome } : t))
        )
      }
      onReschedule={(id, due) =>
        setTasks((l) => l.map((t) => (t.id === id ? { ...t, due } : t)))
      }
      onCall={() => {}}
      onEmail={() => {}}
    />
  )
}
