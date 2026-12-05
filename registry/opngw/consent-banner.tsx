"use client"

import * as React from "react"
import { CookieIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A consent category; `required` ones are always on (strictly necessary). */
export interface ConsentCategory {
  id: string
  label: string
  description: string
  required?: boolean
}

/** category id → granted. */
export type ConsentState = Record<string, boolean>

/** The texts of the banner. */
export interface ConsentBannerLabels {
  title: string
  description: string
  policy: string
  acceptAll: string
  rejectAll: string
  customize: string
  save: string
  preferencesTitle: string
  preferencesDescription: string
  alwaysOn: string
  close: string
}

export const CONSENT_BANNER_LABELS: ConsentBannerLabels = {
  title: "We value your privacy",
  description:
    "We use cookies to run the shop, remember your cart and, with your consent, to measure visits and show relevant offers.",
  policy: "Privacy policy",
  acceptAll: "Accept all",
  rejectAll: "Reject all",
  customize: "Customize",
  save: "Save choices",
  preferencesTitle: "Cookie preferences",
  preferencesDescription:
    "Choose which cookies we may use. You can change this at any time.",
  alwaysOn: "Always on",
  close: "Close",
}

/** The usual categories of a shop. */
export const DEFAULT_CONSENT_CATEGORIES: ConsentCategory[] = [
  {
    id: "necessary",
    label: "Strictly necessary",
    description: "Cart, checkout, security and your consent choice.",
    required: true,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Language, currency and recently viewed products.",
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Anonymous statistics that help us improve the shop.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Personalised offers here and on other sites.",
  },
]

const all = (categories: ConsentCategory[], on: boolean): ConsentState =>
  Object.fromEntries(categories.map((c) => [c.id, on || !!c.required]))

/**
 * A cookie and consent banner in three variants: `bar` (full width at the bottom), `box` (a
 * card in a corner) and `modal` (a centred dialog that blocks the page until a choice). Accept all
 * and Reject all are equally prominent (as regulators ask); Customize opens the preferences with
 * a switch per category (required ones locked on). `onSave` gets the state; render it only while
 * no choice is stored (`open`).
 */
export function ConsentBanner({
  open,
  onSave,
  categories = DEFAULT_CONSENT_CATEGORIES,
  initial,
  variant = "bar",
  position = "bottom-left",
  policyHref,
  dismissible = false,
  contained = false,
  labels: custom,
  className,
}: {
  open: boolean
  onSave: (consent: ConsentState) => void
  categories?: ConsentCategory[]
  /** The stored choice, to edit it again. */
  initial?: ConsentState
  variant?: "bar" | "box" | "modal"
  /** Corner of the box. */
  position?: "bottom-left" | "bottom-right"
  policyHref?: string
  /** A × that closes without a choice (counts as reject). */
  dismissible?: boolean
  /** Positions against the nearest positioned parent instead of the viewport (previews). */
  contained?: boolean
  labels?: Partial<ConsentBannerLabels>
  className?: string
}) {
  const labels = { ...CONSENT_BANNER_LABELS, ...custom }
  const [prefs, setPrefs] = React.useState(false)
  const [state, setState] = React.useState<ConsentState>(() => ({
    ...all(categories, false),
    ...initial,
  }))
  const id = React.useId()
  const decide = (consent: ConsentState) => {
    setPrefs(false)
    onSave(consent)
  }
  const buttons = (stack: boolean) => (
    <div
      className={cn(
        "flex gap-2",
        stack ? "flex-col" : "flex-col sm:flex-row sm:items-center"
      )}
    >
      <Button
        variant="ghost"
        onClick={() => setPrefs(true)}
        className={stack ? undefined : "sm:mr-auto"}
      >
        {labels.customize}
      </Button>
      <Button variant="outline" onClick={() => decide(all(categories, false))}>
        {labels.rejectAll}
      </Button>
      <Button variant="outline" onClick={() => decide(all(categories, true))}>
        {labels.acceptAll}
      </Button>
    </div>
  )
  const text = (
    <div className="flex flex-col gap-1">
      <p id={`${id}-t`} className="flex items-center gap-2 font-semibold">
        <CookieIcon aria-hidden className="size-4" />
        {labels.title}
      </p>
      <p id={`${id}-d`} className="text-sm text-muted-foreground">
        {labels.description}{" "}
        {policyHref && (
          <a
            href={policyHref}
            className="underline underline-offset-2 hover:text-foreground"
          >
            {labels.policy}
          </a>
        )}
      </p>
    </div>
  )
  const preferences = (
    <Dialog open={prefs} onOpenChange={setPrefs}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{labels.preferencesTitle}</DialogTitle>
          <DialogDescription>{labels.preferencesDescription}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col divide-y">
          {categories.map((c) => (
            <li key={c.id} className="flex items-start gap-3 py-3">
              <div className="flex-1">
                <label
                  htmlFor={`${id}-${c.id}`}
                  className="text-sm font-medium"
                >
                  {c.label}
                </label>
                <p className="text-xs text-muted-foreground">{c.description}</p>
              </div>
              {c.required ? (
                <span className="text-xs text-muted-foreground">
                  {labels.alwaysOn}
                </span>
              ) : (
                <Switch
                  id={`${id}-${c.id}`}
                  checked={!!state[c.id]}
                  onCheckedChange={(on) =>
                    setState((s) => ({ ...s, [c.id]: on }))
                  }
                />
              )}
            </li>
          ))}
        </ul>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => decide(all(categories, false))}
          >
            {labels.rejectAll}
          </Button>
          <Button
            onClick={() =>
              decide({
                ...state,
                ...Object.fromEntries(
                  categories.filter((c) => c.required).map((c) => [c.id, true])
                ),
              })
            }
          >
            {labels.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
  if (!open) return null
  if (variant === "modal") {
    return (
      <>
        <Dialog
          open={!prefs}
          disablePointerDismissal
          onOpenChange={() => undefined}
        >
          <DialogContent
            showCloseButton={false}
            className={cn("sm:max-w-md", className)}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CookieIcon aria-hidden className="size-4" />
                {labels.title}
              </DialogTitle>
              <DialogDescription>
                {labels.description}{" "}
                {policyHref && (
                  <a href={policyHref} className="underline underline-offset-2">
                    {labels.policy}
                  </a>
                )}
              </DialogDescription>
            </DialogHeader>
            {buttons(true)}
          </DialogContent>
        </Dialog>
        {preferences}
      </>
    )
  }
  return (
    <>
      <div
        role="region"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        data-slot="consent-banner"
        data-variant={variant}
        className={cn(
          contained ? "absolute" : "fixed",
          "z-50 border bg-background/95 shadow-lg backdrop-blur",
          variant === "bar"
            ? "inset-x-0 bottom-0 border-x-0 border-b-0 p-4 sm:px-6"
            : cn(
                "bottom-4 mx-4 max-w-sm rounded-xl p-4 max-sm:inset-x-0",
                position === "bottom-left" ? "sm:left-4" : "sm:right-4"
              ),
          className
        )}
      >
        {dismissible && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={labels.close}
            className="absolute top-2 right-2"
            onClick={() => decide(all(categories, false))}
          >
            <XIcon />
          </Button>
        )}
        <div
          className={cn(
            "flex gap-4",
            variant === "bar"
              ? "mx-auto max-w-6xl flex-col lg:flex-row lg:items-center"
              : "flex-col"
          )}
        >
          <div className="flex-1">{text}</div>
          {buttons(variant === "box")}
        </div>
      </div>
      {preferences}
    </>
  )
}
