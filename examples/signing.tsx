"use client"

// Sample data of the signing examples and blocks: a three-page service agreement
// (public/examples/service-agreement.pdf), its recipients and template, a set of envelopes in
// every status, and `SigningDemo`, the in-memory flow prepare → sign → completed.
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FileSignatureIcon,
  FileTextIcon,
  InboxIcon,
  PenLineIcon,
  PlusIcon,
  SendIcon,
} from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import {
  EnvelopeDetail,
  EnvelopeList,
  type Envelope,
  type EnvelopeRecipient,
} from "@/components/opngw/envelope-status"
import { PdfViewer } from "@/components/opngw/pdf-viewer"
import {
  stampSignedPdf,
  type SignatureImage,
  type SigningAuditEvent,
  type SigningField,
  type SigningRecipient,
  type SigningTemplate,
  type SigningValue,
} from "@/components/opngw/signed-pdf"
import {
  SigningFieldEditor,
  canFill,
} from "@/components/opngw/signing-field-editor"
import {
  SigningRecipients,
  type SigningRecipientsValue,
} from "@/components/opngw/signing-recipients"
import { SigningView } from "@/components/opngw/signing-view"
import { SiteHeader } from "@/components/opngw/site-header"
import { Stepper } from "@/components/opngw/stepper"
import { UploadDropzone } from "@/components/opngw/upload-dropzone"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export const SAMPLE_PDF = "/examples/service-agreement.pdf"
export const SAMPLE_PDF_NAME = "Service agreement SA-2026-0412.pdf"

export const SAMPLE_SENDER = {
  name: "Lena Brandt",
  email: "lena.brandt@northwind.example",
}

export const SAMPLE_RECIPIENTS: SigningRecipient[] = [
  {
    id: "r-provider",
    name: "Maya Fischer",
    email: "maya.fischer@northwind.example",
    role: "signer",
    color: "#2563eb",
  },
  {
    id: "r-client",
    name: "Daniel Okafor",
    email: "daniel.okafor@acme.example",
    role: "signer",
    color: "#d97706",
  },
  {
    id: "r-legal",
    name: "Priya Raman",
    email: "legal@acme.example",
    role: "cc",
    color: "#059669",
  },
]

const P = "r-provider"
const C = "r-client"
const initials = (page: number): SigningField[] => [
  {
    id: `f-ini-p${page}`,
    type: "initials",
    recipientId: P,
    page,
    x: 330,
    y: 692,
    width: 60,
    height: 26,
    required: true,
  },
  {
    id: `f-ini-c${page}`,
    type: "initials",
    recipientId: C,
    page,
    x: 440,
    y: 692,
    width: 60,
    height: 26,
    required: true,
  },
]

/** The template of the sample agreement: initials on every page, signature block on page 3. */
export const SAMPLE_TEMPLATE: SigningTemplate = {
  version: 1,
  pages: [
    { width: 612, height: 792 },
    { width: 612, height: 792 },
    { width: 612, height: 792 },
  ],
  fields: [
    ...initials(1),
    ...initials(2),
    {
      id: "f-plan",
      type: "radio",
      recipientId: C,
      page: 3,
      x: 72,
      y: 148,
      width: 200,
      height: 54,
      required: true,
      label: "Support plan",
      options: [
        "Business (8x5)",
        "Premium (24x7)",
        "Enterprise (24x7, named engineer)",
      ],
    },
    {
      id: "f-billing",
      type: "email",
      recipientId: C,
      page: 3,
      x: 330,
      y: 150,
      width: 210,
      height: 20,
      required: true,
      label: "Billing contact e-mail",
      defaultValue: "billing@acme.example",
    },
    {
      id: "f-schedules",
      type: "checkbox",
      recipientId: C,
      page: 3,
      x: 72,
      y: 207,
      width: 14,
      height: 14,
      required: true,
      label: "Accept Schedules A to C",
    },
    {
      id: "f-sig-p",
      type: "signature",
      recipientId: P,
      page: 3,
      x: 72,
      y: 284,
      width: 180,
      height: 42,
      required: true,
    },
    {
      id: "f-name-p",
      type: "name",
      recipientId: P,
      page: 3,
      x: 72,
      y: 348,
      width: 210,
      height: 18,
      required: true,
    },
    {
      id: "f-date-p",
      type: "date",
      recipientId: P,
      page: 3,
      x: 72,
      y: 388,
      width: 120,
      height: 18,
      required: true,
      readOnly: true,
    },
    {
      id: "f-sig-c",
      type: "signature",
      recipientId: C,
      page: 3,
      x: 330,
      y: 284,
      width: 180,
      height: 42,
      required: true,
    },
    {
      id: "f-name-c",
      type: "name",
      recipientId: C,
      page: 3,
      x: 330,
      y: 348,
      width: 210,
      height: 18,
      required: true,
    },
    {
      id: "f-date-c",
      type: "date",
      recipientId: C,
      page: 3,
      x: 330,
      y: 388,
      width: 120,
      height: 18,
      required: true,
      readOnly: true,
    },
    {
      id: "f-seal",
      type: "stamp",
      recipientId: C,
      page: 3,
      x: 334,
      y: 470,
      width: 112,
      height: 80,
      required: false,
      label: "Company seal",
    },
    ...initials(3),
  ],
}

