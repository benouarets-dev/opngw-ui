"use client"

import { CircleCheckIcon, MailCheckIcon, MailXIcon } from "lucide-react"
import * as React from "react"

import {
  FormError,
  NativeCheckbox,
  NativeRadio,
  type NewsletterFormAction,
  PublicSubmit,
  ResultPanel,
  useNewsletterForm,
} from "@/components/opngw/newsletter-public"
import type { NewsletterList } from "@/components/opngw/newsletter-shared"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** How often the subscriber wants mail. */
export type PreferenceFrequency = "all" | "weekly" | "monthly"

/**
 * What the save and unsubscribe-all actions return: `saved`, `emailPending` (saved, and a
 * confirmation went to the new address), `unsubscribed` (all lists) or `error`.
 */
export interface PreferenceState {
  status: "idle" | "saved" | "emailPending" | "unsubscribed" | "error"
  message?: string
}

/** The preference center's Server Actions. */
export type PreferenceAction = NewsletterFormAction<PreferenceState>

/** The texts of the preference center. */
export interface PreferenceCenterLabels {
  title: string
  /** `{email}`. */
  description: string
  topics: string
  frequency: string
  frequencies: Record<PreferenceFrequency, string>
  frequencyHints: Record<PreferenceFrequency, string>
  email: string
  newEmail: string
  emailHint: string
  save: string
  saving: string
  saved: string
  /** `{email}`. */
  emailPending: string
  error: string
  dangerTitle: string
  dangerText: string
  confirm: string
  unsubscribeAll: string
  unsubscribing: string
  unsubscribedTitle: string
  unsubscribedText: string
}

export const PREFERENCE_CENTER_LABELS: PreferenceCenterLabels = {
  title: "Email preferences",
  description: "Choose what {email} receives and how often.",
  topics: "Topics",
  frequency: "Frequency",
  frequencies: {
    all: "As published",
    weekly: "Weekly digest",
    monthly: "Monthly digest",
  },
  frequencyHints: {
    all: "Every issue when it comes out.",
    weekly: "One email a week with everything new.",
    monthly: "One email a month.",
  },
  email: "Email address",
  newEmail: "New email address",
  emailHint:
    "We send a confirmation link to the new address; the change applies once you click it.",
  save: "Save preferences",
  saving: "Saving…",
  saved: "Your preferences are saved.",
  emailPending:
    "Saved. Confirm the new address with the link we sent to {email}.",
  error: "That did not work. Please try again.",
  dangerTitle: "Unsubscribe from everything",
  dangerText: "Stops all newsletters to this address.",
  confirm: "Yes, unsubscribe me from all lists",
  unsubscribeAll: "Unsubscribe from all",
  unsubscribing: "Unsubscribing…",
  unsubscribedTitle: "You have been unsubscribed",
  unsubscribedText: "You will not get any more emails from us.",
}

/**
 * A subscriber's preference center (linked from every email with its token): topics as list
 * toggles, the frequency (as published, weekly or monthly digest), an email change (confirmed by
 * a link to the new address) and "unsubscribe from all" behind a confirmation checkbox. The main
 * form posts `token` (hidden), `lists` (one per checked list), `frequency` and `newEmail` to
 * `action`; the danger form posts `token` and `confirm` to `unsubscribeAllAction`. Both take a
 * Server Action or a URL (plain forms that work without JS); a page that handled a URL post
 * passes the outcome as `state`.
 */
