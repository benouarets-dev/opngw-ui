"use client"

import { BacklogList } from "@/components/opngw/backlog-list"
import { Button } from "@/components/ui/button"
import { backlogSections } from "@/examples/projects"

/** Rank issues by dragging them within or between the sprints and the backlog. */
export default function BacklogListDemo() {
  return (
    <BacklogList
      sections={backlogSections.map((s) =>
        s.id === "s15"
          ? {
              ...s,
              action: (
                <Button variant="outline" size="sm">
                  Start sprint
                </Button>
              ),
            }
          : s
      )}
      onAdd={() => {}}
      className="w-full"
    />
  )
}
