"use client"

import {
  CircleAlertIcon,
  ClockAlertIcon,
  KeyRoundIcon,
  PlusIcon,
} from "lucide-react"
import * as React from "react"

import {
  type Action,
  ActionForm,
  useFieldError,
} from "@/components/opngw/action-form"
import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { EmptyState } from "@/components/opngw/empty-state"
import { SecretValue } from "@/components/opngw/secret-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** An API key as listed (the secret itself is never listed). */
export interface ApiKey {
  /** Stable id, passed to `onRevoke`. */
  id: string
  /** What the key is for. */
  name: string
  /** The visible start of the key, e.g. `opngw_live_7Hq2`. */
  prefix: string
  /** `ApiScope` values. */
  scopes: string[]
  /** ISO timestamp. */
  createdAt: string
  /** Name of the creator. */
  createdBy?: string
  /** ISO timestamp; `null` = never used. */
  lastUsedAt: string | null
  /** ISO timestamp; `null` = no expiry. */
  expiresAt: string | null
}

/** A permission a key can have. */
export interface ApiScope {
  /** Stable value, sent to `onCreate`. */
  value: string
  /** Display name. */
  label: string
  /** What the scope allows. */
  description?: string
}

/** The texts of the API keys page. */
export interface ApiKeysLabels {
  create: string
  createTitle: string
  createDescription: string
  name: string
  namePlaceholder: string
  scopes: string
  expiry: string
  cancel: string
  createButton: string
  created: string
  createdHint: string
  done: string
  key: string
  lastUsed: string
  expires: string
  never: string
  noExpiry: string
  expired: string
  revoke: string
  revokeTitle: string
  /** `{name}`. */
  revokeDescription: string
  emptyTitle: string
  emptyDescription: string
  /** `{name}`, `{time}`. */
  createdBy: string
  /** Without a creator, `{time}`. */
  createdAt?: string
  /** Default expiry choice of 30 days. */
  days30?: string
  /** Default expiry choice of 90 days. */
  days90?: string
  /** Default expiry choice of a year. */
  year1?: string
  /** Shown when `onCreate` throws. */
  createError?: string
  /** Accessible name of the loading placeholder. */
  loading?: string
}

export const API_KEYS_LABELS: ApiKeysLabels = {
  create: "Create API key",
  createTitle: "New API key",
  createDescription:
    "Keys act on behalf of the team. Give each key only the scopes it needs.",
  name: "Name",
  namePlaceholder: "e.g. CI deploys",
  scopes: "Scopes",
  expiry: "Expires",
  cancel: "Cancel",
  createButton: "Create key",
  created: "Your new API key",
  createdHint:
    "Copy it now – it is shown only once. Store it in your secret manager.",
  done: "Done",
  key: "Key",
  lastUsed: "Last used",
  expires: "Expires",
  never: "Never",
  noExpiry: "No expiry",
  expired: "Expired",
  revoke: "Revoke",
  revokeTitle: "Revoke this API key?",
  revokeDescription:
    "Requests with {name} fail immediately. Anything that uses it stops working.",
  emptyTitle: "No API keys yet",
  emptyDescription: "Create a key to use the API and the CLI in CI.",
  createdBy: "Created by {name} {time}",
  createdAt: "Created {time}",
  days30: "30 days",
  days90: "90 days",
  year1: "1 year",
  createError: "The key was not created. Please try again.",
  loading: "Loading API keys",
}

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "")

/**
 * An API keys page: a list of keys with name, masked prefix, scopes, creation, last use and expiry
 * (expired and unused keys stand out), "Create API key" with name, scopes and expiry, the new
 * secret shown once with a copy button, and revoke behind a type-to-confirm dialog. `onCreate`
 * returns the full secret. Times are relative to `now` in the `locale`.
 *
 * Server-first: a Server Component page passes the `keys` it loaded and Server Actions instead of
 * the callbacks. `createAction` receives the fields `name`, `scopes` (one entry per scope) and
 * `expiresInDays` (`""` = no expiry) and returns `{ ok: true, secret }`; the secret is shown once
 * in the dialog. `{ error }` or `fieldErrors.name` are shown in the form. `revokeAction` receives
 * `id` after the type-to-confirm dialog; an `{ error }` it returns stays in the dialog. Revalidate
 * the page in the actions so the list updates. The callbacks keep working and win when both are
 * given.
 */
