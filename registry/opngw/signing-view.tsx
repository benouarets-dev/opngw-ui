"use client"

import {
  CheckIcon,
  ChevronRightIcon,
  PaperclipIcon,
  XCircleIcon,
} from "lucide-react"
import * as React from "react"

import {
  SIGNATURE_PAD_LABELS,
  SignaturePadDialog,
  type SignaturePadLabels,
} from "@/components/opngw/signature-pad"
import type {
  SignatureImage,
  SigningField,
  SigningPageSize,
  SigningRecipient,
  SigningTemplate,
  SigningValue,
} from "@/components/opngw/signed-pdf"
import { hasValue, validateValue } from "@/components/opngw/signed-pdf"
import {
  fieldBox,
  fieldFont,
  SIGNING_FIELD_ICONS,
  SigningPages,
  type SigningDocumentLabels,
} from "@/components/opngw/signing-document"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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

/** What the signer entered: values, signature images and attached files, keyed by field id. */
export interface SigningResult {
  values: Record<string, SigningValue>
  signatures: Record<string, SignatureImage>
  attachments: Record<string, File>
}

/** The texts of the signer view; `{done}`, `{total}`, `{name}` and `{type}` are filled in. */
export interface SigningViewLabels {
  toolbar: string
  progress: string
  start: string
  next: string
  finish: string
  finishing: string
  decline: string
  consent: string
  disclosureTitle: string
  disclosure: string
  consentFirst: string
  sign: string
  initial: string
  stamp: string
  attach: string
  signed: string
  required: string
  invalid: string
  adoptSignature: string
  adoptInitials: string
  adoptStamp: string
  adoptDescription: string
  declineTitle: string
  declineDescription: string
  declineReason: string
  declineConfirm: string
  cancel: string
  field: string
  done: string
  types: Record<SigningField["type"], string>
  pad?: Partial<SignaturePadLabels>
  document?: Partial<SigningDocumentLabels>
}

export const SIGNING_VIEW_LABELS: SigningViewLabels = {
  toolbar: "Signing",
  progress: "{done} of {total}",
  start: "Start",
  next: "Next field",
  finish: "Finish",
  finishing: "Finishing…",
  decline: "Decline",
  consent: "I agree to use electronic records and signatures.",
  disclosureTitle: "Electronic record and signature disclosure",
  disclosure:
    "You are about to sign this document electronically. Your electronic signature has the same effect as a handwritten one where the law allows it. You may ask the sender for a paper copy, and you can withdraw this consent before you finish by declining to sign.",
  consentFirst: "Agree to the disclosure to start.",
  sign: "Sign",
  initial: "Initial",
  stamp: "Add seal",
  attach: "Attach file",
  signed: "Signed",
  required: "Required",
  invalid: "Check this value",
  adoptSignature: "Adopt your signature",
  adoptInitials: "Adopt your initials",
  adoptStamp: "Add your company seal",
  adoptDescription:
    "Adopt it once; the other fields of the same kind reuse it with one click.",
  declineTitle: "Decline to sign",
  declineDescription: "The sender is told that you declined. Tell them why:",
  declineReason: "Reason",
  declineConfirm: "Decline to sign",
  cancel: "Cancel",
  field: "{type} for {name}",
  done: "All required fields are complete. Press Finish to sign.",
  types: {
    signature: "Signature",
    initials: "Initials",
    date: "Date signed",
    name: "Name",
    email: "E-mail",
    text: "Text",
    checkbox: "Checkbox",
    radio: "Choice",
    dropdown: "Choice",
    attachment: "Attachment",
    stamp: "Company seal",
  },
}

const reading = (a: SigningField, b: SigningField) =>
  a.page - b.page || a.y - b.y || a.x - b.x

/** Today as `YYYY-MM-DD`, the default `formatDate`. */
function isoDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * The signer's side of an envelope, like DocuSign's guided signing: the document with this
 * recipient's fields, a toolbar with progress ("3 of 5") and a Start / Next field button that
 * scrolls to and highlights the next open required field, then Finish.
 *
 * - Fields are filled inline; a signature or initials field opens `SignaturePad` once, later
 *   fields of the same kind reuse the adopted image with one press.
 * - Electronic record consent comes first; Decline asks for a reason.
 * - Other recipients' finished fields (`context`) are shown read-only.
 * - Works on phones: the pages fit the width and the toolbar stays on screen.
 *
 * `onComplete` receives `{ values, signatures, attachments }` of this recipient's fields.
 */