export function PreferenceCenter({
  action,
  unsubscribeAllAction,
  token,
  email,
  lists,
  subscribed = [],
  frequency = "all",
  frequencies = ["all", "weekly", "monthly"],
  state: stateProp,
  labels: custom,
  className,
}: {
  /** A Server Action, or the URL the preferences post to. */
  action: PreferenceAction | string
  /** Adds the "unsubscribe from all" section. */
  unsubscribeAllAction?: PreferenceAction | string
  /** The signed token from the email link (hidden field). */
  token: string
  /** The current address. */
  email: string
  /** The lists to offer. */
  lists: NewsletterList[]
  /** The ids of the lists the subscriber is on. */
  subscribed?: string[]
  frequency?: PreferenceFrequency
  /** The frequencies to offer; one or none leaves the question out. */
  frequencies?: PreferenceFrequency[]
  /** The outcome of a post the page already handled. */
  state?: PreferenceState
  /** Texts; see `PREFERENCE_CENTER_LABELS`. */
  labels?: Partial<PreferenceCenterLabels>
  className?: string
}) {
  const labels: PreferenceCenterLabels = {
    ...PREFERENCE_CENTER_LABELS,
    ...custom,
    frequencies: {
      ...PREFERENCE_CENTER_LABELS.frequencies,
      ...custom?.frequencies,
    },
    frequencyHints: {
      ...PREFERENCE_CENTER_LABELS.frequencyHints,
      ...custom?.frequencyHints,
    },
  }
  const id = React.useId()
  const { state, formProps } = useNewsletterForm(
    action,
    stateProp?.status === "unsubscribed"
      ? { status: "idle" }
      : (stateProp ?? { status: "idle" })
  )
  const { state: danger, formProps: dangerProps } = useNewsletterForm(
    unsubscribeAllAction,
    stateProp?.status === "unsubscribed" ? stateProp : { status: "idle" }
  )
  const [newEmail, setNewEmail] = React.useState("")

  if (danger.status === "unsubscribed")
    return (
      <Card
        data-slot="preference-center"
        className={cn("w-full max-w-lg", className)}
      >
        <CardContent className="py-2">
          <ResultPanel icon={MailXIcon} title={labels.unsubscribedTitle}>
            {labels.unsubscribedText}
          </ResultPanel>
        </CardContent>
      </Card>
    )

  const error =
    state.status === "error" ? state.message || labels.error : undefined
  return (
    <div
      data-slot="preference-center"
      className={cn(
        "@container flex w-full max-w-lg flex-col gap-4",
        className
      )}
    >
      <Card>
        <CardHeader>
          <CardTitle>{labels.title}</CardTitle>
          <CardDescription>
            {labels.description.replace("{email}", email)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form {...formProps} className="flex flex-col gap-6">
            <input type="hidden" name="token" value={token} />
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-sm font-medium">
                {labels.topics}
              </legend>
              {lists.map((l) => (
                <label
                  key={l.id}
                  className="flex cursor-pointer items-start gap-3 text-sm"
                >
                  <NativeCheckbox
                    name="lists"
                    value={l.id}
                    defaultChecked={subscribed.includes(l.id)}
                    className="mt-0.5"
                  />
                  <span className="flex flex-col">
                    <span className="font-medium">{l.name}</span>
                    {l.description && (
                      <span className="text-muted-foreground">
                        {l.description}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
            {frequencies.length > 1 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-sm font-medium">
                  {labels.frequency}
                </legend>
                <div className="grid gap-2 @md:grid-cols-3">
                  {frequencies.map((f) => (
                    <label
                      key={f}
                      className="flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm has-checked:border-foreground/60 has-checked:bg-muted/50"
                    >
                      <NativeRadio
                        name="frequency"
                        value={f}
                        defaultChecked={f === frequency}
                        className="mt-0.5"
                      />
                      <span className="flex flex-col">
                        <span className="font-medium">
                          {labels.frequencies[f]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {labels.frequencyHints[f]}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-email`}>{labels.newEmail}</Label>
              <Input
                id={`${id}-email`}
                name="newEmail"
                type="email"
                autoComplete="email"
                placeholder={email}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                aria-describedby={`${id}-email-hint`}
              />
              <p
                id={`${id}-email-hint`}
                className="text-xs text-muted-foreground"
              >
                {labels.emailHint}
              </p>
            </div>
            {state.status === "saved" && (
              <p role="status" className="flex items-center gap-1.5 text-sm">
                <CircleCheckIcon aria-hidden className="size-4" />
                {labels.saved}
              </p>
            )}
            {state.status === "emailPending" && (
              <p role="status" className="flex items-start gap-1.5 text-sm">
                <MailCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                {labels.emailPending.replace(
                  "{email}",
                  state.message || newEmail || labels.newEmail
                )}
              </p>
            )}
            <FormError>{error}</FormError>
            <div className="flex justify-end">
              <PublicSubmit pendingLabel={labels.saving}>
                {labels.save}
              </PublicSubmit>
            </div>
          </form>
        </CardContent>
      </Card>
      {unsubscribeAllAction && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-base">{labels.dangerTitle}</CardTitle>
            <CardDescription>{labels.dangerText}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              {...dangerProps}
              className="flex flex-col gap-3 @md:flex-row @md:items-center @md:justify-between"
            >
              <input type="hidden" name="token" value={token} />
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <NativeCheckbox name="confirm" value="yes" required />
                {labels.confirm}
              </label>
              <FormError>
                {danger.status === "error"
                  ? danger.message || labels.error
                  : undefined}
              </FormError>
              <PublicSubmit
                variant="destructive"
                pendingLabel={labels.unsubscribing}
              >
                {labels.unsubscribeAll}
              </PublicSubmit>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
