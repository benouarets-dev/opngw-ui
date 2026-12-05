"use client"

import { KeyRoundIcon, PlusIcon } from "lucide-react"
import * as React from "react"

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
import { cn } from "@/lib/utils"

/** An API key as listed (the secret itself is never listed). */
export interface ApiKey {
  id: string
  name: string
  /** The visible start of the key, e.g. `opngw_live_7Hq2`. */
  prefix: string
  scopes: string[]
  /** ISO timestamps; `null` = never / no expiry. */
  createdAt: string
  createdBy?: string
  lastUsedAt: string | null
  expiresAt: string | null
}

/** A permission a key can have. */
export interface ApiScope {
  value: string
  label: string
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
}

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "")

/**
 * An API keys page: a list of keys with name, masked prefix, scopes, creation, last use and expiry
 * (expired and unused keys stand out), "Create API key" with name, scopes and expiry, the new
 * secret shown once with a copy button, and revoke behind a type-to-confirm dialog. `onCreate`
 * returns the full secret. Times are relative to `now` in the `locale`.
 */
export function ApiKeys({
  keys,
  scopes,
  expiries = [
    { value: "30", label: "30 days" },
    { value: "90", label: "90 days" },
    { value: "365", label: "1 year" },
    { value: "", label: "No expiry" },
  ],
  onCreate,
  onRevoke,
  now,
  locale = "en",
  labels: custom,
  className,
}: {
  keys: ApiKey[]
  scopes: ApiScope[]
  /** Expiry choices in days; `""` for none. The first is the default. */
  expiries?: { value: string; label: string }[]
  onCreate?: (key: {
    name: string
    scopes: string[]
    expiresInDays: number | null
  }) => Promise<string> | string
  onRevoke?: (id: string) => void | Promise<void>
  now: number
  locale?: string
  labels?: Partial<ApiKeysLabels>
  className?: string
}) {
  const labels = { ...API_KEYS_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const [chosen, setChosen] = React.useState<string[]>(
    scopes[0] ? [scopes[0].value] : []
  )
  const [expiry, setExpiry] = React.useState(expiries[0]?.value ?? "")
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const date = new Intl.DateTimeFormat(locale, {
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
      setSecret(null)
      setName("")
      setChosen(scopes[0] ? [scopes[0].value] : [])
    }
  }
  const scopeLabel = (v: string) =>
    scopes.find((s) => s.value === v)?.label ?? v
  const create = onCreate && (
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
      {keys.length === 0 ? (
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
                          {fill(labels.createdBy, {
                            name: k.createdBy ?? "",
                            time: ago(k.createdAt),
                          })}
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
                          <Badge variant="destructive">{labels.expired}</Badge>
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
                        {onRevoke && (
                          <ConfirmDialog
                            tone="destructive"
                            title={labels.revokeTitle}
                            description={fill(labels.revokeDescription, {
                              name: k.name,
                            })}
                            confirmText={k.name}
                            confirmLabel={labels.revoke}
                            onConfirm={() => onRevoke(k.id)}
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
        <DialogContent className="sm:max-w-md">
          {secret ? (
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
                setSecret(
                  await onCreate({
                    name: name.trim(),
                    scopes: chosen,
                    expiresInDays: expiry ? Number(expiry) : null,
                  })
                )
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
                  disabled={!name.trim() || chosen.length === 0}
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
