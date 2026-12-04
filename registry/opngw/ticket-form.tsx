"use client"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  TICKET_PRIORITY_LABELS,
  type TicketPriority,
} from "@/components/opngw/ticket-badges"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"

/** The texts of the request form. */
export interface TicketFormLabels {
  name: string
  subject: string
  category: string
  priority: string
  description: string
  descriptionHint: string
  attachments: string
  attachmentsHint: string
  submit: string
  pending: string
  priorities?: Partial<Record<TicketPriority, string>>
}

export const TICKET_FORM_LABELS: TicketFormLabels = {
  name: "Your name",
  subject: "Subject",
  category: "Topic",
  priority: "How urgent is it?",
  description: "What happened?",
  descriptionHint: "Steps, what you expected and what you saw.",
  attachments: "Attachments",
  attachmentsHint: "Screenshots or logs, up to 5 files of 10 MB.",
  submit: "Submit request",
  pending: "Submitting…",
}

/**
 * A support request form for the public: name, subject, topic, urgency, description and
 * attachments. Submits `name`, `subject`, `category`, `priority`, `description` and `files` to
 * `submit` (a Server Action that creates the ticket and redirects to its page).
 */
export function TicketForm({
  submit,
  categories,
  labels: custom,
  className,
}: {
  submit: Action
  /** The topics to choose from. */
  categories: { value: string; label: string }[]
  labels?: Partial<TicketFormLabels>
  className?: string
}) {
  const labels = { ...TICKET_FORM_LABELS, ...custom }
  const priorities = { ...TICKET_PRIORITY_LABELS, ...labels.priorities }
  return (
    <ActionForm
      action={submit}
      submit={labels.submit}
      pendingLabel={labels.pending}
      success={false}
      size="lg"
      className={className}
      layout={({ outcome, button }) => (
        <FieldGroup>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="ticket-name">{labels.name}</FieldLabel>
              <Input
                id="ticket-name"
                name="name"
                autoComplete="name"
                required
                maxLength={120}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="ticket-category">
                {labels.category}
              </FieldLabel>
              <NativeSelect
                id="ticket-category"
                name="category"
                className="w-full"
                defaultValue={categories[0]?.value}
              >
                {categories.map((c) => (
                  <NativeSelectOption key={c.value} value={c.value}>
                    {c.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="ticket-subject">{labels.subject}</FieldLabel>
            <Input
              id="ticket-subject"
              name="subject"
              required
              maxLength={200}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="ticket-priority">{labels.priority}</FieldLabel>
            <NativeSelect
              id="ticket-priority"
              name="priority"
              defaultValue="normal"
              className="w-full sm:w-56"
            >
              {(["low", "normal", "high", "urgent"] as const).map((p) => (
                <NativeSelectOption key={p} value={p}>
                  {priorities[p]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="ticket-description">
              {labels.description}
            </FieldLabel>
            <Textarea
              id="ticket-description"
              name="description"
              required
              rows={6}
              maxLength={10000}
            />
            <FieldDescription>{labels.descriptionHint}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="ticket-files">{labels.attachments}</FieldLabel>
            <Input id="ticket-files" name="files" type="file" multiple />
            <FieldDescription>{labels.attachmentsHint}</FieldDescription>
          </Field>
          {outcome}
          <div className="flex justify-end">{button}</div>
        </FieldGroup>
      )}
    />
  )
}