const UA_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36"
const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1"

const person = (r: { name: string; email: string }) => ({
  name: r.name,
  email: r.email,
})

const rec = (
  r: SigningRecipient,
  status: EnvelopeRecipient["status"],
  extra: Partial<EnvelopeRecipient> = {}
): EnvelopeRecipient => ({ ...r, status, ...extra })

const ev = (
  id: string,
  action: SigningAuditEvent["action"],
  at: string,
  extra: Partial<SigningAuditEvent> = {}
): SigningAuditEvent => ({ id, action, at, ...extra })

const [maya, daniel, priya] = SAMPLE_RECIPIENTS
const jonas = {
  id: "r-jonas",
  name: "Jonas Alvarez",
  email: "jonas.alvarez@mail.example",
  role: "signer" as const,
  color: "#2563eb",
}
const hr = {
  id: "r-hr",
  name: "Sofia Lindqvist",
  email: "sofia.lindqvist@northwind.example",
  role: "approver" as const,
  color: "#7c3aed",
}
const globex = {
  id: "r-globex",
  name: "Hank Scorpio",
  email: "hank@globex.example",
  role: "signer" as const,
  color: "#db2777",
}
const vendor = {
  id: "r-vendor",
  name: "Ana Costa",
  email: "ana.costa@initech.example",
  role: "signer" as const,
  color: "#0891b2",
}

/** The live sample envelope: sent, Maya signs first, then Daniel; Priya gets a copy. */
export const SAMPLE_ENVELOPE: Envelope = {
  id: "env-0412",
  title: "Service agreement: Acme Industries",
  status: "sent",
  sender: SAMPLE_SENDER,
  createdAt: "2026-12-01T09:12:00Z",
  sentAt: "2026-12-01T09:20:00Z",
  expiresAt: "2026-12-31T23:59:00Z",
  reminders: { everyDays: 3, nextAt: "2026-12-07T09:20:00Z" },
  order: "sequential",
  documentName: SAMPLE_PDF_NAME,
  recipients: [
    rec(maya, "sent"),
    rec(daniel, "waiting"),
    rec(priya, "waiting"),
  ],
  events: [
    ev("e1", "created", "2026-12-01T09:12:00Z", {
      actor: SAMPLE_SENDER,
      ip: "198.51.100.7",
      userAgent: UA_MAC,
    }),
    ev("e2", "sent", "2026-12-01T09:20:00Z", {
      actor: SAMPLE_SENDER,
      ip: "198.51.100.7",
      userAgent: UA_MAC,
      detail: "To Maya Fischer (1 of 2)",
    }),
  ],
}

