"use client"

import * as React from "react"
import { ChevronDownIcon, GiftIcon, TagIcon, XIcon } from "lucide-react"

import {
  formatMoney,
  type MoneyFormat,
} from "@/components/opngw/commerce-format"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A code that was applied: a discount or a gift card (with its remaining balance). */
export interface AppliedCode {
  code: string
  kind: "discount" | "gift-card"
  /** What it takes off this order, in cents. */
  amount: number
  /** A gift card's balance after this order, in cents. */
  balance?: number
  /** e.g. "10% off apparel". */
  description?: string
}

/** The answer of `onApply`: the applied code, or an error text. */
export type ApplyCodeResult =
  { ok: true; applied: AppliedCode } | { ok: false; error: string }

/** The texts of the code field; `{last4}` and `{amount}` are filled in. */
export interface GiftCardInputLabels {
  label: string
  toggle: string
  placeholder: string
  apply: string
  applying: string
  remove: string
  discount: string
  giftCard: string
  balance: string
  empty: string
  duplicate: string
}

export const GIFT_CARD_INPUT_LABELS: GiftCardInputLabels = {
  label: "Discount code or gift card",
  toggle: "Have a discount code or gift card?",
  placeholder: "Enter code",
  apply: "Apply",
  applying: "Checking…",
  remove: "Remove {code}",
  discount: "Discount",
  giftCard: "Gift card ••••{last4}",
  balance: "{amount} left on the card",
  empty: "Enter a code.",
  duplicate: "This code is already applied.",
}

/**
 * The code field of a cart or checkout for discount codes and gift cards: type, Apply (async,
 * `onApply` answers with the applied code or an error), then the applied codes as removable chips
 * with the amount off and a gift card's remaining balance. Gift card numbers are grouped in
 * fours while typing and shown masked. `variant="inline"` is always open, `collapsible` hides
 * the field behind a link.
 */
export function GiftCardInput({
  applied,
  onApply,
  onRemove,
  variant = "inline",
  locale,
  currency,
  labels: custom,
  className,
}: MoneyFormat & {
  applied: AppliedCode[]
  onApply: (code: string) => Promise<ApplyCodeResult> | ApplyCodeResult
  onRemove: (code: string) => void
  variant?: "inline" | "collapsible"
  labels?: Partial<GiftCardInputLabels>
  className?: string
}) {
  const labels = { ...GIFT_CARD_INPUT_LABELS, ...custom }
  const id = React.useId()
  const [open, setOpen] = React.useState(
    variant === "inline" || applied.length > 0
  )
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const money = (c: number) => formatMoney(c, { locale, currency })
  const apply = async () => {
    const value = code.trim().toUpperCase()
    if (!value) return setError(labels.empty)
    if (
      applied.some(
        (a) => a.code.replace(/\s/g, "") === value.replace(/\s/g, "")
      )
    )
      return setError(labels.duplicate)
    setBusy(true)
    const result = await onApply(value)
    setBusy(false)
    if (result.ok) {
      setCode("")
      setError(null)
    } else setError(result.error)
  }
  return (
    <div
      data-slot="gift-card-input"
      className={cn("flex flex-col gap-2", className)}
    >
      {variant === "collapsible" && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-field`}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground"
        >
          <TagIcon aria-hidden className="size-4" />
          {labels.toggle}
          <ChevronDownIcon
            aria-hidden
            className={cn("size-4 transition", open && "rotate-180")}
          />
        </button>
      )}
      {open && (
        <div id={`${id}-field`} className="flex flex-col gap-1.5">
          <label
            htmlFor={id}
            className={cn(
              "text-sm font-medium",
              variant === "collapsible" && "sr-only"
            )}
          >
            {labels.label}
          </label>
          <div className="flex gap-2">
            <input
              id={id}
              value={code}
              autoComplete="off"
              spellCheck={false}
              placeholder={labels.placeholder}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(e) => {
                const raw = e.target.value.toUpperCase()
                // Gift card numbers (16+ digits/letters without dashes) are grouped in fours.
                const compact = raw.replace(/\s/g, "")
                setCode(
                  /^[A-Z0-9]{12,}$/.test(compact) && /\d{4}/.test(compact)
                    ? compact.replace(/(.{4})(?=.)/g, "$1 ")
                    : raw
                )
                setError(null)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  void apply()
                }
              }}
              className="h-9 min-w-0 flex-1 rounded-lg border bg-background px-3 font-mono text-sm uppercase outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
            />
            <Button
              type="button"
              variant="secondary"
              className="h-9"
              disabled={busy}
              onClick={() => void apply()}
            >
              {busy ? labels.applying : labels.apply}
            </Button>
          </div>
          {error && (
            <p
              id={`${id}-error`}
              role="alert"
              className="text-xs text-destructive"
            >
              {error}
            </p>
          )}
        </div>
      )}
      {/* Always rendered so screen readers announce a newly applied code. */}
      <div aria-live="polite" className="empty:hidden">
        {applied.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {applied.map((a) => {
              const Icon = a.kind === "gift-card" ? GiftIcon : TagIcon
              const name =
                a.kind === "gift-card"
                  ? labels.giftCard.replace(
                      "{last4}",
                      a.code.replace(/\s/g, "").slice(-4)
                    )
                  : a.code
              return (
                <li
                  key={a.code}
                  className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-1.5 text-sm"
                >
                  <Icon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{name}</span>
                    {(a.description || a.balance !== undefined) && (
                      <span className="text-xs text-muted-foreground">
                        {a.description ??
                          labels.balance.replace(
                            "{amount}",
                            money(a.balance ?? 0)
                          )}
                      </span>
                    )}
                  </span>
                  <span className="text-success tabular-nums">
                    −{money(a.amount)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.remove.replace("{code}", name)}
                    onClick={() => onRemove(a.code)}
                  >
                    <XIcon />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
