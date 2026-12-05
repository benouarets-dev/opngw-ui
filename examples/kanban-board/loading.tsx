"use client"

import * as React from "react"

import { KanbanBoard } from "@/components/opngw/kanban-board"
import { Button } from "@/components/ui/button"
import { boardColumns } from "@/examples/projects"

/**
 * Loading: the known columns keep their headers while skeleton cards stand in for the issues.
 * The button ends or restarts loading; the board takes the columns as its state when loading ends.
 */
export default function KanbanBoardLoading() {
  const [loading, setLoading] = React.useState(true)
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setLoading((value) => !value)}
      >
        {loading ? "Finish loading" : "Load again"}
      </Button>
      <KanbanBoard
        columns={boardColumns}
        loading={loading}
        className="h-[28rem] w-full"
      />
    </div>
  )
}
