"use client"

import { CheckIcon, MailCheckIcon, MailIcon, UserCheckIcon } from "lucide-react"
import * as React from "react"

import { CopyButton } from "@/components/opngw/copy-button"
import {
  FormError,
  Honeypot,
  NativeCheckbox,
  type NewsletterFormAction,
  PublicSubmit,
  ResultPanel,
  useNewsletterForm,
} from "@/components/opngw/newsletter-public"
import type { NewsletterList } from "@/components/opngw/newsletter-shared"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** Where a signup stands. */
export type NewsletterSignupStatus =
  "idle" | "pending" | "subscribed" | "already" | "error"

/**
 * What the signup action returns: `pending` = the double opt-in email went out ("check your
 * inbox"), `subscribed` = done without double opt-in, `already` = the address is on the list,
 * `error` with a `message` (the form stays filled in).
 */
export interface NewsletterSignupState {
  status: NewsletterSignupStatus
  message?: string
  /** The address the email went to, for "check your inbox". */
  email?: string
}

/** The signup Server Action. */
export type NewsletterSignupAction = NewsletterFormAction<NewsletterSignupState>

/** An extra field of the signup form. */
export interface NewsletterSignupField {
  name: string
  label: string
  type?: "text" | "tel" | "url"
  required?: boolean
  placeholder?: string
  autoComplete?: string
}

/** The texts of the signup form. */
export interface NewsletterSignupLabels {
  title: string
  description: string
  email: string
  emailPlaceholder: string
  name: string
  namePlaceholder: string
  lists: string
  /** Before the privacy link. */
  consent: string
  privacy: string
  submit: string
  submitting: string
  /** The modal variant's trigger. */
  open: string
  pendingTitle: string
  /** `{email}`. */
  pendingText: string
  subscribedTitle: string
  subscribedText: string
  alreadyTitle: string
  alreadyText: string
  /** Shown when an error comes without a message. */
  error: string
  another: string
  preferences: string
  honeypot: string
  embedTitle: string
  embedDescription: string
  copy: string
  optional: string
}

export const NEWSLETTER_SIGNUP_LABELS: NewsletterSignupLabels = {
  title: "Subscribe to our newsletter",
  description: "Product news and guides, once a month. No spam.",
  email: "Email",
  emailPlaceholder: "you@example.com",
  name: "Name",
  namePlaceholder: "Your first name",
  lists: "Topics",
  consent: "I agree to receive the newsletter and accept the",
  privacy: "privacy policy",
  submit: "Subscribe",
  submitting: "Subscribing…",
  open: "Subscribe to the newsletter",
  pendingTitle: "Check your inbox",
  pendingText:
    "We sent a confirmation link to {email}. Click it to finish subscribing – the link is valid for 48 hours.",
  subscribedTitle: "You're subscribed",
  subscribedText: "Thanks! The next issue is on its way to you.",
  alreadyTitle: "You're already subscribed",
  alreadyText: "This address is already on our list. Nothing else to do.",
  error: "That did not work. Please try again.",
  another: "Use another address",
  preferences: "Manage preferences",
  honeypot: "Leave this field empty",
  embedTitle: "Embed the form",
  embedDescription:
    "Paste this HTML into any website. It posts to your signup URL and needs no JavaScript.",
  copy: "Copy snippet",
  optional: "optional",
}

/** Options of `newsletterEmbedSnippet`. */
export interface NewsletterEmbedOptions {
  /** The URL the form posts to. */
  action: string
  labels?: Partial<NewsletterSignupLabels>
  lists?: NewsletterList[]
  listId?: string
  askName?: boolean
  privacyHref?: string
  honeypotName?: string
}

