"use client"

import { TaskList } from "@/components/opngw/task-list"
import { GW_TODAY, gwTaskLists } from "@/examples/groupware"

/** The lists are known, the tasks still load: skeleton rows under the heading and the add form. */
export default function TaskListLoading() {
  return (
    <TaskList
      lists={gwTaskLists}
      tasks={[]}
      onTasksChange={() => {}}
      loading
      today={GW_TODAY}
      locale="en-GB"
      className="h-[26rem] w-full rounded-xl border"
    />
  )
}