/** Envelopes in every status for the list. */
export const SAMPLE_ENVELOPES: Envelope[] = [
  SAMPLE_ENVELOPE,
  {
    id: "env-0398",
    title: "Mutual NDA: Globex Corporation",
    status: "completed",
    sender: SAMPLE_SENDER,
    createdAt: "2026-11-24T08:02:00Z",
    sentAt: "2026-11-24T08:05:00Z",
    completedAt: "2026-11-25T16:41:00Z",
    order: "parallel",
    documentName: "Mutual NDA.pdf",
    recipients: [
      rec(maya, "signed", {
        viewedAt: "2026-11-24T10:11:00Z",
        signedAt: "2026-11-24T10:14:00Z",
      }),
      rec(globex, "signed", {
        viewedAt: "2026-11-25T16:30:00Z",
        signedAt: "2026-11-25T16:41:00Z",
      }),
    ],
    events: [
      ev("n1", "created", "2026-11-24T08:02:00Z", { actor: SAMPLE_SENDER }),
      ev("n2", "sent", "2026-11-24T08:05:00Z", { actor: SAMPLE_SENDER }),
      ev("n3", "opened", "2026-11-24T10:11:00Z", {
        actor: person(maya),
        ip: "198.51.100.23",
        userAgent: UA_MAC,
      }),
      ev("n4", "signed", "2026-11-24T10:14:00Z", {
        actor: person(maya),
        ip: "198.51.100.23",
        userAgent: UA_MAC,
      }),
      ev("n5", "opened", "2026-11-25T16:30:00Z", {
        actor: person(globex),
        ip: "203.0.113.88",
        userAgent: UA_IPHONE,
      }),
      ev("n6", "signed", "2026-11-25T16:41:00Z", {
        actor: person(globex),
        ip: "203.0.113.88",
        userAgent: UA_IPHONE,
      }),
      ev("n7", "completed", "2026-11-25T16:41:00Z", {
        detail: "Copies sent to all recipients",
      }),
    ],
  },
  {
    id: "env-0405",
    title: "Offer letter: Jonas Alvarez",
    status: "partially-signed",
    sender: SAMPLE_SENDER,
    createdAt: "2026-11-28T13:00:00Z",
    sentAt: "2026-11-28T13:04:00Z",
    expiresAt: "2026-12-12T23:59:00Z",
    reminders: { everyDays: 2, nextAt: "2026-12-06T13:04:00Z" },
    order: "sequential",
    documentName: "Offer letter.pdf",
    recipients: [
      rec(hr, "approved", {
        viewedAt: "2026-11-28T14:20:00Z",
        signedAt: "2026-11-28T14:22:00Z",
      }),
      rec(jonas, "viewed", { viewedAt: "2026-12-02T19:45:00Z" }),
    ],
    events: [
      ev("o1", "created", "2026-11-28T13:00:00Z", { actor: SAMPLE_SENDER }),
      ev("o2", "sent", "2026-11-28T13:04:00Z", { actor: SAMPLE_SENDER }),
      ev("o3", "opened", "2026-11-28T14:20:00Z", {
        actor: person(hr),
        ip: "198.51.100.41",
        userAgent: UA_MAC,
      }),
      ev("o4", "approved", "2026-11-28T14:22:00Z", {
        actor: person(hr),
        ip: "198.51.100.41",
        userAgent: UA_MAC,
      }),
      ev("o5", "opened", "2026-12-02T19:45:00Z", {
        actor: person(jonas),
        ip: "203.0.113.150",
        userAgent: UA_IPHONE,
      }),
      ev("o6", "reminded", "2026-12-04T13:04:00Z", {
        detail: "Automatic reminder to Jonas Alvarez",
      }),
    ],
  },
  {
    id: "env-0401",
    title: "Vendor onboarding: Initech",
    status: "declined",
    sender: SAMPLE_SENDER,
    createdAt: "2026-11-26T09:00:00Z",
    sentAt: "2026-11-26T09:02:00Z",
    order: "parallel",
    recipients: [
      rec(vendor, "declined", {
        viewedAt: "2026-11-27T11:00:00Z",
        declineReason: "Payment terms must be 45 days.",
      }),
    ],
    events: [
      ev("v1", "created", "2026-11-26T09:00:00Z", { actor: SAMPLE_SENDER }),
      ev("v2", "sent", "2026-11-26T09:02:00Z", { actor: SAMPLE_SENDER }),
      ev("v3", "opened", "2026-11-27T11:00:00Z", {
        actor: person(vendor),
        ip: "203.0.113.9",
        userAgent: UA_MAC,
      }),
      ev("v4", "declined", "2026-11-27T11:03:00Z", {
        actor: person(vendor),
        ip: "203.0.113.9",
        detail: "Payment terms must be 45 days.",
      }),
    ],
  },
  {
    id: "env-0377",
    title: "Lease renewal 2027",
    status: "expired",
    sender: SAMPLE_SENDER,
    createdAt: "2026-10-20T10:00:00Z",
    sentAt: "2026-10-20T10:01:00Z",
    expiresAt: "2026-11-19T23:59:00Z",
    order: "sequential",
    recipients: [rec(globex, "sent")],
    events: [
      ev("l1", "created", "2026-10-20T10:00:00Z", { actor: SAMPLE_SENDER }),
      ev("l2", "sent", "2026-10-20T10:01:00Z", { actor: SAMPLE_SENDER }),
      ev("l3", "expired", "2026-11-19T23:59:00Z"),
    ],
  },
  {
    id: "env-0410",
    title: "Q1 pricing addendum",
    status: "draft",
    sender: SAMPLE_SENDER,
    createdAt: "2026-12-03T15:30:00Z",
    order: "sequential",
    recipients: [rec(daniel, "waiting")],
    events: [
      ev("q1", "created", "2026-12-03T15:30:00Z", { actor: SAMPLE_SENDER }),
    ],
  },
  {
    id: "env-0366",
    title: "Consulting statement of work",
    status: "voided",
    sender: SAMPLE_SENDER,
    createdAt: "2026-10-02T08:00:00Z",
    sentAt: "2026-10-02T08:03:00Z",
    order: "parallel",
    voidReason: "Replaced by a new version with the corrected scope.",
    recipients: [rec(vendor, "sent")],
    events: [
      ev("c1", "created", "2026-10-02T08:00:00Z", { actor: SAMPLE_SENDER }),
      ev("c2", "sent", "2026-10-02T08:03:00Z", { actor: SAMPLE_SENDER }),
      ev("c3", "voided", "2026-10-03T09:12:00Z", {
        actor: SAMPLE_SENDER,
        detail: "Replaced by a new version with the corrected scope.",
      }),
    ],
  },
]

