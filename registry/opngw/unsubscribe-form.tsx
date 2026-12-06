"use client"

import { MailXIcon, UndoIcon } from "lucide-react"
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
import { cn } from "@/lib/utils"

/** What the unsubscribe and resubscribe actions return. */
export interface UnsubscribeState {
  status: "idle" | "unsubscribed" | "resubscribed" | "error"
  message?: string
  /** The names of the lists left (empty = all). */
  lists?: string[]
}

/** The unsubscribe or resubscribe Server Action. */
export type UnsubscribeAction = NewsletterFormAction<UnsubscribeState>

/** A reason to choose from. */
export interface UnsubscribeReason {
  value: string
  label: string
}

/** The texts of the unsubscribe form. */
export interface UnsubscribeFormLabels {
  title: string
  /** `{email}`. */
  description: string
  scope: string
  someLists: string
  allLists: string
  allHint: string
  reason: string
  optional: string
  other: string
  otherPlaceholder: string
  submit: string
  submitting: string
  doneTitle: string
  /** `{lists}`. */
  doneLists: string
  doneAll: string
  resubscribe: string
  resubscribing: string
  resubscribedTitle: string
  resubscribedText: string
  error: string
}

export const UNSUBSCRIBE_FORM_LABELS: UnsubscribeFormLabels = {
  title: "Unsubscribe",
  description: "Choose which emails {email} should stop getting.",
  scope: "What to unsubscribe from",
  someLists: "Only these lists",
  allLists: "All emails",
  allHint:
    "Also ends emails from lists you join later, until you subscribe again.",
  reason: "Why are you leaving?",
  optional: "optional",
  other: "Other",
  otherPlaceholder: "Tell us more",
  submit: "Unsubscribe",
  submitting: "Unsubscribing…",
  doneTitle: "You have been unsubscribed",
  doneLists: "You will no longer get: {lists}.",
  doneAll: "You will not get any more emails from us.",
  resubscribe: "Resubscribe",
  resubscribing: "Resubscribing…",
  resubscribedTitle: "Welcome back",
  resubscribedText: "Your subscription is active again.",
  error: "That did not work. Please try again.",
}

export const UNSUBSCRIBE_REASONS: UnsubscribeReason[] = [
  { value: "too_many", label: "I get too many emails" },
  { value: "not_relevant", label: "The content is not relevant to me" },
  { value: "never_signed_up", label: "I never signed up" },
  { value: "other", label: "Other" },
]

/**
 * The page behind `{{unsubscribe_url}}`: unsubscribe from chosen `lists` or from all emails,
 * an optional reason (radios plus a text for "other"), the confirmation, and a resubscribe button
 * there. Posts `token` (hidden), `scope` (`lists` | `all`), `lists` (one per checked list),
 * `reason` and `reasonOther` to `action`; the resubscribe form posts `token` to
 * `resubscribeAction`. Both take a Server Action or a URL (plain forms that work without JS); a
 * page that handled a URL post passes the outcome as `state`.
 */
