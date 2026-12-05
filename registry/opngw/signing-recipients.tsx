"use client"

import {
  ChevronDownIcon,
  GripVerticalIcon,
  KeyRoundIcon,
  PlusIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import type {
  SigningRecipient,
  SigningRole,
} from "@/components/opngw/signed-pdf"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

/** Arrow keys move the checked option of a radio group (selection follows focus). */
function radioArrows(event: React.KeyboardEvent<HTMLElement>) {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  }
  const step = steps[event.key]
  if (!step) return
  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      '[role="radio"]:not(:disabled)'
    )
  )
  const index = radios.indexOf(document.activeElement as HTMLElement)
  if (index < 0) return
  event.preventDefault()
  const next = radios[(index + step + radios.length) % radios.length]
  next.focus()
  next.click()
}

/** Recipients, routing order and the message of an envelope. */
export interface SigningRecipientsValue {
  recipients: SigningRecipient[]
  /** Sequential: one after another in list order; parallel: all at once. */
  order: "sequential" | "parallel"
  subject: string
  message: string
}

/** The texts of the recipients editor; `{n}` and `{name}` are filled in. */
export interface SigningRecipientsLabels {
  title: string
  order: string
  sequential: string
  parallel: string
  sequentialHint: string
  parallelHint: string
  list: string
  name: string
  email: string
  role: string
  roles: Record<SigningRole, string>
  roleHints: Record<SigningRole, string>
  color: string
  colorOption: string
  more: string
  accessCode: string
  accessCodeHint: string
  move: string
  moved: string
  remove: string
  add: string
  invalidEmail: string
  subject: string
  message: string
  messagePlaceholder: string
}

export const SIGNING_RECIPIENTS_LABELS: SigningRecipientsLabels = {
  title: "Recipients",
  order: "Signing order",
  sequential: "In order",
  parallel: "All at once",
  sequentialHint:
    "Each recipient receives the envelope after the previous one finished.",
  parallelHint: "Everyone receives the envelope at the same time.",
  list: "Recipients",
  name: "Name",
  email: "E-mail",
  role: "Role",
  roles: {
    signer: "Needs to sign",
    approver: "Needs to approve",
    viewer: "Needs to view",
    cc: "Receives a copy",
  },
  roleHints: {
    signer: "Fills in fields and signs.",
    approver: "Reviews and approves; may fill in fields.",
    viewer: "Opens the document; no fields.",
    cc: "Gets the completed document.",
  },
  color: "Colour",
  colorOption: "Colour {n}",
  more: "More options for {name}",
  accessCode: "Access code",
  accessCodeHint:
    "Share it with the recipient separately; they enter it before the document opens.",
  move: "Reorder {name}; use the arrow keys",
  moved: "{name} is now number {n}.",
  remove: "Remove {name}",
  add: "Add recipient",
  invalidEmail: "Enter a valid e-mail address.",
  subject: "Subject",
  message: "Message to all recipients",
  messagePlaceholder: "Optional: a personal note that goes with the e-mail.",
}

/** Distinct recipient colours that work on white paper and in both themes. */
export const SIGNING_COLORS = [
  "#2563eb",
  "#d97706",
  "#059669",
  "#db2777",
  "#7c3aed",
  "#0891b2",
  "#dc2626",
  "#65a30d",
]

/** A blank recipient with the next free colour. */
export function newRecipient(
  existing: SigningRecipient[],
  colors: string[] = SIGNING_COLORS
): SigningRecipient {
  const used = new Set(existing.map((r) => r.color))
  const color =
    colors.find((c) => !used.has(c)) ?? colors[existing.length % colors.length]
  return {
    id: `r-${Math.random().toString(36).slice(2, 9)}`,
    name: "",
    email: "",
    role: "signer",
    color,
  }
}

const ROLES: SigningRole[] = ["signer", "approver", "viewer", "cc"]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * The recipients of an envelope, like the "Add recipients" step of DocuSign: name, e-mail, role
 * (signer, approver, viewer, CC) and a colour per person; sequential or parallel routing with drag
 * (or arrow key) reordering; an optional access code per recipient; subject and personal message.
 * Controlled: `value` and `onChange`.
 */
