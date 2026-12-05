"use client"

import * as React from "react"

import { GoalTree, type GoalNode } from "@/components/opngw/goal-tree"
import { GOALS } from "@/examples/agents-work"

/**
 * Everything open, with selection: the chosen node's level and title show under the tree, the
 * way a page would open it in a side panel. Tasks link to their tickets.
 */
export default function GoalTreePlanning() {
  const [node, setNode] = React.useState<GoalNode | undefined>()
  return (
    <div className="flex w-full flex-col gap-3">
      <GoalTree
        nodes={GOALS}
        defaultOpen={[
          "mission",
          "g-activation",
          "p-sync",
          "p-swap",
          "g-growth",
          "p-content",
          "p-social",
          "g-runway",
          "p-books",
        ]}
        selected={node?.id}
        onSelect={setNode}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {node ? `Selected ${node.kind}: ${node.title}` : "Nothing selected."}
      </p>
    </div>
  )
}