export function UnsubscribeForm({
  action,
  resubscribeAction,
  token,
  email,
  lists = [],
  defaultScope = lists.length > 1 ? "lists" : "all",
  reasons = UNSUBSCRIBE_REASONS,
  state: stateProp,
  labels: custom,
  className,
}: {
  /** A Server Action, or the URL the form posts to. */
  action: UnsubscribeAction | string
  /** Adds the resubscribe button to the confirmation. */
  resubscribeAction?: UnsubscribeAction | string
  /** The signed unsubscribe token from the link (hidden field). */
  token: string
  /** The subscriber's address, shown in the description. */
  email?: string
  /** The lists the subscriber is on; with more than one, a per-list choice. */
  lists?: NewsletterList[]
  defaultScope?: "lists" | "all"
  /** The reasons to choose from; an empty array leaves the question out. */
  reasons?: UnsubscribeReason[]
  /** The outcome of a post the page already handled. */
  state?: UnsubscribeState
  /** Texts; see `UNSUBSCRIBE_FORM_LABELS`. */
  labels?: Partial<UnsubscribeFormLabels>
  className?: string
}) {
  const labels = { ...UNSUBSCRIBE_FORM_LABELS, ...custom }
  const id = React.useId()
  const { state, formProps } = useNewsletterForm(
    action,
    stateProp ?? { status: "idle" }
  )
  const [scope, setScope] = React.useState(defaultScope)
  const [reason, setReason] = React.useState("")

  let body: React.ReactNode
  if (state.status === "unsubscribed")
    body = (
      <Done
        state={state}
        token={token}
        resubscribeAction={resubscribeAction}
        labels={labels}
      />
    )
  else {
    const error =
      state.status === "error" ? state.message || labels.error : undefined
    body = (
      <form {...formProps} className="flex flex-col gap-5">
        <input type="hidden" name="token" value={token} />
        {lists.length > 1 ? (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">{labels.scope}</legend>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <NativeRadio
                name="scope"
                value="lists"
                defaultChecked={defaultScope === "lists"}
                onChange={() => setScope("lists")}
              />
              {labels.someLists}
            </label>
            <div
              role="group"
              aria-label={labels.someLists}
              className="ml-6 flex flex-col gap-1.5"
            >
              {lists.map((l) => (
                <label
                  key={l.id}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <NativeCheckbox
                    name="lists"
                    value={l.id}
                    disabled={scope === "all"}
                  />
                  {l.name}
                </label>
              ))}
            </div>
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <NativeRadio
                name="scope"
                value="all"
                defaultChecked={defaultScope === "all"}
                onChange={() => setScope("all")}
                className="mt-0.5"
              />
              <span className="flex flex-col">
                {labels.allLists}
                <span className="text-xs text-muted-foreground">
                  {labels.allHint}
                </span>
              </span>
            </label>
          </fieldset>
        ) : (
          <input type="hidden" name="scope" value="all" />
        )}
        {reasons.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">
              {labels.reason}{" "}
              <span className="font-normal text-muted-foreground">
                ({labels.optional})
              </span>
            </legend>
            {reasons.map((r) => (
              <label
                key={r.value}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <NativeRadio
                  name="reason"
                  value={r.value}
                  onChange={() => setReason(r.value)}
                />
                {r.label}
              </label>
            ))}
            <Input
              name="reasonOther"
              aria-label={labels.other}
              placeholder={labels.otherPlaceholder}
              // Without JS the field is always there; with JS it follows "Other".
              className={cn("mt-1", reason && reason !== "other" && "hidden")}
            />
          </fieldset>
        )}
        <div id={`${id}-error`}>
          <FormError>{error}</FormError>
        </div>
        <PublicSubmit variant="destructive" pendingLabel={labels.submitting}>
          {labels.submit}
        </PublicSubmit>
      </form>
    )
  }
  return (
    <Card
      data-slot="unsubscribe-form"
      className={cn("@container w-full max-w-md", className)}
    >
      {state.status !== "unsubscribed" && (
        <CardHeader>
          <CardTitle>{labels.title}</CardTitle>
          <CardDescription>
            {labels.description.replace("{email}", email ?? "")}
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={cn(state.status === "unsubscribed" && "py-2")}>
        {body}
      </CardContent>
    </Card>
  )
}

function Done({
  state,
  token,
  resubscribeAction,
  labels,
}: {
  state: UnsubscribeState
  token: string
  resubscribeAction?: UnsubscribeAction | string
  labels: UnsubscribeFormLabels
}) {
  const { state: again, formProps } = useNewsletterForm(resubscribeAction, {
    status: "idle",
  } as UnsubscribeState)
  if (again.status === "resubscribed")
    return (
      <ResultPanel icon={UndoIcon} title={labels.resubscribedTitle}>
        {labels.resubscribedText}
      </ResultPanel>
    )
  return (
    <ResultPanel
      icon={MailXIcon}
      title={labels.doneTitle}
      actions={
        resubscribeAction && (
          <form {...formProps} className="flex flex-col items-center gap-2">
            <input type="hidden" name="token" value={token} />
            <FormError>
              {again.status === "error"
                ? again.message || labels.error
                : undefined}
            </FormError>
            <PublicSubmit variant="outline" pendingLabel={labels.resubscribing}>
              {labels.resubscribe}
            </PublicSubmit>
          </form>
        )
      }
    >
      {state.lists?.length
        ? labels.doneLists.replace("{lists}", state.lists.join(", "))
        : labels.doneAll}
    </ResultPanel>
  )
}
