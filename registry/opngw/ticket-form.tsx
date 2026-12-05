"use client"

import * as React from "react"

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
  /** Shown when `collectEmail` is on. */
  email?: string
  emailHint?: string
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
  email: "Email",
  emailHint: "We reply to this address.",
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
 * `submit` (a Server Action that creates the ticket and redirects to its page). `collectEmail`
 * adds a required `email` field for visitors who are not signed in.
 */
export function TicketForm({
  submit,
  categories,
  collectEmail = false,
  defaults = {},
  labels: custom,
  className,
}: {
  /** A Server Action receiving the fields; it creates the ticket and redirects. */
  submit: Action
  /** The topics to choose from. */
  categories: { value: string; label: string }[]
  /** Asks for a reply address (public form without sign-in). */
  collectEmail?: boolean
  /** Prefilled values, e.g. the signed-in customer's name or the topic from a help article. */
  defaults?: {
    name?: string
    email?: string
    category?: string
    subject?: string
    priority?: TicketPriority
  }
  labels?: Partial<TicketFormLabels>
  className?: string
}) {
  const labels = { ...TICKET_FORM_LABELS, ...custom }
  const priorities = { ...TICKET_PRIORITY_LABELS, ...labels.priorities }
  const id = React.useId()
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
              <FieldLabel htmlFor={`${id}-name`}>{labels.name}</FieldLabel>
              <Input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                defaultValue={defaults.name}
                required
                maxLength={120}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-category`}>
                {labels.category}
              </FieldLabel>
              <NativeSelect
                id={`${id}-category`}
                name="category"
                className="w-full"
                defaultValue={defaults.category ?? categories[0]?.value}
              >
                {categories.map((c) => (
                  <NativeSelectOption key={c.value} value={c.value}>
                    {c.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          </div>
          {collectEmail && (
            <Field>
              <FieldLabel htmlFor={`${id}-email`}>{labels.email}</FieldLabel>
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={defaults.email}
                required
                maxLength={254}
                aria-describedby={`${id}-email-hint`}
              />
              {labels.emailHint && (
                <FieldDescription id={`${id}-email-hint`}>
                  {labels.emailHint}
                </FieldDescription>
              )}
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor={`${id}-subject`}>{labels.subject}</FieldLabel>
            <Input
              id={`${id}-subject`}
              name="subject"
              defaultValue={defaults.subject}
              required
              maxLength={200}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-priority`}>
              {labels.priority}
            </FieldLabel>
            <NativeSelect
              id={`${id}-priority`}
              name="priority"
              defaultValue={defaults.priority ?? "normal"}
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
            <FieldLabel htmlFor={`${id}-description`}>
              {labels.description}
            </FieldLabel>
            <Textarea
              id={`${id}-description`}
              name="description"
              required
              rows={6}
              maxLength={10000}
              aria-describedby={`${id}-description-hint`}
            />
            <FieldDescription id={`${id}-description-hint`}>
              {labels.descriptionHint}
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-files`}>
              {labels.attachments}
            </FieldLabel>
            <Input
              id={`${id}-files`}
              name="files"
              type="file"
              multiple
              aria-describedby={`${id}-files-hint`}
            />
            <FieldDescription id={`${id}-files-hint`}>
              {labels.attachmentsHint}
            </FieldDescription>
          </Field>
          {outcome}
          <div className="flex justify-end">{button}</div>
        </FieldGroup>
      )}
    />
  )
}
