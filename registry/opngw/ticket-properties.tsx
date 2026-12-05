"use client"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
} from "@/components/opngw/ticket-badges"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** The texts of the properties panel. */
export interface TicketPropertiesLabels {
  status: string
  priority: string
  assignee: string
  unassigned: string
  saved: string
  statuses?: Partial<Record<TicketStatus, string>>
  priorities?: Partial<Record<TicketPriority, string>>
}

export const TICKET_PROPERTIES_LABELS: TicketPropertiesLabels = {
  status: "Status",
  priority: "Priority",
  assignee: "Assignee",
  unassigned: "Unassigned",
  saved: "Ticket updated",
}

const STATUSES: TicketStatus[] = ["open", "pending", "solved", "closed"]
const PRIORITIES: TicketPriority[] = ["low", "normal", "high", "urgent"]

/** One select that saves as soon as it changes. */
function AutoSelect({
  update,
  name,
  label,
  value,
  options,
  saved,
  disabled,
}: {
  update: Action
  name: string
  label: string
  value: string
  options: { value: string; label: string }[]
  saved: string
  disabled?: boolean
}) {
  return (
    <ActionForm action={update} submit={label} hideSubmit success={saved}>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <NativeSelect
          name={name}
          defaultValue={value}
          key={value}
          className="w-full"
          disabled={disabled}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        >
          {options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
    </ActionForm>
  )
}

/**
 * The side panel of a ticket: status, priority and assignee as selects that save on change
 * (each submits its one field, `status`, `priority` or `assignee`, to `update`; an empty
 * `assignee` unassigns), then detail rows (requester, channel, created, SLA).
 */
export function TicketProperties({
  status,
  priority,
  assignee,
  agents,
  update,
  details = [],
  disabled = false,
  labels: custom,
  className,
}: {
  status: TicketStatus
  priority: TicketPriority
  /** The assigned agent; one of `agents`, or undefined when unassigned. */
  assignee?: string
  /** The agents a ticket can be assigned to. */
  agents: string[]
  /** A Server Action receiving the one changed field. */
  update: Action
  /** Read-only selects (no permission, or a closed ticket). */
  disabled?: boolean
  /** Rows below the selects. */
  details?: { label: React.ReactNode; value: React.ReactNode }[]
  labels?: Partial<TicketPropertiesLabels>
  className?: string
}) {
  const labels = { ...TICKET_PROPERTIES_LABELS, ...custom }
  const statuses = { ...TICKET_STATUS_LABELS, ...labels.statuses }
  const priorities = { ...TICKET_PRIORITY_LABELS, ...labels.priorities }
  return (
    <div
      data-slot="ticket-properties"
      className={cn("flex flex-col gap-4", className)}
    >
      <AutoSelect
        update={update}
        name="status"
        label={labels.status}
        value={status}
        saved={labels.saved}
        disabled={disabled}
        options={STATUSES.map((s) => ({ value: s, label: statuses[s] }))}
      />
      <AutoSelect
        update={update}
        name="priority"
        label={labels.priority}
        value={priority}
        saved={labels.saved}
        disabled={disabled}
        options={PRIORITIES.map((p) => ({ value: p, label: priorities[p] }))}
      />
      <AutoSelect
        update={update}
        name="assignee"
        label={labels.assignee}
        value={assignee ?? ""}
        saved={labels.saved}
        disabled={disabled}
        options={[
          { value: "", label: labels.unassigned },
          ...agents.map((a) => ({ value: a, label: a })),
          // Keep an assignee who is no longer in the list selectable instead of showing "Unassigned".
          ...(assignee && !agents.includes(assignee)
            ? [{ value: assignee, label: assignee }]
            : []),
        ]}
      />
      {details.length > 0 && (
        <dl className="flex flex-col gap-3 border-t pt-4 text-sm">
          {details.map((row, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{row.label}</dt>
              <dd className="min-w-0 break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
