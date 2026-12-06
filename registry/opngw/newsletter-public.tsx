"use client"

// Shared pieces of the public newsletter forms (signup, confirm, unsubscribe, preference
// center): forms that post to a Server Action or a URL and work before (or without) hydration,
// native checkboxes and radios (they post without JS), the honeypot, the submit button and the
// result panel.
import { CircleAlertIcon, type LucideIcon } from "lucide-react"
import * as React from "react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** A Server Action of a public form: the previous state and the form data in, the next state out. */
export type NewsletterFormAction<S> = (state: S, data: FormData) => Promise<S>

const keep = async <S,>(state: S) => state

/**
 * The form props for a Server Action (progressively enhanced through `useActionState`: it works
 * before hydration too) or a URL (a plain `method="post"` form whose server answers with a
 * redirect, e.g. `?status=pending`), plus the action's current state.
 */
export function useNewsletterForm<S>(
  action: NewsletterFormAction<S> | string | undefined,
  initial: S
) {
  const [state, run] = React.useActionState(
    typeof action === "function" ? action : (keep as NewsletterFormAction<S>),
    initial as Awaited<S>
  )
  const formProps =
    typeof action === "string"
      ? { action, method: "post" as const }
      : { action: run }
  return { state: state as S, formProps }
}

/** A native checkbox in the theme: it posts with the form without client JS. */
export function NativeCheckbox({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "size-4 shrink-0 cursor-pointer rounded border-input accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

/** A native radio in the theme. */
export function NativeRadio({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="radio"
      className={cn(
        "size-4 shrink-0 cursor-pointer accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

/**
 * A field bots fill in and people never see: off screen, out of the tab order, hidden from
 * screen readers. The server drops submissions that carry a value in it.
 */
export function Honeypot({
  name = "website",
  label = "Leave this field empty",
}: {
  name?: string
  label?: string
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -left-[10000px] h-px w-px overflow-hidden"
    >
      <label>
        {label}
        <input
          type="text"
          name={name}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </label>
    </div>
  )
}

/** The submit button: a spinner and the pending text while the action runs. */
export function PublicSubmit({
  children,
  pendingLabel,
  variant,
  className,
  name,
  value,
}: {
  children: React.ReactNode
  pendingLabel?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  className?: string
  name?: string
  value?: string
}) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      variant={variant}
      disabled={pending}
      focusableWhenDisabled
      aria-busy={pending || undefined}
      name={name}
      value={value}
      className={className}
    >
      {pending && <Spinner data-icon="inline-start" />}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  )
}

/** A centred outcome: a tinted icon, a title and a text, with actions below. */
export function ResultPanel({
  icon: Icon,
  title,
  children,
  actions,
  tone = "default",
  className,
}: {
  icon: LucideIcon
  title: React.ReactNode
  children?: React.ReactNode
  actions?: React.ReactNode
  /** `danger` tints the icon for failures; the title names the state in words. */
  tone?: "default" | "danger"
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center gap-3 py-2 text-center",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-10 items-center justify-center rounded-full bg-muted text-foreground",
          tone === "danger" && "bg-destructive/10 text-destructive"
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title}</p>
        {children && (
          <div className="text-sm text-balance text-muted-foreground">
            {children}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap justify-center gap-2">{actions}</div>
      )}
    </div>
  )
}

/** An error line under a form: icon plus text, announced to screen readers. */
export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return (
    <p
      role="alert"
      className="flex items-start gap-1.5 text-sm text-destructive"
    >
      <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