/* ------------------------------------------------------------------------------------------ */
/* The demo flow                                                                               */
/* ------------------------------------------------------------------------------------------ */

/** An envelope of the demo with what signing needs. */
interface DemoEnvelope extends Envelope {
  src?: string
  template?: SigningTemplate
  values: Record<string, SigningValue>
  signatures: Record<string, SignatureImage>
}

type View =
  | { kind: "prepare" }
  | { kind: "sign"; envelope: string; recipient: string }
  | { kind: "envelopes"; envelope?: string }

const DEMO_IP = "203.0.113.24"
let counter = 0
const nextId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${++counter}`

function withData(envelope: Envelope): DemoEnvelope {
  return envelope.id === SAMPLE_ENVELOPE.id
    ? {
        ...envelope,
        src: SAMPLE_PDF,
        template: SAMPLE_TEMPLATE,
        values: {},
        signatures: {},
      }
    : { ...envelope, values: {}, signatures: {} }
}

/** The recipients who may sign now: everyone open (parallel) or the first open one (sequential). */
function signable(envelope: Envelope): EnvelopeRecipient[] {
  if (!["sent", "viewed", "partially-signed"].includes(envelope.status))
    return []
  const open = envelope.recipients.filter(
    (r) => canFill(r) && (r.status === "sent" || r.status === "viewed")
  )
  return envelope.order === "parallel" ? open : open.slice(0, 1)
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

const STEPS = ["Document", "Recipients", "Fields", "Review and send"]

/**
 * The whole e-signature flow in memory: prepare (upload, recipients, fields, send), sign as each
 * recipient, and the envelope with its audit trail until it is completed and the stamped PDF can
 * be downloaded. `start` picks the first screen.
 */
export function SigningDemo({
  start,
}: {
  start: "prepare" | "sign" | "envelopes"
}) {
  const [envelopes, setEnvelopes] = React.useState<DemoEnvelope[]>(() => {
    const list = SAMPLE_ENVELOPES.map(withData)
    if (start !== "sign") return list
    // Opening the signing view is an audit event.
    return list.map((e) =>
      e.id === SAMPLE_ENVELOPE.id
        ? {
            ...e,
            status: "viewed",
            recipients: e.recipients.map((r) =>
              r.id === maya.id
                ? { ...r, status: "viewed", viewedAt: "2026-12-05T08:00:00Z" }
                : r
            ),
            events: [
              ...e.events,
              ev("e3", "opened", "2026-12-05T08:00:00Z", {
                actor: person(maya),
                ip: DEMO_IP,
                userAgent: UA_MAC,
              }),
            ],
          }
        : e
    )
  })
  const [view, setView] = React.useState<View>(
    start === "prepare"
      ? { kind: "prepare" }
      : start === "sign"
        ? { kind: "sign", envelope: SAMPLE_ENVELOPE.id, recipient: maya.id }
        : { kind: "envelopes", envelope: SAMPLE_ENVELOPE.id }
  )
  const [signed, setSigned] = React.useState<{
    url: string
    title: string
  } | null>(null)
  const [busy, setBusy] = React.useState(false)

  const update = (id: string, change: (e: DemoEnvelope) => DemoEnvelope) =>
    setEnvelopes((list) => list.map((e) => (e.id === id ? change(e) : e)))

  const openSigning = (
    envelope: DemoEnvelope,
    recipient: EnvelopeRecipient
  ) => {
    const now = new Date().toISOString()
    update(envelope.id, (e) => ({
      ...e,
      status: e.status === "sent" ? "viewed" : e.status,
      recipients: e.recipients.map((r) =>
        r.id === recipient.id && r.status === "sent"
          ? { ...r, status: "viewed", viewedAt: now }
          : r
      ),
      events: [
        ...e.events,
        ev(nextId("ev"), "opened", now, {
          actor: person(recipient),
          ip: DEMO_IP,
          userAgent: navigator.userAgent,
        }),
      ],
    }))
    setView({ kind: "sign", envelope: envelope.id, recipient: recipient.id })
  }

  const complete = (
    envelope: DemoEnvelope,
    recipient: EnvelopeRecipient,
    result: {
      values: Record<string, SigningValue>
      signatures: Record<string, SignatureImage>
    }
  ) => {
    const now = new Date().toISOString()
    update(envelope.id, (e) => {
      let recipients = e.recipients.map((r) =>
        r.id === recipient.id
          ? {
              ...r,
              status:
                r.role === "approver"
                  ? ("approved" as const)
                  : ("signed" as const),
              signedAt: now,
            }
          : r
      )
      const remaining = recipients.filter(
        (r) => canFill(r) && r.status !== "signed" && r.status !== "approved"
      )
      const events = [
        ...e.events,
        ev(
          nextId("ev"),
          recipient.role === "approver" ? "approved" : "signed",
          now,
          {
            actor: person(recipient),
            ip: DEMO_IP,
            userAgent: navigator.userAgent,
          }
        ),
      ]
      if (remaining.length === 0) {
        recipients = recipients.map((r) =>
          canFill(r) ? r : { ...r, status: "copied" as const }
        )
        events.push(
          ev(nextId("ev"), "completed", now, {
            detail: "Copies sent to all recipients",
          })
        )
      } else if (e.order === "sequential") {
        const following = remaining[0]
        recipients = recipients.map((r) =>
          r.id === following.id ? { ...r, status: "sent" as const } : r
        )
        events.push(
          ev(nextId("ev"), "sent", now, {
            detail: `To ${following.name} (${recipients.filter(canFill).findIndex((r) => r.id === following.id) + 1} of ${recipients.filter(canFill).length})`,
          })
        )
      }
      return {
        ...e,
        recipients,
        events,
        status: remaining.length === 0 ? "completed" : "partially-signed",
        completedAt: remaining.length === 0 ? now : undefined,
        values: { ...e.values, ...result.values },
        signatures: { ...e.signatures, ...result.signatures },
      }
    })
    setView({ kind: "envelopes", envelope: envelope.id })
  }

  const decline = (
    envelope: DemoEnvelope,
    recipient: EnvelopeRecipient,
    reason: string
  ) => {
    const now = new Date().toISOString()
    update(envelope.id, (e) => ({
      ...e,
      status: "declined",
      recipients: e.recipients.map((r) =>
        r.id === recipient.id
          ? { ...r, status: "declined", declineReason: reason }
          : r
      ),
      events: [
        ...e.events,
        ev(nextId("ev"), "declined", now, {
          actor: person(recipient),
          ip: DEMO_IP,
          detail: reason,
        }),
      ],
    }))
    setView({ kind: "envelopes", envelope: envelope.id })
  }

  const download = async (envelope: DemoEnvelope) => {
    if (!envelope.src || !envelope.template) return
    setBusy(true)
    try {
      const bytes = new Uint8Array(
        await (await fetch(envelope.src)).arrayBuffer()
      )
      const stamped = await stampSignedPdf(
        bytes,
        envelope.template,
        envelope.values,
        envelope.signatures,
        {
          envelopeId: envelope.id,
          title: envelope.title,
          documentName: envelope.documentName,
          sender: envelope.sender,
          // The IP of each recipient's signing event goes onto the certificate.
          recipients: envelope.recipients.map((r) => ({
            ...r,
            ip: [...envelope.events]
              .reverse()
              .find(
                (e) =>
                  (e.action === "signed" || e.action === "approved") &&
                  e.actor?.email === r.email
              )?.ip,
          })),
          events: envelope.events,
        }
      )
      if (signed) URL.revokeObjectURL(signed.url)
      const url = URL.createObjectURL(
        new Blob([stamped.slice().buffer], { type: "application/pdf" })
      )
      setSigned({ url, title: `${envelope.title} (signed).pdf` })
    } finally {
      setBusy(false)
    }
  }

  const send = (
    draft: Omit<
      DemoEnvelope,
      "id" | "events" | "status" | "createdAt" | "sentAt" | "sender"
    >
  ) => {
    const now = new Date().toISOString()
    const id = nextId("env")
    const fillers = draft.recipients.filter(canFill)
    const recipients = draft.recipients.map((r) =>
      canFill(r) && (draft.order === "parallel" || r.id === fillers[0]?.id)
        ? { ...r, status: "sent" as const }
        : r
    )
    const envelope: DemoEnvelope = {
      ...draft,
      id,
      status: "sent",
      sender: SAMPLE_SENDER,
      createdAt: now,
      sentAt: now,
      recipients,
      events: [
        ev(nextId("ev"), "created", now, {
          actor: SAMPLE_SENDER,
          ip: DEMO_IP,
          userAgent: navigator.userAgent,
        }),
        ev(nextId("ev"), "sent", now, {
          actor: SAMPLE_SENDER,
          ip: DEMO_IP,
          userAgent: navigator.userAgent,
          detail:
            draft.order === "parallel"
              ? `To ${fillers.length} recipients at once`
              : `To ${fillers[0]?.name} (1 of ${fillers.length})`,
        }),
      ],
    }
    setEnvelopes((list) => [envelope, ...list])
    setView({ kind: "envelopes", envelope: id })
  }

  const current =
    view.kind !== "prepare"
      ? envelopes.find((e) => e.id === view.envelope)
      : undefined

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <FileSignatureIcon aria-hidden className="size-5" /> Sign
          </>
        }
        actions={
          <div className="flex gap-1.5">
            <Button
              variant={view.kind === "envelopes" ? "secondary" : "ghost"}
              size="sm"
              onClick={() =>
                setView({ kind: "envelopes", envelope: current?.id })
              }
            >
              <InboxIcon aria-hidden /> Envelopes
            </Button>
            <Button
              variant={view.kind === "prepare" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView({ kind: "prepare" })}
            >
              <PlusIcon aria-hidden /> New envelope
            </Button>
          </div>
        }
      />

      {view.kind === "prepare" && (
        <Prepare
          onSend={send}
          onCancel={() => setView({ kind: "envelopes" })}
        />
      )}

      {view.kind === "sign" &&
        current?.src &&
        current.template &&
        (() => {
          const recipient = current.recipients.find(
            (r) => r.id === view.recipient
          )
          if (!recipient) return null
          return (
            <main className="flex min-h-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2 text-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setView({ kind: "envelopes", envelope: current.id })
                  }
                >
                  <ArrowLeftIcon aria-hidden /> Back
                </Button>
                <span className="font-medium">{current.title}</span>
                <span className="text-muted-foreground">
                  Signing as{" "}
                  <span
                    className="font-medium"
                    style={{ color: recipient.color }}
                  >
                    {recipient.name}
                  </span>
                </span>
              </div>
              <SigningView
                key={`${current.id}-${recipient.id}`}
                src={current.src}
                template={current.template}
                recipient={recipient}
                recipients={current.recipients}
                context={{
                  values: current.values,
                  signatures: current.signatures,
                }}
                onComplete={(result) => complete(current, recipient, result)}
                onDecline={(reason) => decline(current, recipient, reason)}
                className="h-[calc(100svh-7.5rem)]"
              />
            </main>
          )
        })()}

      {view.kind === "envelopes" && (
        <main className="mx-auto grid w-full max-w-7xl flex-1 gap-6 p-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:p-6">
          <EnvelopeList
            envelopes={envelopes}
            selected={current?.id}
            onSelect={(e) => setView({ kind: "envelopes", envelope: e.id })}
          />
          {current ? (
            <EnvelopeDetail
              envelope={current}
              onRemind={(e) =>
                update(e.id, (x) => ({
                  ...x,
                  events: [
                    ...x.events,
                    ev(nextId("ev"), "reminded", new Date().toISOString(), {
                      actor: SAMPLE_SENDER,
                      detail: `To ${
                        signable(x)
                          .map((r) => r.name)
                          .join(", ") || "open recipients"
                      }`,
                    }),
                  ],
                }))
              }
              onResend={(e) =>
                update(e.id, (x) => ({
                  ...x,
                  status: x.status === "expired" ? "sent" : x.status,
                  events: [
                    ...x.events,
                    ev(nextId("ev"), "resent", new Date().toISOString(), {
                      actor: SAMPLE_SENDER,
                    }),
                  ],
                }))
              }
              onVoid={(e, reason) =>
                update(e.id, (x) => ({
                  ...x,
                  status: "voided",
                  voidReason: reason,
                  events: [
                    ...x.events,
                    ev(nextId("ev"), "voided", new Date().toISOString(), {
                      actor: SAMPLE_SENDER,
                      detail: reason,
                    }),
                  ],
                }))
              }
              onDownload={current.src ? () => download(current) : undefined}
              recipientActions={(r) =>
                current.src && signable(current).some((s) => s.id === r.id) ? (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => openSigning(current, r)}
                  >
                    <PenLineIcon aria-hidden /> Sign as {r.name.split(" ")[0]}
                  </Button>
                ) : null
              }
            />
          ) : (
            <p className="text-sm text-muted-foreground">Choose an envelope.</p>
          )}
          {busy && (
            <p
              role="status"
              className="text-sm text-muted-foreground lg:col-start-2"
            >
              Stamping the signed PDF…
            </p>
          )}
        </main>
      )}

      <Dialog
        open={signed !== null}
        onOpenChange={(open) => {
          if (!open) setSigned(null)
        }}
      >
        <DialogContent className="sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>{signed?.title}</DialogTitle>
          </DialogHeader>
          {signed && (
            <PdfViewer
              src={signed.url}
              title={signed.title}
              badge="Signed"
              viewportClassName="h-[70vh]"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** The prepare wizard: document, recipients, fields, review and send. */
function Prepare({
  onSend,
  onCancel,
}: {
  onSend: (
    draft: Omit<
      DemoEnvelope,
      "id" | "events" | "status" | "createdAt" | "sentAt" | "sender"
    >
  ) => void
  onCancel: () => void
}) {
  const [step, setStep] = React.useState(0)
  const [doc, setDoc] = React.useState<{ src: string; name: string } | null>(
    null
  )
  const [setup, setSetup] = React.useState<SigningRecipientsValue>({
    recipients: SAMPLE_RECIPIENTS.slice(0, 2).map((r) => ({ ...r })),
    order: "sequential",
    subject: "Please sign: service agreement",
    message: "Hi both, here is the final version we discussed. Thanks!",
  })
  const [template, setTemplate] = React.useState<SigningTemplate | null>(null)
  const [expires, setExpires] = React.useState("30")
  const [reminders, setReminders] = React.useState("3")

  const upload = async (_: FormState, data: FormData): Promise<FormState> => {
    const file = data.get("files")
    if (!(file instanceof File) || file.type !== "application/pdf") {
      return { ok: false, error: "Choose a PDF file." }
    }
    setDoc({ src: URL.createObjectURL(file), name: file.name })
    setTemplate(null)
    setStep(1)
    return { ok: true }
  }

  const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
  const fillers = setup.recipients.filter(canFill)
  const recipientsOk =
    fillers.length > 0 &&
    setup.recipients.every((r) => r.name.trim() && emailOk(r.email))
  const fields = template?.fields ?? []
  const missing = fillers.filter(
    (r) => !fields.some((f) => f.recipientId === r.id)
  )
  const canNext = [
    doc !== null,
    recipientsOk,
    fields.length > 0 && missing.length === 0,
    true,
  ][step]

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stepper steps={STEPS} current={step} label="Prepare the envelope" />
      </div>

      {step === 0 && (
        <section className="grid gap-4 md:grid-cols-2">
          <UploadDropzone
            upload={upload}
            accept="application/pdf"
            maxFiles={1}
            labels={{
              title: "Drop a PDF here",
              hint: "or choose one; one file up to 25 MB.",
              upload: "Use this document",
            }}
          />
          <div className="flex flex-col items-start justify-center gap-3 rounded-xl border p-6">
            <FileTextIcon
              aria-hidden
              className="size-7 text-muted-foreground"
            />
            <p className="text-sm">
              No PDF at hand? Use the three-page sample service agreement; it
              has signature lines and hidden{" "}
              <code className="rounded bg-muted px-1 text-xs">
                {"{{signature:1}}"}
              </code>{" "}
              text tags.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setDoc({ src: SAMPLE_PDF, name: SAMPLE_PDF_NAME })
                setTemplate(null)
                setStep(1)
              }}
            >
              Use the sample contract
            </Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="max-w-3xl">
          <SigningRecipients value={setup} onChange={setSetup} />
        </section>
      )}

      {step === 2 && doc && (
        <section className="flex flex-col gap-2">
          <SigningFieldEditor
            key={`${doc.src}-${fillers.map((r) => r.id).join()}`}
            src={doc.src}
            recipients={setup.recipients}
            defaultFields={template?.fields ?? []}
            onChange={setTemplate}
            className="h-[72svh]"
          />
          {missing.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Add at least one field for{" "}
              {missing.map((r) => r.name).join(" and ")}.
            </p>
          )}
        </section>
      )}

      {step === 3 && doc && template && (
        <section className="grid max-w-3xl gap-5">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Document</dt>
            <dd>{doc.name}</dd>
            <dt className="text-muted-foreground">Subject</dt>
            <dd>{setup.subject}</dd>
            <dt className="text-muted-foreground">Recipients</dt>
            <dd className="flex flex-col gap-1">
              {setup.recipients.map((r, i) => (
                <span key={r.id} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2 rounded-full"
                    style={{ background: r.color }}
                  />
                  {setup.order === "sequential" && `${i + 1}. `}
                  {r.name} &lt;{r.email}&gt; · {r.role} ·{" "}
                  {fields.filter((f) => f.recipientId === r.id).length} fields
                </span>
              ))}
            </dd>
          </dl>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="signing-expires">Expires after</Label>
              <NativeSelect
                id="signing-expires"
                value={expires}
                onChange={(e) => setExpires(e.target.value)}
              >
                <NativeSelectOption value="7">7 days</NativeSelectOption>
                <NativeSelectOption value="30">30 days</NativeSelectOption>
                <NativeSelectOption value="90">90 days</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="signing-reminders">Reminders</Label>
              <NativeSelect
                id="signing-reminders"
                value={reminders}
                onChange={(e) => setReminders(e.target.value)}
              >
                <NativeSelectOption value="0">Off</NativeSelectOption>
                <NativeSelectOption value="1">Every day</NativeSelectOption>
                <NativeSelectOption value="3">Every 3 days</NativeSelectOption>
              </NativeSelect>
            </div>
          </div>
        </section>
      )}

      <div className="flex items-center justify-between gap-2 border-t pt-4">
        <Button
          variant="ghost"
          onClick={() => (step === 0 ? onCancel() : setStep(step - 1))}
        >
          <ArrowLeftIcon aria-hidden /> {step === 0 ? "Cancel" : "Back"}
        </Button>
        {step < 3 ? (
          <Button disabled={!canNext} onClick={() => setStep(step + 1)}>
            Next <ArrowRightIcon aria-hidden />
          </Button>
        ) : (
          <Button
            disabled={!doc || !template}
            onClick={() => {
              if (!doc || !template) return
              const now = Date.now()
              onSend({
                title:
                  capitalize(setup.subject.replace(/^Please sign:\s*/i, "")) ||
                  doc.name,
                documentName: doc.name,
                order: setup.order,
                recipients: setup.recipients.map((r) => ({
                  ...r,
                  status: "waiting" as const,
                })),
                expiresAt: new Date(
                  now + Number(expires) * 86_400_000
                ).toISOString(),
                reminders:
                  reminders === "0"
                    ? undefined
                    : {
                        everyDays: Number(reminders),
                        nextAt: new Date(
                          now + Number(reminders) * 86_400_000
                        ).toISOString(),
                      },
                src: doc.src,
                template,
                values: {},
                signatures: {},
              })
            }}
          >
            <SendIcon aria-hidden /> Send
          </Button>
        )}
      </div>
    </main>
  )
}
