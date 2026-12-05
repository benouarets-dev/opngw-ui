"use client"

import { KanbanBoard } from "@/components/opngw/kanban-board"
import { boardColumns } from "@/examples/projects"

/** Drag cards between columns, or use a card's `…` menu; "In progress" is over its limit. */
export default function KanbanBoardDemo() {
  return (
    <KanbanBoard
      columns={boardColumns}
      onAdd={() => {}}
      className="h-[34rem] w-full"
    />
  )
}
