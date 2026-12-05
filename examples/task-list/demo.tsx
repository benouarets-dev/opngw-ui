"use client"

import * as React from "react"

import { TaskList } from "@/components/opngw/task-list"
import { GW_TODAY, gwTaskLists, gwTasks } from "@/examples/groupware"

/** Today, Upcoming and three lists; the launch task has subtasks with progress. */
export default function TaskListDemo() {
  const [tasks, setTasks] = React.useState(gwTasks)
  return (
    <TaskList
      lists={gwTaskLists}
      tasks={tasks}
      onTasksChange={setTasks}
      today={GW_TODAY}
      locale="en-GB"
      className="h-[32rem] w-full rounded-xl border"
    />
  )
}
