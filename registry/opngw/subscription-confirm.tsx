"use client"

import {
  CircleCheckIcon,
  ClockAlertIcon,
  LinkIcon,
  MailCheckIcon,
  UserCheckIcon,
} from "lucide-react"
import * as React from "react"

import {
  FormError,
  type NewsletterFormAction,
  PublicSubmit,
  ResultPanel,
  useNewsletterForm,
} from "@/components/opngw/newsletter-public"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** The outcome of a confirmation link. */
export type SubscriptionConfirmStatus =
  "confirmed" | "expired" | "invalid" | "already"

/** What the resend action returns. */
export interface SubscriptionResendState {
  status: "idle" | "sent" | "error"
  message?: string
}

/** The resend Server Action: receives `email` (and `token` when given). */
export type SubscriptionResendAction =
  NewsletterFormAction<SubscriptionResendState>

/** The texts of the confirmation page. */
export interface SubscriptionConfirmLabels {
  confirmedTitle: string
  confirmedText: string
  /** Before the confirmed lists. */
  lists: string
  alreadyTitle: string
  alreadyText: string
  expiredTitle: string
  expiredText: string
  invalidTitle: string
  invalidText: string
  email: string
  emailPlaceholder: string
  resend: string
  resending: string
  sentTitle: string
  sentText: string
  error: string
  home: string
  preferences: string
}

export const SUBSCRIPTION_CONFIRM_LABELS: SubscriptionConfirmLabels = {
  confirmedTitle: "Subscription confirmed",
  confirmedText: "Thanks for confirming – you'll get the next issue.",
  lists: "You're subscribed to",
  alreadyTitle: "Already confirmed",
  alreadyText: "This subscription was confirmed before. Nothing else to do.",
  expiredTitle: "This link has expired",
  expiredText:
    "Confirmation links are valid for 48 hours. Enter your email and we'll send a new one.",
  invalidTitle: "This link is not valid",
  invalidText:
    "The link may be incomplete or was already replaced by a newer one. Enter your email for a new link.",
  email: "Email",
  emailPlaceholder: "you@example.com",
  resend: "Send a new link",
  resending: "Sending…",
  sentTitle: "Check your inbox",
  sentText:
    "If the address is on our list, a new confirmation link is on its way.",
  error: "That did not work. Please try again.",
  home: "Back to the website",
  preferences: "Manage preferences",
}

/**
 * The landing page of the double opt-in link. `status` is what the server found for the token:
 * `confirmed` (with the confirmed `lists`), `already` confirmed, or `expired` / `invalid` with a
 * form for a new link. The resend form posts `email` (and the hidden `token`) to `resendAction`, a
 * Server Action or a URL (works without JS); its outcome shows in place, or comes from the page as
 * `resendState`. Links go to `homeHref` and `preferencesHref` (`linkAs` for a framework link).
 */
export function SubscriptionConfirm({
  status,
  lists = [],
  email,
  token,
  resendAction,
  resendState,
  homeHref,
  preferencesHref,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  status: SubscriptionConfirmStatus
  /** The names of the confirmed lists. */
  lists?: string[]
  /** Prefills the resend form. */
  email?: string
  /** Posted with the resend form (hidden). */
  token?: string
  /** A Server Action, or the URL the resend form posts to; without it there is no form. */
  resendAction?: SubscriptionResendAction | string
  /** The outcome of a resend the page already handled. */
  resendState?: SubscriptionResendState
  homeHref?: string
  preferencesHref?: string
  /** The link component, e.g. Next.js `Link` as a client reference. */
  linkAs?: React.ElementType
  /** Texts; see `SUBSCRIPTION_CONFIRM_LABELS`. */
  labels?: Partial<SubscriptionConfirmLabels>
  className?: string
}) {
  const labels = { ...SUBSCRIPTION_CONFIRM_LABELS, ...custom }
  const links = (
    <>
      {preferencesHref && (status === "confirmed" || status === "already") && (
        <Button
          variant="outline"
          nativeButton={false}
          render={<LinkAs href={preferencesHref} />}
        >
          {labels.preferences}
        </Button>
      )}
      {homeHref && (
        <Button
          variant={status === "confirmed" ? "default" : "ghost"}
          nativeButton={false}
          render={<LinkAs href={homeHref} />}
        >
          {labels.home}
        </Button>
      )}
    </>
  )
  let body: React.ReactNode
  if (status === "confirmed")
    body = (
      <ResultPanel
        icon={CircleCheckIcon}
        title={<span className="text-lg">{labels.confirmedTitle}</span>}
        actions={links}
      >
        <p>{labels.confirmedText}</p>
        {lists.length > 0 && (
          <div className="mt-3 flex flex-col items-center gap-1.5">
            <span className="text-xs">{labels.lists}</span>
            <ul className="flex flex-wrap justify-center gap-1.5">
              {lists.map((l) => (
                <li
                  key={l}
                  className="rounded-md border bg-muted/50 px-2 py-0.5 text-xs text-foreground"
                >
                  {l}
                </li>
              ))}
            </ul>
          </div>
        )}
      </ResultPanel>
    )
  else if (status === "already")
    body = (
      <ResultPanel
        icon={UserCheckIcon}
        title={<span className="text-lg">{labels.alreadyTitle}</span>}
        actions={links}
      >
        {labels.alreadyText}
      </ResultPanel>
    )
  else
    body = (
      <div className="flex flex-col gap-5">
        <ResultPanel
          icon={status === "expired" ? ClockAlertIcon : LinkIcon}
          tone="danger"
          title={
            <span className="text-lg">
              {status === "expired" ? labels.expiredTitle : labels.invalidTitle}
            </span>
          }
        >
          {status === "expired" ? labels.expiredText : labels.invalidText}
        </ResultPanel>
        {resendAction && (
          <ResendForm
            action={resendAction}
            initial={resendState}
            email={email}
            token={token}
            labels={labels}
          />
        )}
        {homeHref && <div className="flex justify-center">{links}</div>}
      </div>
    )
  return (
    <Card
      data-slot="subscription-confirm"
      data-status={status}
      className={cn("@container w-full max-w-md", className)}
    >
      <CardContent className="py-2">{body}</CardContent>
    </Card>
  )
}

function ResendForm({
  action,
  initial,
  email,
  token,
  labels,
}: {
  action: SubscriptionResendAction | string
  initial?: SubscriptionResendState
  email?: string
  token?: string
  labels: SubscriptionConfirmLabels
}) {
  const id = React.useId()
  const { state, formProps } = useNewsletterForm(
    action,
    initial ?? { status: "idle" }
  )
  if (state.status === "sent")
    return (
      <ResultPanel icon={MailCheckIcon} title={labels.sentTitle}>
        {labels.sentText}
      </ResultPanel>
    )
  const error =
    state.status === "error" ? state.message || labels.error : undefined
  return (
    <form {...formProps} className="flex flex-col gap-3">
      {token && <input type="hidden" name="token" value={token} />}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-email`}>{labels.email}</Label>
        <Input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={email}
          placeholder={labels.emailPlaceholder}
          aria-invalid={error ? true : undefined}
        />
      </div>
      <FormError>{error}</FormError>
      <PublicSubmit pendingLabel={labels.resending}>
        {labels.resend}
      </PublicSubmit>
    </form>
  )
}