export function SigningView({
  src,
  workerSrc,
  template,
  recipient,
  recipients = [recipient],
  context,
  adopted: initialAdopted,
  zoom = 1.3,
  formatDate = isoDate,
  fonts,
  onComplete,
  onDecline,
  labels: custom,
  className,
}: {
  src: string
  workerSrc?: string
  template: SigningTemplate
  /** The person signing now. */
  recipient: SigningRecipient
  /** All recipients, for the colours of other people's fields. */
  recipients?: SigningRecipient[]
  /** Values and signatures of recipients who already finished. */
  context?: Pick<SigningResult, "values" | "signatures">
  /** Signature and initials the signer adopted before. */
  adopted?: { signature?: SignatureImage; initials?: SignatureImage }
  /** CSS pixels per PDF point, before fitting to the width. */
  zoom?: number
  /** Formats the date of "Date signed" fields. */
  formatDate?: (date: Date) => string
  /** Font families of typed signatures. */
  fonts?: string[]
  onComplete: (result: SigningResult) => void | Promise<void>
  onDecline?: (reason: string) => void
  labels?: Partial<SigningViewLabels>
  className?: string
}) {
  const labels = { ...SIGNING_VIEW_LABELS, ...custom }
  const padLabels = { ...SIGNATURE_PAD_LABELS, ...labels.pad }
  const uid = React.useId()
  const mine = React.useMemo(
    () =>
      template.fields
        .filter((f) => f.recipientId === recipient.id)
        .sort(reading),
    [template.fields, recipient.id]
  )
  const others = template.fields.filter((f) => f.recipientId !== recipient.id)

  const [values, setValues] = React.useState<Record<string, SigningValue>>(
    () => {
      const today = formatDate(new Date())
      const initial: Record<string, SigningValue> = {}
      for (const f of mine) {
        if (f.type === "date") initial[f.id] = today
        else if (f.type === "name")
          initial[f.id] = f.defaultValue ?? recipient.name
        else if (f.type === "email")
          initial[f.id] = f.defaultValue ?? recipient.email
        else if (f.type === "checkbox")
          initial[f.id] = f.defaultValue === "true"
        else if (f.defaultValue) initial[f.id] = f.defaultValue
      }
      return initial
    }
  )
  const [signatures, setSignatures] = React.useState<
    Record<string, SignatureImage>
  >({})
  const [attachments, setAttachments] = React.useState<Record<string, File>>({})
  const [adopted, setAdopted] = React.useState<{
    signature?: SignatureImage
    initials?: SignatureImage
    stamp?: SignatureImage
  }>(initialAdopted ?? {})
  const [consent, setConsent] = React.useState(false)
  const [started, setStarted] = React.useState(false)
  const [current, setCurrent] = React.useState<string | null>(null)
  const [pad, setPad] = React.useState<SigningField | null>(null)
  const [declining, setDeclining] = React.useState(false)
  const [reason, setReason] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [touched, setTouched] = React.useState<Set<string>>(new Set())
  const refs = React.useRef(new Map<string, HTMLElement>())

  const valid = (f: SigningField) => {
    const value = values[f.id]
    return typeof value !== "string" || validateValue(f, value)
  }
  const complete = (f: SigningField) => {
    if (f.type === "signature" || f.type === "initials" || f.type === "stamp") {
      return Boolean(signatures[f.id])
    }
    if (f.type === "attachment") return Boolean(attachments[f.id])
    return hasValue(f.type, values[f.id]) && valid(f)
  }
  const requiredFields = mine.filter((f) => f.required && !f.readOnly)
  const done = requiredFields.filter(complete).length
  const allValid = mine.every(valid)
  const finished = done === requiredFields.length && allValid
  const open = requiredFields.filter((f) => !complete(f))

  const goTo = (field: SigningField | undefined) => {
    if (!field) return
    setCurrent(field.id)
    const el = refs.current.get(field.id)
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    el.focus({ preventScroll: true })
  }
  const next = () => {
    setStarted(true)
    const index = current ? mine.findIndex((f) => f.id === current) : -1
    const after = [...mine.slice(index + 1), ...mine.slice(0, index + 1)]
    goTo(after.find((f) => open.includes(f)) ?? open[0])
  }

  const setValue = (field: SigningField, value: SigningValue) => {
    setValues((v) => ({ ...v, [field.id]: value }))
    setCurrent(field.id)
  }
  const kindOf = (field: SigningField) =>
    field.type === "initials"
      ? "initials"
      : field.type === "stamp"
        ? "stamp"
        : "signature"
  const pressSignature = (field: SigningField) => {
    if (!consent) return
    setCurrent(field.id)
    const kind = kindOf(field)
    const existing = adopted[kind]
    if (existing && !signatures[field.id]) {
      setSignatures((s) => ({ ...s, [field.id]: existing }))
      return
    }
    setPad(field)
  }

  const finish = async () => {
    if (!finished || !consent) return
    setBusy(true)
    try {
      const today = formatDate(new Date())
      const result: Record<string, SigningValue> = {}
      for (const f of mine) {
        if (f.type === "date") result[f.id] = today
        else if (values[f.id] !== undefined) result[f.id] = values[f.id]
        else if (f.type === "attachment" && attachments[f.id]) {
          result[f.id] = attachments[f.id].name
        }
      }
      await onComplete({ values: result, signatures, attachments })
    } finally {
      setBusy(false)
    }
  }

  const colorOf = (f: SigningField) =>
    recipients.find((r) => r.id === f.recipientId)?.color ?? recipient.color

  const renderMine = (f: SigningField, size: SigningPageSize) => {
    const value = values[f.id]
    const isCurrent = current === f.id
    const invalid = touched.has(f.id) && !valid(f)
    const disabled = !consent || f.readOnly || f.type === "date"
    const name = labels.field
      .replace("{type}", f.label || labels.types[f.type])
      .replace("{name}", recipient.name)
    const register = (el: HTMLElement | null) => {
      if (el) refs.current.set(f.id, el)
      else refs.current.delete(f.id)
    }
    const shell = cn(
      "absolute rounded-[2px] transition-shadow outline-none",
      "focus-visible:ring-2 focus-visible:ring-[var(--field)] focus-visible:ring-offset-1 focus-visible:ring-offset-white",
      isCurrent &&
        started &&
        "ring-2 ring-[var(--field)] ring-offset-2 ring-offset-white",
      invalid && "ring-2 ring-red-600"
    )
    const tint = complete(f)
      ? "bg-[color-mix(in_oklab,var(--field)_6%,white)]"
      : "bg-[color-mix(in_oklab,var(--field)_16%,white)] border border-dashed border-[var(--field)]"
    const style: React.CSSProperties = {
      ...fieldBox(f, size),
      ["--field" as string]: recipient.color,
      fontSize: fieldFont(f, size),
    }
    const Icon = SIGNING_FIELD_ICONS[f.type]
    const requiredMark = f.required && !complete(f) && (
      <span
        aria-hidden
        className="absolute -top-[0.4em] -right-[0.4em] size-[0.8em] rounded-full bg-red-600"
      />
    )

    switch (f.type) {
      case "signature":
      case "initials":
      case "stamp": {
        const image = signatures[f.id]
        return (
          <button
            key={f.id}
            ref={register}
            type="button"
            disabled={!consent}
            aria-label={`${name}${f.required ? `, ${labels.required}` : ""}${image ? `, ${labels.signed}` : ""}`}
            onClick={() => pressSignature(f)}
            style={style}
            className={cn(
              shell,
              tint,
              "flex items-center justify-center gap-[0.3em] text-[var(--field)] disabled:cursor-not-allowed"
            )}
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.dataUrl}
                alt=""
                className="size-full object-contain"
              />
            ) : (
              <>
                <Icon aria-hidden className="size-[1.2em]" />
                <span className="font-medium">
                  {f.type === "initials"
                    ? labels.initial
                    : f.type === "stamp"
                      ? labels.stamp
                      : labels.sign}
                </span>
              </>
            )}
            {requiredMark}
          </button>
        )
      }
      case "checkbox":
        return (
          <button
            key={f.id}
            ref={register}
            type="button"
            role="checkbox"
            aria-checked={value === true}
            aria-label={name}
            disabled={disabled}
            onClick={() => setValue(f, value !== true)}
            style={style}
            className={cn(
              shell,
              "flex items-center justify-center border border-[var(--field)] bg-white text-slate-900"
            )}
          >
            {value === true && (
              <CheckIcon aria-hidden className="size-[90%]" strokeWidth={3} />
            )}
            {requiredMark}
          </button>
        )
      case "radio": {
        const options = f.options ?? []
        return (
          <div
            key={f.id}
            ref={register}
            role="radiogroup"
            aria-label={name}
            tabIndex={-1}
            style={style}
            className={cn(shell, "flex flex-col")}
            onKeyDown={radioArrows}
          >
            {options.map((option, i) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={value === option}
                tabIndex={
                  value === option ||
                  (!options.includes(String(value ?? "")) && i === 0)
                    ? 0
                    : -1
                }
                disabled={disabled}
                onClick={() => setValue(f, option)}
                className="flex min-h-0 flex-1 items-center gap-[0.4em] rounded-sm px-[0.1em] text-left text-slate-900 outline-none hover:bg-[color-mix(in_oklab,var(--field)_12%,white)] focus-visible:bg-[color-mix(in_oklab,var(--field)_18%,white)]"
              >
                <span
                  aria-hidden
                  className="flex size-[0.9em] shrink-0 items-center justify-center rounded-full border border-slate-800"
                >
                  {value === option && (
                    <span className="size-[0.5em] rounded-full bg-slate-900" />
                  )}
                </span>
                <span className="truncate leading-none">{option}</span>
              </button>
            ))}
            {requiredMark}
          </div>
        )
      }
      case "dropdown":
        return (
          <select
            key={f.id}
            ref={register}
            aria-label={name}
            aria-required={f.required}
            disabled={disabled}
            value={typeof value === "string" ? value : ""}
            onChange={(event) => setValue(f, event.target.value)}
            style={style}
            className={cn(shell, tint, "px-[0.2em] text-slate-900")}
          >
            <option value="">{f.label || labels.types.dropdown}</option>
            {(f.options ?? []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        )
      case "attachment": {
        const file = attachments[f.id]
        return (
          <label
            key={f.id}
            style={style}
            className={cn(
              shell,
              tint,
              "flex cursor-pointer items-center gap-[0.3em] px-[0.3em] text-[var(--field)] has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-[var(--field)]"
            )}
          >
            <PaperclipIcon aria-hidden className="size-[1.1em] shrink-0" />
            <span className="truncate">{file?.name ?? labels.attach}</span>
            <input
              ref={register}
              type="file"
              className="sr-only"
              aria-label={name}
              disabled={!consent}
              onChange={(event) => {
                const chosen = event.currentTarget.files?.[0]
                if (!chosen) return
                setAttachments((a) => ({ ...a, [f.id]: chosen }))
                setValue(f, chosen.name)
              }}
            />
            {requiredMark}
          </label>
        )
      }
      default:
        return (
          <input
            key={f.id}
            ref={register}
            type={f.type === "email" ? "email" : "text"}
            inputMode={f.validation === "number" ? "decimal" : undefined}
            aria-label={name}
            aria-required={f.required}
            aria-invalid={invalid || undefined}
            readOnly={disabled}
            placeholder={f.label || labels.types[f.type]}
            value={typeof value === "string" ? value : ""}
            onChange={(event) => setValue(f, event.target.value)}
            onBlur={() => setTouched((t) => new Set(t).add(f.id))}
            title={invalid ? labels.invalid : undefined}
            style={style}
            className={cn(
              shell,
              tint,
              "px-[0.3em] text-slate-900 placeholder:text-[color-mix(in_oklab,var(--field)_70%,white)]",
              disabled && "cursor-default"
            )}
          />
        )
    }
  }

  const renderOther = (f: SigningField, size: SigningPageSize) => {
    const value = context?.values[f.id]
    const image = context?.signatures[f.id]
    const style: React.CSSProperties = {
      ...fieldBox(f, size),
      fontSize: fieldFont(f, size),
      ["--field" as string]: colorOf(f),
    }
    if (image) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={f.id}
          src={image.dataUrl}
          alt=""
          style={style}
          className="absolute object-contain"
        />
      )
    }
    if (value === undefined || value === "" || value === false) {
      // Someone else's open field: a faint marker so the signer sees it is not theirs.
      return (
        <span
          key={f.id}
          aria-hidden
          style={style}
          className="absolute rounded-[2px] border border-dashed border-[color-mix(in_oklab,var(--field)_50%,white)] bg-[color-mix(in_oklab,var(--field)_6%,white)]"
        />
      )
    }
    if (f.type === "radio") {
      return (
        <span
          key={f.id}
          style={style}
          className="absolute flex flex-col text-slate-900"
        >
          {(f.options ?? []).map((o) => (
            <span key={o} className="flex flex-1 items-center gap-[0.4em]">
              <span className="flex size-[0.9em] items-center justify-center rounded-full border border-slate-800">
                {o === value && (
                  <span className="size-[0.5em] rounded-full bg-slate-900" />
                )}
              </span>
              {o}
            </span>
          ))}
        </span>
      )
    }
    return (
      <span
        key={f.id}
        style={style}
        className="absolute flex items-center truncate px-[0.3em] text-slate-900"
      >
        {value === true ? (
          <CheckIcon
            aria-hidden
            className="mx-auto size-[90%]"
            strokeWidth={3}
          />
        ) : (
          String(value)
        )}
      </span>
    )
  }

  const progress = labels.progress
    .replace("{done}", String(done))
    .replace("{total}", String(requiredFields.length))

  return (
    <div
      data-slot="signing-view"
      className={cn("flex min-h-0 flex-col", className)}
    >
      <div
        role="toolbar"
        aria-label={labels.toolbar}
        className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b bg-background/95 px-3 py-2 backdrop-blur"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={requiredFields.length}
            aria-valuenow={done}
            aria-valuetext={progress}
            className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-muted sm:block"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{
                width: `${requiredFields.length ? (done / requiredFields.length) * 100 : 100}%`,
              }}
            />
          </div>
          <span className="text-sm font-medium tabular-nums">{progress}</span>
        </div>
        {onDecline && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeclining(true)}
          >
            <XCircleIcon aria-hidden /> {labels.decline}
          </Button>
        )}
        {finished ? (
          <Button
            type="button"
            size="sm"
            disabled={!consent || busy}
            onClick={finish}
          >
            <CheckIcon aria-hidden /> {busy ? labels.finishing : labels.finish}
          </Button>
        ) : (
          <Button type="button" size="sm" disabled={!consent} onClick={next}>
            {started ? labels.next : labels.start}{" "}
            <ChevronRightIcon aria-hidden />
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-b bg-muted/40 px-3 py-3">
        <p
          id={`${uid}-disclosure-title`}
          className={cn("text-sm font-medium", started && "sr-only")}
        >
          {labels.disclosureTitle}
        </p>
        {/* Once signing started, only the consent line stays, to leave room for the pages. */}
        {!started && (
          <p className="max-w-3xl text-sm text-muted-foreground">
            {labels.disclosure}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Checkbox
            id={`${uid}-consent`}
            checked={consent}
            onCheckedChange={(checked) => setConsent(checked === true)}
            aria-describedby={`${uid}-disclosure-title`}
          />
          <Label htmlFor={`${uid}-consent`} className="font-normal">
            {labels.consent}
          </Label>
        </div>
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {!consent ? labels.consentFirst : finished ? labels.done : ""}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-muted/40 px-2 py-4 sm:px-4">
        <SigningPages
          src={src}
          workerSrc={workerSrc}
          zoom={zoom}
          labels={labels.document}
          renderPage={(page, size) => (
            <>
              {others
                .filter((f) => f.page === page)
                .map((f) => renderOther(f, size))}
              {mine
                .filter((f) => f.page === page)
                .map((f) => renderMine(f, size))}
            </>
          )}
        />
      </div>

      <SignaturePadDialog
        open={pad !== null}
        onOpenChange={(isOpen) => !isOpen && setPad(null)}
        title={
          pad?.type === "initials"
            ? labels.adoptInitials
            : pad?.type === "stamp"
              ? labels.adoptStamp
              : labels.adoptSignature
        }
        description={
          pad?.type === "stamp" ? undefined : labels.adoptDescription
        }
        variant={
          pad?.type === "initials"
            ? "initials"
            : pad?.type === "stamp"
              ? "stamp"
              : "signature"
        }
        modes={pad?.type === "stamp" ? ["upload"] : undefined}
        name={recipient.name}
        fonts={fonts}
        labels={padLabels}
        onAdopt={(image) => {
          if (!pad) return
          const kind = kindOf(pad)
          setAdopted((a) => ({ ...a, [kind]: image }))
          setSignatures((s) => ({ ...s, [pad.id]: image }))
        }}
      />

      <Dialog open={declining} onOpenChange={setDeclining}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{labels.declineTitle}</DialogTitle>
            <DialogDescription>{labels.declineDescription}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${uid}-reason`}>{labels.declineReason}</Label>
            <Textarea
              id={`${uid}-reason`}
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeclining(false)}
            >
              {labels.cancel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!reason.trim()}
              onClick={() => {
                setDeclining(false)
                onDecline?.(reason.trim())
              }}
            >
              {labels.declineConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