export function SigningRecipients({
  value,
  onChange,
  colors = SIGNING_COLORS,
  maxRecipients = 20,
  labels: custom,
  className,
}: {
  value: SigningRecipientsValue
  onChange: (next: SigningRecipientsValue) => void
  colors?: string[]
  maxRecipients?: number
  labels?: Partial<SigningRecipientsLabels>
  className?: string
}) {
  const labels = { ...SIGNING_RECIPIENTS_LABELS, ...custom }
  const uid = React.useId()
  const [open, setOpen] = React.useState<string | null>(null)
  const [announce, setAnnounce] = React.useState("")
  const [dragging, setDragging] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLOListElement>(null)
  const { recipients } = value
  const sequential = value.order === "sequential"

  const set = (patch: Partial<SigningRecipientsValue>) =>
    onChange({ ...value, ...patch })
  const update = (id: string, patch: Partial<SigningRecipient>) =>
    set({
      recipients: recipients.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })
  const move = (from: number, to: number) => {
    if (to < 0 || to >= recipients.length || from === to) return recipients
    const next = [...recipients]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    set({ recipients: next })
    setAnnounce(
      labels.moved
        .replace("{name}", item.name || item.email || "")
        .replace("{n}", String(to + 1))
    )
    return next
  }

  const roleOptions: SelectOption[] = ROLES.map((role) => ({
    value: role,
    label: labels.roles[role],
    description: labels.roleHints[role],
  }))

  /** Drag by the handle: the row follows the pointer across the midpoints of its neighbours. */
  const startDrag = (
    event: React.PointerEvent<HTMLButtonElement>,
    id: string
  ) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(id)
  }
  const onDrag = (event: React.PointerEvent<HTMLButtonElement>, id: string) => {
    if (dragging !== id || !listRef.current) return
    const rows = [
      ...listRef.current.querySelectorAll<HTMLElement>(":scope > li"),
    ]
    const from = recipients.findIndex((r) => r.id === id)
    let to = rows.findIndex((row) => {
      const rect = row.getBoundingClientRect()
      return event.clientY < rect.top + rect.height / 2
    })
    if (to < 0) to = rows.length - 1
    else if (to > from) to -= 1
    if (to !== from) move(from, to)
  }

  return (
    <section
      data-slot="signing-recipients"
      aria-labelledby={`${uid}-title`}
      className={cn("@container/recipients flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={`${uid}-title`} className="text-sm font-semibold">
          {labels.title}
        </h3>
        <div className="flex items-center gap-2">
          <span id={`${uid}-order`} className="text-xs text-muted-foreground">
            {labels.order}
          </span>
          <ToggleGroup
            aria-labelledby={`${uid}-order`}
            variant="outline"
            size="sm"
            spacing={0}
            value={[value.order]}
            onValueChange={(next: string[]) => {
              if (next[0])
                set({ order: next[0] as SigningRecipientsValue["order"] })
            }}
          >
            <ToggleGroupItem value="sequential">
              {labels.sequential}
            </ToggleGroupItem>
            <ToggleGroupItem value="parallel">
              {labels.parallel}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        {sequential ? labels.sequentialHint : labels.parallelHint}
      </p>

      <ol
        ref={listRef}
        aria-label={labels.list}
        className="flex flex-col gap-2"
      >
        {recipients.map((recipient, index) => {
          const display = recipient.name || recipient.email || `#${index + 1}`
          const invalid = recipient.email !== "" && !EMAIL.test(recipient.email)
          const expanded = open === recipient.id
          return (
            <li
              key={recipient.id}
              className={cn(
                "rounded-lg border bg-card shadow-xs transition-shadow",
                dragging === recipient.id && "shadow-lg ring-2 ring-primary/40"
              )}
            >
              <div className="flex flex-wrap items-start gap-2 p-2 @xl/recipients:flex-nowrap">
                <div className="flex items-center gap-1 pt-1">
                  <button
                    type="button"
                    aria-label={labels.move.replace("{name}", display)}
                    onPointerDown={(event) => startDrag(event, recipient.id)}
                    onPointerMove={(event) => onDrag(event, recipient.id)}
                    onPointerUp={() => setDragging(null)}
                    onPointerCancel={() => setDragging(null)}
                    onKeyDown={(event) => {
                      const step =
                        event.key === "ArrowUp"
                          ? -1
                          : event.key === "ArrowDown"
                            ? 1
                            : 0
                      if (!step) return
                      event.preventDefault()
                      const button = event.currentTarget
                      move(index, index + step)
                      requestAnimationFrame(() => button.focus())
                    }}
                    className="cursor-grab touch-none rounded p-0.5 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
                  >
                    <GripVerticalIcon aria-hidden className="size-4" />
                  </button>
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: recipient.color }}
                  />
                  {sequential && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-muted text-xs font-medium tabular-nums">
                      {index + 1}
                    </span>
                  )}
                </div>
                <div className="grid min-w-0 flex-1 gap-2 @xl/recipients:grid-cols-[1fr_1.2fr_11rem]">
                  <Input
                    aria-label={labels.name}
                    placeholder={labels.name}
                    value={recipient.name}
                    autoComplete="off"
                    onChange={(event) =>
                      update(recipient.id, { name: event.target.value })
                    }
                  />
                  <div className="flex flex-col gap-1">
                    <Input
                      type="email"
                      aria-label={labels.email}
                      placeholder={labels.email}
                      value={recipient.email}
                      autoComplete="off"
                      aria-invalid={invalid || undefined}
                      aria-describedby={
                        invalid ? `${uid}-${recipient.id}-email` : undefined
                      }
                      onChange={(event) =>
                        update(recipient.id, {
                          email: event.target.value.trim(),
                        })
                      }
                    />
                    {invalid && (
                      <span
                        id={`${uid}-${recipient.id}-email`}
                        className="text-xs text-destructive"
                      >
                        {labels.invalidEmail}
                      </span>
                    )}
                  </div>
                  <SelectBox
                    aria-label={labels.role}
                    options={roleOptions}
                    value={recipient.role}
                    onValueChange={(role) =>
                      role &&
                      update(recipient.id, { role: role as SigningRole })
                    }
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-expanded={expanded}
                    aria-controls={`${uid}-${recipient.id}-more`}
                    aria-label={labels.more.replace("{name}", display)}
                    onClick={() => setOpen(expanded ? null : recipient.id)}
                  >
                    {recipient.accessCode ? (
                      <KeyRoundIcon aria-hidden />
                    ) : (
                      <ChevronDownIcon
                        aria-hidden
                        className={cn(
                          "transition-transform",
                          expanded && "rotate-180"
                        )}
                      />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.remove.replace("{name}", display)}
                    disabled={recipients.length <= 1}
                    onClick={() =>
                      set({
                        recipients: recipients.filter(
                          (r) => r.id !== recipient.id
                        ),
                      })
                    }
                  >
                    <XIcon aria-hidden />
                  </Button>
                </div>
              </div>
              {expanded && (
                <div
                  id={`${uid}-${recipient.id}-more`}
                  className="grid gap-3 border-t px-3 py-3 @xl/recipients:grid-cols-2"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`${uid}-${recipient.id}-code`}>
                      {labels.accessCode}
                    </Label>
                    <Input
                      id={`${uid}-${recipient.id}-code`}
                      value={recipient.accessCode ?? ""}
                      autoComplete="off"
                      onChange={(event) =>
                        update(recipient.id, {
                          accessCode: event.target.value || undefined,
                        })
                      }
                    />
                    <span className="text-xs text-muted-foreground">
                      {labels.accessCodeHint}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span
                      id={`${uid}-${recipient.id}-color`}
                      className="text-sm font-medium"
                    >
                      {labels.color}
                    </span>
                    <div
                      role="radiogroup"
                      aria-labelledby={`${uid}-${recipient.id}-color`}
                      className="flex flex-wrap gap-1.5"
                      onKeyDown={radioArrows}
                    >
                      {colors.map((color, i) => (
                        <button
                          key={color}
                          type="button"
                          role="radio"
                          aria-checked={recipient.color === color}
                          tabIndex={
                            recipient.color === color ||
                            (!colors.includes(recipient.color ?? "") && i === 0)
                              ? 0
                              : -1
                          }
                          aria-label={labels.colorOption.replace(
                            "{n}",
                            String(i + 1)
                          )}
                          onClick={() => update(recipient.id, { color })}
                          className={cn(
                            "size-6 rounded-full ring-offset-2 ring-offset-background outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                            recipient.color === color &&
                              "ring-2 ring-foreground/60"
                          )}
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <span aria-live="polite" className="sr-only">
        {announce}
      </span>
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={recipients.length >= maxRecipients}
          onClick={() => {
            const recipient = newRecipient(recipients, colors)
            set({ recipients: [...recipients, recipient] })
          }}
        >
          <PlusIcon aria-hidden /> {labels.add}
        </Button>
      </div>

      <div className="flex flex-col gap-3 border-t pt-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-subject`}>{labels.subject}</Label>
          <Input
            id={`${uid}-subject`}
            value={value.subject}
            onChange={(event) => set({ subject: event.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${uid}-message`}>{labels.message}</Label>
          <Textarea
            id={`${uid}-message`}
            rows={3}
            value={value.message}
            placeholder={labels.messagePlaceholder}
            onChange={(event) => set({ message: event.target.value })}
          />
        </div>
      </div>
    </section>
  )
}
