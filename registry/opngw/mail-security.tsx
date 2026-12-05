"use client"

import {
  KeyRoundIcon,
  LaptopIcon,
  LockIcon,
  PlusIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import * as React from "react"

import { CopyValue } from "@/components/opngw/copy-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))
const fmtDate = (iso: string, locale?: string) =>
  new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso))

function Section({
  title,
  description,
  icon,
  action,
  children,
  className,
}: {
  title: string
  description?: string
  icon: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 text-muted-foreground">{icon}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 id={id} className="font-medium">
            {title}
          </h3>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------
 * App passwords
 * ---------------------------------------------------------------------------------------- */

export interface AppPassword {
  id: string
  name: string
  created: string
  lastUsed?: string
  /** What it may access. */
  scopes?: string[]
}

export interface AppPasswordsLabels {
  title: string
  description: string
  create: string
  name: string
  namePlaceholder: string
  revoke: string
  created: string
  lastUsed: string
  never: string
  newPassword: string
  shownOnce: string
  copy: string
  done: string
  empty: string
}

export const APP_PASSWORDS_LABELS: AppPasswordsLabels = {
  title: "App passwords",
  description:
    "For mail, calendar and contacts apps that can't sign in with the browser (IMAP, SMTP, CalDAV, CardDAV).",
  create: "Create",
  name: "App name",
  namePlaceholder: "e.g. Thunderbird on laptop",
  revoke: "Revoke {name}",
  created: "Created {date}",
  lastUsed: "last used {date}",
  never: "never used",
  newPassword: "Password for {name}",
  shownOnce: "Copy it now: it is shown only once.",
  copy: "Copy password",
  done: "Done",
  empty: "No app passwords.",
}

/** App passwords: create (the secret shows once, from `onCreate`), list with last use, revoke. */
export function AppPasswords({
  passwords,
  onCreate,
  onRevoke,
  locale,
  labels: custom,
  className,
}: {
  passwords: AppPassword[]
  /** Creates one and returns the plain secret (shown once). */
  onCreate: (name: string) => Promise<string> | string
  onRevoke: (id: string) => void
  locale?: string
  labels?: Partial<AppPasswordsLabels>
  className?: string
}) {
  const labels = { ...APP_PASSWORDS_LABELS, ...custom }
  const [name, setName] = React.useState("")
  const [secret, setSecret] = React.useState<{ name: string; value: string }>()
  return (
    <Section
      title={labels.title}
      description={labels.description}
      icon={<KeyRoundIcon className="size-4" />}
      className={className}
    >
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const n = name.trim()
          if (!n) return
          setSecret({ name: n, value: await onCreate(n) })
          setName("")
        }}
      >
        <Input
          aria-label={labels.name}
          placeholder={labels.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8"
        />
        <Button type="submit" size="sm">
          <PlusIcon /> {labels.create}
        </Button>
      </form>
      {secret ? (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm"
        >
          <p className="font-medium">
            {fill(labels.newPassword, { name: secret.name })}
          </p>
          <CopyValue value={secret.value} label={labels.copy} />
          <p className="text-xs text-muted-foreground">{labels.shownOnce}</p>
          <Button
            size="sm"
            variant="outline"
            className="w-fit"
            onClick={() => setSecret(undefined)}
          >
            {labels.done}
          </Button>
        </div>
      ) : null}
      <ul className="flex flex-col divide-y rounded-lg border text-sm">
        {passwords.length === 0 ? (
          <li className="p-3 text-muted-foreground">{labels.empty}</li>
        ) : null}
        {passwords.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{p.name}</span>
              <span className="text-xs text-muted-foreground">
                {fill(labels.created, { date: fmtDate(p.created, locale) })} ·{" "}
                {p.lastUsed
                  ? fill(labels.lastUsed, { date: fmtDate(p.lastUsed, locale) })
                  : labels.never}
              </span>
              {p.scopes?.length ? (
                <span className="mt-1 flex flex-wrap gap-1">
                  {p.scopes.map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="font-mono text-[10px]"
                    >
                      {s}
                    </Badge>
                  ))}
                </span>
              ) : null}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={fill(labels.revoke, { name: p.name })}
              title={fill(labels.revoke, { name: p.name })}
              onClick={() => onRevoke(p.id)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Two-factor
 * ---------------------------------------------------------------------------------------- */

export interface TwoFactorLabels {
  title: string
  description: string
  enabled: string
  disabled: string
  enable: string
  disable: string
  scan: string
  manual: string
  copySecret: string
  code: string
  verify: string
  invalid: string
  recovery: string
  recoveryHint: string
  cancel: string
}

export const TWO_FACTOR_LABELS: TwoFactorLabels = {
  title: "Two-factor authentication",
  description: "A code from an authenticator app (TOTP) on every sign-in.",
  enabled: "On",
  disabled: "Off",
  enable: "Set up",
  disable: "Turn off",
  scan: "Scan this code with your authenticator app.",
  manual: "Or enter the key by hand",
  copySecret: "Copy key",
  code: "6-digit code",
  verify: "Verify and turn on",
  invalid: "That code didn't match. Try the next one.",
  recovery: "Recovery codes",
  recoveryHint: "Keep these somewhere safe. Each works once.",
  cancel: "Cancel",
}

/**
 * TOTP setup: a QR slot (`qr`, render it with any QR component from `otpauthUrl`), the key to
 * type by hand, code verification through `onVerify`, recovery codes, and turning it off.
 */
export function TwoFactorSetup({
  enabled,
  secret,
  otpauthUrl,
  qr,
  onStart,
  onVerify,
  onDisable,
  recoveryCodes,
  labels: custom,
  className,
}: {
  enabled: boolean
  /** The base32 key while setting up. */
  secret?: string
  otpauthUrl?: string
  /** The QR code (an <img>, <svg> or a QR component) for `otpauthUrl`. */
  qr?: React.ReactNode
  /** Starts setup: the caller creates a secret and passes `secret`/`qr`. */
  onStart: () => void
  /** Whether the code is right; on success 2FA is on. */
  onVerify: (code: string) => Promise<boolean> | boolean
  onDisable: () => void
  /** Shown after enabling. */
  recoveryCodes?: string[]
  labels?: Partial<TwoFactorLabels>
  className?: string
}) {
  const labels = { ...TWO_FACTOR_LABELS, ...custom }
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState(false)
  return (
    <Section
      title={labels.title}
      description={labels.description}
      icon={<SmartphoneIcon className="size-4" />}
      className={className}
      action={
        <Badge
          variant={enabled ? "secondary" : "outline"}
          className={cn(
            enabled &&
              "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          )}
        >
          {enabled ? <ShieldCheckIcon /> : null}
          {enabled ? labels.enabled : labels.disabled}
        </Badge>
      }
    >
      {enabled ? (
        <div className="flex flex-col gap-3">
          {recoveryCodes?.length ? (
            <div className="rounded-lg border p-3">
              <p className="text-sm font-medium">{labels.recovery}</p>
              <p className="mb-2 text-xs text-muted-foreground">
                {labels.recoveryHint}
              </p>
              <ul className="grid grid-cols-2 gap-1 font-mono text-xs sm:grid-cols-4">
                {recoveryCodes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={onDisable}
          >
            {labels.disable}
          </Button>
        </div>
      ) : secret ? (
        <form
          className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row"
          onSubmit={async (e) => {
            e.preventDefault()
            const ok = await onVerify(code.replace(/\s/g, ""))
            setError(!ok)
            if (ok) setCode("")
          }}
        >
          <div className="grid size-40 shrink-0 place-items-center rounded-md bg-white p-2">
            {qr}
          </div>
          <div className="flex min-w-0 flex-col gap-2 text-sm">
            <p>{labels.scan}</p>
            <p className="text-xs text-muted-foreground">{labels.manual}</p>
            <CopyValue value={secret} label={labels.copySecret} />
            {otpauthUrl ? <span className="sr-only">{otpauthUrl}</span> : null}
            <Input
              aria-label={labels.code}
              placeholder={labels.code}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              value={code}
              aria-invalid={error || undefined}
              onChange={(e) => setCode(e.target.value)}
              className="h-9 w-40 font-mono tracking-widest"
            />
            {error ? (
              <p role="alert" className="text-xs text-destructive">
                {labels.invalid}
              </p>
            ) : null}
            <Button type="submit" size="sm" className="w-fit">
              {labels.verify}
            </Button>
          </div>
        </form>
      ) : (
        <Button size="sm" className="w-fit" onClick={onStart}>
          {labels.enable}
        </Button>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Sessions
 * ---------------------------------------------------------------------------------------- */

export interface ActiveSession {
  id: string
  /** "Firefox on macOS", "Thunderbird (IMAP)". */
  client: string
  ip: string
  location?: string
  lastActive: string
  current?: boolean
  kind?: "browser" | "app"
}

export interface ActiveSessionsLabels {
  title: string
  description: string
  current: string
  revoke: string
  revokeOthers: string
}

export const ACTIVE_SESSIONS_LABELS: ActiveSessionsLabels = {
  title: "Active sessions",
  description: "Browsers and apps signed in to your account.",
  current: "This device",
  revoke: "Sign out {client}",
  revokeOthers: "Sign out everywhere else",
}

/** Signed-in browsers and apps with IP, place and last activity; sign out one or all others. */
export function ActiveSessions({
  sessions,
  onRevoke,
  onRevokeOthers,
  locale,
  labels: custom,
  className,
}: {
  sessions: ActiveSession[]
  onRevoke: (id: string) => void
  onRevokeOthers?: () => void
  locale?: string
  labels?: Partial<ActiveSessionsLabels>
  className?: string
}) {
  const labels = { ...ACTIVE_SESSIONS_LABELS, ...custom }
  return (
    <Section
      title={labels.title}
      description={labels.description}
      icon={<LaptopIcon className="size-4" />}
      className={className}
      action={
        onRevokeOthers ? (
          <Button variant="outline" size="sm" onClick={onRevokeOthers}>
            {labels.revokeOthers}
          </Button>
        ) : null
      }
    >
      <ul className="flex flex-col divide-y rounded-lg border text-sm">
        {sessions.map((s) => (
          <li key={s.id} className="flex items-center gap-3 p-3">
            {s.kind === "app" ? (
              <KeyRoundIcon className="size-4 text-muted-foreground" />
            ) : (
              <LaptopIcon className="size-4 text-muted-foreground" />
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 font-medium">
                {s.client}
                {s.current ? (
                  <Badge variant="secondary">{labels.current}</Badge>
                ) : null}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {[s.ip, s.location, fmtDate(s.lastActive, locale)]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            {!s.current ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={fill(labels.revoke, { client: s.client })}
                title={fill(labels.revoke, { client: s.client })}
                onClick={() => onRevoke(s.id)}
              >
                <Trash2Icon />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ------------------------------------------------------------------------------------------
 * Encryption keys
 * ---------------------------------------------------------------------------------------- */

export interface EncryptionKey {
  id: string
  type: "smime" | "openpgp"
  /** Subject or user id. */
  subject: string
  fingerprint: string
  expires?: string
  status: "valid" | "expired" | "revoked" | "untrusted"
}

export interface EncryptionKeysLabels {
  title: string
  description: string
  encryptAtRest: string
  encryptAtRestHint: string
  off: string
  upload: string
  uploadHint: string
  remove: string
  expires: string
  types: Record<EncryptionKey["type"], string>
  status: Record<EncryptionKey["status"], string>
  empty: string
}

export const ENCRYPTION_KEYS_LABELS: EncryptionKeysLabels = {
  title: "Encryption",
  description:
    "Public keys for S/MIME and OpenPGP. With encryption at rest, new mail is stored encrypted with your key.",
  encryptAtRest: "Encrypt incoming mail at rest",
  encryptAtRestHint:
    "Only you can read stored mail; server-side search of bodies stops working.",
  off: "Off",
  upload: "Upload key",
  uploadHint: ".asc, .pem, .crt or .cer",
  remove: "Remove key {fingerprint}",
  expires: "expires {date}",
  types: { smime: "S/MIME", openpgp: "OpenPGP" },
  status: {
    valid: "Valid",
    expired: "Expired",
    revoked: "Revoked",
    untrusted: "Untrusted",
  },
  empty: "No keys uploaded.",
}

/** S/MIME and OpenPGP keys (upload as text through `onUpload`, status, remove) and encryption at rest. */
export function EncryptionKeys({
  keys,
  onUpload,
  onRemove,
  atRest,
  onAtRestChange,
  locale,
  labels: custom,
  className,
}: {
  keys: EncryptionKey[]
  /** Gets the file name and its text (armored key or PEM certificate). */
  onUpload: (name: string, text: string) => void
  onRemove: (id: string) => void
  /** The encryption-at-rest method, or `off`. */
  atRest?: "off" | "smime" | "openpgp"
  onAtRestChange?: (value: "off" | "smime" | "openpgp") => void
  locale?: string
  labels?: Partial<EncryptionKeysLabels>
  className?: string
}) {
  const labels = {
    ...ENCRYPTION_KEYS_LABELS,
    ...custom,
    types: { ...ENCRYPTION_KEYS_LABELS.types, ...custom?.types },
    status: { ...ENCRYPTION_KEYS_LABELS.status, ...custom?.status },
  }
  const file = React.useRef<HTMLInputElement>(null)
  return (
    <Section
      title={labels.title}
      description={labels.description}
      icon={<LockIcon className="size-4" />}
      className={className}
      action={
        <>
          <Button
            variant="outline"
            size="sm"
            title={labels.uploadHint}
            onClick={() => file.current?.click()}
          >
            <UploadIcon /> {labels.upload}
          </Button>
          <input
            ref={file}
            type="file"
            accept=".asc,.pem,.crt,.cer,.gpg,.pgp"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (f) onUpload(f.name, await f.text())
              e.target.value = ""
            }}
          />
        </>
      }
    >
      <ul className="flex flex-col divide-y rounded-lg border text-sm">
        {keys.length === 0 ? (
          <li className="p-3 text-muted-foreground">{labels.empty}</li>
        ) : null}
        {keys.map((k) => (
          <li key={k.id} className="flex items-center gap-3 p-3">
            <Badge variant="outline">{labels.types[k.type]}</Badge>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{k.subject}</span>
              <span className="truncate font-mono text-xs text-muted-foreground">
                {k.fingerprint}
                {k.expires
                  ? ` · ${fill(labels.expires, { date: new Intl.DateTimeFormat(locale ?? "en-US", { dateStyle: "medium" }).format(new Date(k.expires)) })}`
                  : ""}
              </span>
            </div>
            <Badge
              variant={k.status === "valid" ? "secondary" : "destructive"}
              className={cn(
                k.status === "valid" &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              )}
            >
              {labels.status[k.status]}
            </Badge>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={fill(labels.remove, { fingerprint: k.fingerprint })}
              onClick={() => onRemove(k.id)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ul>
      {onAtRestChange ? (
        <label className="flex flex-wrap items-center gap-3 text-sm">
          <span className="flex flex-col">
            <span className="font-medium">{labels.encryptAtRest}</span>
            <span className="text-xs text-muted-foreground">
              {labels.encryptAtRestHint}
            </span>
          </span>
          <select
            value={atRest ?? "off"}
            onChange={(e) => onAtRestChange(e.target.value as "off")}
            className="ml-auto h-8 rounded-lg border bg-transparent px-2 text-sm dark:bg-input/30"
          >
            <option value="off">{labels.off}</option>
            {(["smime", "openpgp"] as const).map((t) => (
              <option
                key={t}
                value={t}
                disabled={
                  !keys.some((k) => k.type === t && k.status === "valid")
                }
              >
                {labels.types[t]}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </Section>
  )
}