export function ApiKeys({
  keys,
  scopes,
  expiries: expiriesProp,
  onCreate,
  onRevoke,
  createAction,
  revokeAction,
  now,
  loading = false,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The keys of the team. */
  keys: ApiKey[]
  /** The scopes a new key can get; the first is preselected. */
  scopes: ApiScope[]
  /** Expiry choices in days; `""` for none. The first is the default. Defaults to 30, 90, 365 days and none, named by the labels. */
  expiries?: { value: string; label: string }[]
  /** Adds "Create API key"; returns the full secret, shown once. Throwing shows `labels.createError`. */
  onCreate?: (key: {
    name: string
    scopes: string[]
    expiresInDays: number | null
  }) => Promise<string> | string
  /** Adds "Revoke" behind a type-to-confirm dialog. */
  onRevoke?: (id: string) => void | Promise<void>
  /**
   * Server-first create: a Server Action receiving `name`, `scopes` and `expiresInDays`; return
   * `{ ok: true, secret }` to show the key once, or `{ error }` / `{ fieldErrors: { name } }`.
   */
  createAction?: Action
  /** Server-first revoke: a Server Action receiving `id`; `{ error }` stays in the dialog. */
  revokeAction?: Action
  /** "Now" in ms for relative times (pass it for stable server renders). */
  now: number
  /** Shows placeholder rows instead of the keys. */
  loading?: boolean
  /** BCP 47 locale for the dates. */
  locale?: string
  /** Texts; defaults to `API_KEYS_LABELS`. */
  labels?: Partial<ApiKeysLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...API_KEYS_LABELS, ...custom }
  const expiries = expiriesProp ?? [
    { value: "30", label: labels.days30 ?? "30" },
    { value: "90", label: labels.days90 ?? "90" },
    { value: "365", label: labels.year1 ?? "365" },
    { value: "", label: labels.noExpiry },
  ]
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const [chosen, setChosen] = React.useState<string[]>(
    scopes[0] ? [scopes[0].value] : []
  )
  const [expiry, setExpiry] = React.useState(expiries[0]?.value ?? "")
  const relative = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
  })
  const date = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const ago = (iso: string) => {
    const d = (Date.parse(iso) - now) / 86_400_000
    if (Math.abs(d) < 1 / 24)
      return relative.format(Math.round(d * 1440), "minute")
    if (Math.abs(d) < 1) return relative.format(Math.round(d * 24), "hour")
    return relative.format(Math.round(d), "day")
  }
  const close = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setFailed(false)
      setSecret(null)
      setName("")
      setChosen(scopes[0] ? [scopes[0].value] : [])
    }
  }
  const scopeLabel = (v: string) =>
    scopes.find((s) => s.value === v)?.label ?? v
  const revoke =
    onRevoke ??
    (revokeAction &&
      (async (id: string) => {
        const data = new FormData()
        data.set("id", id)
        const result = await revokeAction({}, data)
        if (result.error) throw new Error(result.error)
      }))
  const create = (onCreate || createAction) && (
    <Button onClick={() => setOpen(true)}>
      <PlusIcon data-icon="inline-start" />
      {labels.create}
    </Button>
  )
  return (
    <div
      data-slot="api-keys"
      className={cn("flex min-w-0 flex-col gap-4", className)}
    >
      {loading ? (
        <div
          role="status"
          aria-busy
          aria-label={labels.loading}
          className="divide-y rounded-xl border"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
              <Skeleton className="h-5 w-28" />
              <Skeleton className="hidden h-4 w-20 sm:block" />
            </div>
          ))}
        </div>
      ) : keys.length === 0 ? (
        <EmptyState
          variant="first-use"
          icon={KeyRoundIcon}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        >
          {create}
        </EmptyState>
      ) : (
        <>
          {create && <div className="flex justify-end">{create}</div>}
          <div className="relative overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">
                    {labels.name}
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    {labels.key}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-2 font-medium md:table-cell"
                  >
                    {labels.scopes}
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    {labels.lastUsed}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-4 py-2 font-medium sm:table-cell"
                  >
                    {labels.expires}
                  </th>
                  <th scope="col" className="px-4 py-2">
                    <span className="sr-only">{labels.revoke}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {keys.map((k) => {
                  const expired =
                    k.expiresAt !== null && Date.parse(k.expiresAt) <= now
                  return (
                    <tr
                      key={k.id}
                      className={cn(expired && "text-muted-foreground")}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">
                          {k.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {fill(
                            k.createdBy || !labels.createdAt
                              ? labels.createdBy
                              : labels.createdAt,
                            {
                              name: k.createdBy ?? "",
                              time: ago(k.createdAt),
                            }
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                          {k.prefix}••••
                        </code>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {k.scopes.map((s) => (
                            <Badge
                              key={s}
                              variant="outline"
                              className="font-normal"
                            >
                              {scopeLabel(s)}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {k.lastUsedAt ? (
                          <time dateTime={k.lastUsedAt}>
                            {ago(k.lastUsedAt)}
                          </time>
                        ) : (
                          <span className="text-muted-foreground">
                            {labels.never}
                          </span>
                        )}
                      </td>
                      <td className="hidden px-4 py-3 whitespace-nowrap sm:table-cell">
                        {expired ? (
                          <Badge variant="destructive">
                            <ClockAlertIcon data-icon="inline-start" />
                            {labels.expired}
                          </Badge>
                        ) : k.expiresAt ? (
                          <time dateTime={k.expiresAt}>
                            {date.format(Date.parse(k.expiresAt))}
                          </time>
                        ) : (
                          <span className="text-muted-foreground">
                            {labels.noExpiry}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {revoke && (
                          <ConfirmDialog
                            tone="destructive"
                            title={labels.revokeTitle}
                            description={fill(labels.revokeDescription, {
                              name: k.name,
                            })}
                            confirmText={k.name}
                            confirmLabel={labels.revoke}
                            onConfirm={() => revoke(k.id)}
                            trigger={
                              <Button size="sm" variant="ghost">
                                {labels.revoke}
                              </Button>
                            }
                          />
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
          {createAction && !onCreate ? (
            <CreateKeyForm
              action={createAction}
              scopes={scopes}
              expiries={expiries}
              labels={labels}
              onClose={() => close(false)}
            />
          ) : secret ? (
            <>
              <DialogHeader>
                <DialogTitle>{labels.created}</DialogTitle>
              </DialogHeader>
              <SecretValue
                value={secret}
                title={name}
                description={labels.createdHint}
              />
              <DialogFooter>
                <Button onClick={() => close(false)}>{labels.done}</Button>
              </DialogFooter>
            </>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={async (event) => {
                event.preventDefault()
                if (!name.trim() || chosen.length === 0 || !onCreate) return
                setPending(true)
                setFailed(false)
                try {
                  setSecret(
                    await onCreate({
                      name: name.trim(),
                      scopes: chosen,
                      expiresInDays: expiry ? Number(expiry) : null,
                    })
                  )
                } catch {
                  setFailed(true)
                } finally {
                  setPending(false)
                }
              }}
            >
              <DialogHeader>
                <DialogTitle>{labels.createTitle}</DialogTitle>
                <DialogDescription>
                  {labels.createDescription}
                </DialogDescription>
              </DialogHeader>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                {labels.name}
                <Input
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={labels.namePlaceholder}
                  className="font-normal"
                />
              </label>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 text-sm font-medium">
                  {labels.scopes}
                </legend>
                {scopes.map((s) => (
                  <label
                    key={s.value}
                    className="flex items-start gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={chosen.includes(s.value)}
                      onChange={(e) =>
                        setChosen(
                          e.target.checked
                            ? [...chosen, s.value]
                            : chosen.filter((c) => c !== s.value)
                        )
                      }
                      className="mt-0.5 size-4 accent-[var(--primary)]"
                    />
                    <span className="flex flex-col">
                      <span className="font-medium">{s.label}</span>
                      {s.description && (
                        <span className="text-xs text-muted-foreground">
                          {s.description}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </fieldset>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                {labels.expiry}
                <NativeSelect
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full font-normal"
                >
                  {expiries.map((x) => (
                    <NativeSelectOption key={x.value} value={x.value}>
                      {x.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
              {failed && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-sm text-destructive"
                >
                  <CircleAlertIcon className="size-4 shrink-0" aria-hidden />
                  {labels.createError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => close(false)}
                >
                  {labels.cancel}
                </Button>
                <Button
                  type="submit"
                  disabled={pending || !name.trim() || chosen.length === 0}
                >
                  {labels.createButton}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** The create dialog's form when a Server Action creates the key. */
function CreateKeyForm({
  action,
  scopes,
  expiries,
  labels,
  onClose,
}: {
  action: Action
  scopes: ApiScope[]
  expiries: { value: string; label: string }[]
  labels: ApiKeysLabels
  onClose: () => void
}) {
  return (
    <ActionForm
      action={action}
      submit={labels.createButton}
      success={false}
      onSuccess={onClose}
      labels={{
        secretTitle: labels.key,
        secretDescription: labels.createdHint,
      }}
      layout={({ outcome, button, done }) =>
        done ? (
          <>
            <DialogHeader>
              <DialogTitle>{labels.created}</DialogTitle>
            </DialogHeader>
            {outcome}
            <DialogFooter>
              <Button type="button" onClick={onClose}>
                {labels.done}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{labels.createTitle}</DialogTitle>
              <DialogDescription>{labels.createDescription}</DialogDescription>
            </DialogHeader>
            <NameField labels={labels} />
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-sm font-medium">
                {labels.scopes}
              </legend>
              {scopes.map((s, i) => (
                <label key={s.value} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="scopes"
                    value={s.value}
                    defaultChecked={i === 0}
                    className="mt-0.5 size-4 accent-[var(--primary)]"
                  />
                  <span className="flex flex-col">
                    <span className="font-medium">{s.label}</span>
                    {s.description && (
                      <span className="text-xs text-muted-foreground">
                        {s.description}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {labels.expiry}
              <NativeSelect
                name="expiresInDays"
                defaultValue={expiries[0]?.value ?? ""}
                className="w-full font-normal"
              >
                {expiries.map((x) => (
                  <NativeSelectOption key={x.value} value={x.value}>
                    {x.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            {outcome}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                {labels.cancel}
              </Button>
              {button}
            </DialogFooter>
          </>
        )
      }
    />
  )
}

function NameField({ labels }: { labels: ApiKeysLabels }) {
  const error = useFieldError("name")
  const id = React.useId()
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {labels.name}
      <Input
        autoFocus
        required
        name="name"
        placeholder={labels.namePlaceholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id : undefined}
        className="font-normal"
      />
      {error && (
        <span id={id} className="text-xs font-normal text-destructive">
          {error}
        </span>
      )}
    </label>
  )
}