function escapeAttr(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/**
 * A self-contained HTML signup form for other websites: plain HTML with inline styles, posting
 * to `action`, no JavaScript. Pure; runs on the server too.
 */
export function newsletterEmbedSnippet({
  action,
  labels: custom,
  lists = [],
  listId,
  askName = false,
  privacyHref,
  honeypotName = "website",
}: NewsletterEmbedOptions): string {
  const l = { ...NEWSLETTER_SIGNUP_LABELS, ...custom }
  const e = escapeAttr
  const input =
    "display:block;width:100%;box-sizing:border-box;padding:8px 10px;margin:4px 0 12px;border:1px solid #d4d4d8;border-radius:6px;font:inherit;"
  const lines = [
    `<form action="${e(action)}" method="post" style="max-width:420px;font-family:system-ui,sans-serif;font-size:14px;">`,
    `  <label>${e(l.email)}<input type="email" name="email" required autocomplete="email" placeholder="${e(l.emailPlaceholder)}" style="${input}"></label>`,
  ]
  if (askName)
    lines.push(
      `  <label>${e(l.name)}<input type="text" name="name" autocomplete="given-name" style="${input}"></label>`
    )
  if (listId)
    lines.push(`  <input type="hidden" name="lists" value="${e(listId)}">`)
  else if (lists.length) {
    lines.push(
      `  <fieldset style="border:0;padding:0;margin:0 0 12px;"><legend>${e(l.lists)}</legend>`
    )
    for (const list of lists)
      lines.push(
        `    <label style="display:block;margin:4px 0;"><input type="checkbox" name="lists" value="${e(list.id)}" checked> ${e(list.name)}</label>`
      )
    lines.push("  </fieldset>")
  }
  lines.push(
    `  <div aria-hidden="true" style="position:absolute;left:-10000px;"><input type="text" name="${e(honeypotName)}" tabindex="-1" autocomplete="off"></div>`,
    `  <label style="display:block;margin:0 0 12px;"><input type="checkbox" name="consent" value="yes" required> ${e(l.consent)}${privacyHref ? ` <a href="${e(privacyHref)}">${e(l.privacy)}</a>` : ` ${e(l.privacy)}`}.</label>`,
    `  <button type="submit" style="padding:8px 16px;border:0;border-radius:6px;background:#18181b;color:#fff;font:inherit;cursor:pointer;">${e(l.submit)}</button>`,
    "</form>"
  )
  return lines.join("\n")
}

/**
 * A newsletter signup form in four variants: `inline` (email and button in a row), `card`,
 * `modal` (a button opens it in a dialog) and `embed` (a copyable plain-HTML snippet for other
 * sites). Email, optional name and extra `fields`, a list choice (`lists` as checkboxes, or one
 * hidden `listId`), the consent checkbox with a link to `privacyHref` (`linkAs` for a framework
 * link) and a honeypot field.
 *
 * Server-first: `action` is a Server Action (enhanced with `useActionState`, also working before
 * hydration) or a URL the form posts to without JS. The action returns a `NewsletterSignupState`:
 * `pending` shows "check your inbox" (double opt-in), `subscribed` the thanks, `already` that the
 * address is on the list, `error` the message above the button. A page that handled a URL post
 * passes the outcome as `state` (e.g. from `?status=pending`). Fields post as `email`, `name`,
 * `lists` (one per list), `consent`, the `fields` by name and the honeypot (`honeypotName`).
 */
export function NewsletterSignup({
  action,
  variant = "card",
  lists = [],
  listId,
  defaultLists,
  askName = false,
  fields = [],
  privacyHref,
  preferencesHref,
  linkAs: LinkAs = "a",
  hidden,
  honeypotName = "website",
  state: stateProp,
  labels: custom,
  className,
}: {
  /** A Server Action, or the URL a plain form posts to. */
  action: NewsletterSignupAction | string
  variant?: "inline" | "card" | "modal" | "embed"
  /** Lists to choose from (checkboxes); with one list or `listId` there is no choice. */
  lists?: NewsletterList[]
  /** Subscribes to this one list (a hidden field). */
  listId?: string
  /** The lists checked at first; all by default. */
  defaultLists?: string[]
  /** Asks for a name (optional field). */
  askName?: boolean
  /** Extra fields, posted by their `name`. */
  fields?: NewsletterSignupField[]
  /** The privacy policy the consent links to. */
  privacyHref?: string
  /** Linked from the "already subscribed" state. */
  preferencesHref?: string
  /** The link component, e.g. Next.js `Link` as a client reference. */
  linkAs?: React.ElementType
  /** Extra hidden fields, e.g. `{ source: "blog-footer" }`. */
  hidden?: Record<string, string>
  /** The honeypot field's name. */
  honeypotName?: string
  /** The outcome of a post the page already handled (URL mode, or a redirect). */
  state?: NewsletterSignupState
  /** Texts; see `NEWSLETTER_SIGNUP_LABELS`. */
  labels?: Partial<NewsletterSignupLabels>
  className?: string
}) {
  const labels = { ...NEWSLETTER_SIGNUP_LABELS, ...custom }
  if (variant === "embed")
    return (
      <EmbedSnippet
        action={typeof action === "string" ? action : "/newsletter/subscribe"}
        labels={labels}
        lists={lists}
        listId={listId}
        askName={askName}
        privacyHref={privacyHref}
        honeypotName={honeypotName}
        className={className}
      />
    )
  const form = (
    <SignupForm
      action={action}
      inline={variant === "inline"}
      lists={lists}
      listId={listId}
      defaultLists={defaultLists}
      askName={askName}
      fields={fields}
      privacyHref={privacyHref}
      preferencesHref={preferencesHref}
      LinkAs={LinkAs}
      hidden={hidden}
      honeypotName={honeypotName}
      initial={stateProp}
      labels={labels}
    />
  )
  if (variant === "inline")
    return (
      <div
        data-slot="newsletter-signup"
        className={cn("@container w-full", className)}
      >
        {form}
      </div>
    )
  if (variant === "modal")
    return (
      <Dialog>
        <DialogTrigger
          render={
            <Button type="button" className={className}>
              <MailIcon data-icon="inline-start" />
              {labels.open}
            </Button>
          }
        />
        <DialogContent className="@container sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{labels.title}</DialogTitle>
            <DialogDescription>{labels.description}</DialogDescription>
          </DialogHeader>
          {form}
        </DialogContent>
      </Dialog>
    )
  return (
    <Card
      data-slot="newsletter-signup"
      className={cn("@container w-full max-w-md", className)}
    >
      <CardHeader>
        <CardTitle>{labels.title}</CardTitle>
        <CardDescription>{labels.description}</CardDescription>
      </CardHeader>
      <CardContent>{form}</CardContent>
    </Card>
  )
}

function SignupForm({
  action,
  inline,
  lists,
  listId,
  defaultLists,
  askName,
  fields,
  privacyHref,
  preferencesHref,
  LinkAs,
  hidden,
  honeypotName,
  initial,
  labels,
}: {
  action: NewsletterSignupAction | string
  inline: boolean
  lists: NewsletterList[]
  listId?: string
  defaultLists?: string[]
  askName: boolean
  fields: NewsletterSignupField[]
  privacyHref?: string
  preferencesHref?: string
  LinkAs: React.ElementType
  hidden?: Record<string, string>
  honeypotName: string
  initial?: NewsletterSignupState
  labels: NewsletterSignupLabels
}) {
  const id = React.useId()
  // "Use another address" remounts the form with a fresh state.
  const [round, setRound] = React.useState(0)
  return (
    <SignupRound
      key={round}
      id={id}
      onReset={() => setRound((r) => r + 1)}
      {...{
        action,
        inline,
        lists,
        listId,
        defaultLists,
        askName,
        fields,
        privacyHref,
        preferencesHref,
        LinkAs,
        hidden,
        honeypotName,
        labels,
      }}
      initial={round === 0 ? initial : undefined}
    />
  )
}

function SignupRound({
  id,
  onReset,
  action,
  inline,
  lists,
  listId,
  defaultLists,
  askName,
  fields,
  privacyHref,
  preferencesHref,
  LinkAs,
  hidden,
  honeypotName,
  initial,
  labels,
}: {
  id: string
  onReset: () => void
  action: NewsletterSignupAction | string
  inline: boolean
  lists: NewsletterList[]
  listId?: string
  defaultLists?: string[]
  askName: boolean
  fields: NewsletterSignupField[]
  privacyHref?: string
  preferencesHref?: string
  LinkAs: React.ElementType
  hidden?: Record<string, string>
  honeypotName: string
  initial?: NewsletterSignupState
  labels: NewsletterSignupLabels
}) {
  const { state, formProps } = useNewsletterForm(
    action,
    initial ?? { status: "idle" }
  )
  const again = (
    <Button type="button" variant="outline" size="sm" onClick={onReset}>
      {labels.another}
    </Button>
  )
  if (state.status === "pending")
    return (
      <ResultPanel
        icon={MailCheckIcon}
        title={labels.pendingTitle}
        actions={again}
      >
        {labels.pendingText.replace(
          "{email}",
          state.email || labels.email.toLowerCase()
        )}
      </ResultPanel>
    )
  if (state.status === "subscribed")
    return (
      <ResultPanel icon={CheckIcon} title={labels.subscribedTitle}>
        {labels.subscribedText}
      </ResultPanel>
    )
  if (state.status === "already")
    return (
      <ResultPanel
        icon={UserCheckIcon}
        title={labels.alreadyTitle}
        actions={
          <>
            {preferencesHref && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<LinkAs href={preferencesHref} />}
              >
                {labels.preferences}
              </Button>
            )}
            {again}
          </>
        }
      >
        {labels.alreadyText}
      </ResultPanel>
    )

  const choice = !listId && lists.length > 1
  const checked = new Set(defaultLists ?? lists.map((l) => l.id))
  const error =
    state.status === "error" ? state.message || labels.error : undefined
  return (
    <form
      {...formProps}
      aria-describedby={error ? `${id}-error` : undefined}
      className="relative flex flex-col gap-3"
    >
      <Honeypot name={honeypotName} label={labels.honeypot} />
      {Object.entries(hidden ?? {}).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {listId ? (
        <input type="hidden" name="lists" value={listId} />
      ) : (
        lists.length === 1 && (
          <input type="hidden" name="lists" value={lists[0].id} />
        )
      )}
      <div
        className={cn(
          "flex flex-col gap-3",
          inline && "@md:flex-row @md:items-end"
        )}
      >
        {askName && (
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor={`${id}-name`}>
              {labels.name}{" "}
              <span className="font-normal text-muted-foreground">
                ({labels.optional})
              </span>
            </Label>
            <Input
              id={`${id}-name`}
              name="name"
              autoComplete="given-name"
              placeholder={labels.namePlaceholder}
            />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor={`${id}-email`}>{labels.email}</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder={labels.emailPlaceholder}
            aria-invalid={error ? true : undefined}
          />
        </div>
        {inline && (
          <PublicSubmit
            pendingLabel={labels.submitting}
            className="hidden @md:inline-flex"
          >
            {labels.submit}
          </PublicSubmit>
        )}
      </div>
      {fields.map((f) => (
        <div key={f.name} className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-${f.name}`}>
            {f.label}
            {!f.required && (
              <span className="font-normal text-muted-foreground">
                {" "}
                ({labels.optional})
              </span>
            )}
          </Label>
          <Input
            id={`${id}-${f.name}`}
            name={f.name}
            type={f.type ?? "text"}
            required={f.required}
            placeholder={f.placeholder}
            autoComplete={f.autoComplete}
          />
        </div>
      ))}
      {choice && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">{labels.lists}</legend>
          {lists.map((l) => (
            <label
              key={l.id}
              className="flex cursor-pointer items-start gap-2 text-sm"
            >
              <NativeCheckbox
                name="lists"
                value={l.id}
                defaultChecked={checked.has(l.id)}
                className="mt-0.5"
              />
              <span className="flex flex-col">
                <span>{l.name}</span>
                {l.description && (
                  <span className="text-xs text-muted-foreground">
                    {l.description}
                  </span>
                )}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <label className="flex cursor-pointer items-start gap-2 text-sm text-muted-foreground">
        <NativeCheckbox
          name="consent"
          value="yes"
          required
          className="mt-0.5"
        />
        <span>
          {labels.consent}{" "}
          {privacyHref ? (
            <LinkAs
              href={privacyHref}
              className="text-foreground underline underline-offset-2"
            >
              {labels.privacy}
            </LinkAs>
          ) : (
            labels.privacy
          )}
          .
        </span>
      </label>
      <div id={`${id}-error`}>
        <FormError>{error}</FormError>
      </div>
      <PublicSubmit
        pendingLabel={labels.submitting}
        className={cn(inline && "@md:hidden")}
      >
        {labels.submit}
      </PublicSubmit>
    </form>
  )
}

function EmbedSnippet({
  className,
  labels,
  ...options
}: NewsletterEmbedOptions & {
  labels: NewsletterSignupLabels
  className?: string
}) {
  const snippet = newsletterEmbedSnippet({ ...options, labels })
  return (
    <Card
      data-slot="newsletter-signup"
      className={cn("w-full min-w-0", className)}
    >
      <CardHeader>
        <CardTitle>{labels.embedTitle}</CardTitle>
        <CardDescription>{labels.embedDescription}</CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-2">
        <div className="relative min-w-0 rounded-lg border bg-muted/40">
          <div className="absolute top-1.5 right-1.5">
            <CopyButton value={snippet} labels={{ copy: labels.copy }} />
          </div>
          <pre className="max-h-80 overflow-auto p-3 pr-10 font-mono text-xs leading-relaxed">
            <code>{snippet}</code>
          </pre>
        </div>
      </CardContent>
    </Card>
  )
}
