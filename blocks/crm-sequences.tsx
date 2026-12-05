"use client"

import { PlusIcon } from "lucide-react"
import * as React from "react"

import {
  EmailSequence,
  type SequenceStatus,
  type SequenceStep,
} from "@/components/opngw/email-sequence"
import { PageHeader } from "@/components/opngw/page-header"
import { Button } from "@/components/ui/button"
import { CrmFrame, SEQUENCE_TEMPLATES, SEQUENCES } from "@/examples/crm"
import { cn } from "@/lib/utils"

const TONES: Record<SequenceStatus, string> = {
  active: "bg-success/10 text-success",
  paused: "bg-warning/10 text-warning",
  draft: "bg-muted text-muted-foreground",
}

/**
 * Sales sequences: the list of sequences with status and enrollments on the left, the selected
 * sequence's builder with steps, stats and enrollments on the right; pause, resume and edit.
 */
export default function CrmSequencesBlock() {
  const [sequences, setSequences] = React.useState(
    SEQUENCES.map((s) => ({ ...s, status: s.status as SequenceStatus }))
  )
  const [id, setId] = React.useState(sequences[0]!.id)
  const current = sequences.find((s) => s.id === id)!
  const patch = (p: Partial<(typeof sequences)[number]>) =>
    setSequences((l) => l.map((s) => (s.id === id ? { ...s, ...p } : s)))
  return (
    <CrmFrame current="Sequences">
      <PageHeader
        title="Sequences"
        description="Automated outreach of the sales team"
      >
        <Button
          onClick={() => {
            const n = {
              id: `seq-${sequences.length + 1}`,
              name: "Untitled sequence",
              status: "draft" as SequenceStatus,
              steps: [] as SequenceStep[],
              enrollments: [],
            }
            setSequences((l) => [...l, n])
            setId(n.id)
          }}
        >
          <PlusIcon />
          New sequence
        </Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <nav
          aria-label="Sequences"
          className="flex flex-col gap-1 lg:self-start"
        >
          {sequences.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-current={s.id === id ? "page" : undefined}
              onClick={() => setId(s.id)}
              className={cn(
                "flex flex-col gap-1 rounded-lg border px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                s.id === id
                  ? "border-primary bg-primary/5"
                  : "bg-card hover:bg-muted"
              )}
            >
              <span className="text-sm font-medium">{s.name}</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <span
                  className={cn(
                    "rounded-full px-1.5 font-medium",
                    TONES[s.status]
                  )}
                >
                  {s.status}
                </span>
                {s.steps.length} steps · {s.enrollments.length} enrolled
              </span>
            </button>
          ))}
        </nav>
        <EmailSequence
          key={id}
          name={current.name}
          status={current.status}
          onStatusChange={(status) => patch({ status })}
          steps={current.steps}
          onStepsChange={(steps) => patch({ steps })}
          templates={SEQUENCE_TEMPLATES}
          enrollments={current.enrollments}
          onEnroll={() => {}}
          onEnrollmentAction={(ids, action) =>
            patch({
              enrollments:
                action === "unenroll"
                  ? current.enrollments.filter((e) => !ids.includes(e.id))
                  : current.enrollments.map((e) =>
                      ids.includes(e.id)
                        ? {
                            ...e,
                            status: action === "pause" ? "paused" : "active",
                          }
                        : e
                    ),
            })
          }
        />
      </div>
    </CrmFrame>
  )
}
