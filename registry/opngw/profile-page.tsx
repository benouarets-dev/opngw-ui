"use client"

import {
  LaptopIcon,
  SmartphoneIcon,
  TerminalIcon,
  UploadIcon,
} from "lucide-react"
import * as React from "react"

import { ConfirmDialog } from "@/components/opngw/confirm-dialog"
import { SettingsSection } from "@/components/opngw/settings-layout"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The editable profile. */
export interface ProfileValues {
  name: string
  email: string
  username: string
  bio: string
  timezone: string
  language: string
}

/** A signed-in session of the account. */
export interface ProfileSession {
  id: string
  device: string
  location?: string
  /** ISO timestamp. */
  lastActive: string
  current: boolean
}

/** The texts of the profile page. */
export interface ProfilePageLabels {
  profile: string
  profileHint: string
  avatar: string
  upload: string
  removeAvatar: string
  name: string
  email: string
  emailHint: string
  username: string
  bio: string
  preferences: string
  preferencesHint: string
  timezone: string
  language: string
  save: string
  saved: string
  sessions: string
  sessionsHint: string
  thisDevice: string
  revoke: string
  revokeOthers: string
  /** `{time}`. */
  lastActive: string
  deleteAccount: string
  deleteHint: string
  deleteConfirm: string
  deleteDescription: string
}

export const PROFILE_PAGE_LABELS: ProfilePageLabels = {
  profile: "Profile",
  profileHint: "How others see you in the team.",
  avatar: "Avatar",
  upload: "Upload",
  removeAvatar: "Remove",
  name: "Full name",
  email: "Email",
  emailHint: "We send a confirmation link when you change it.",
  username: "Username",
  bio: "Bio",
  preferences: "Preferences",
  preferencesHint: "Dates and times use your time zone.",
  timezone: "Time zone",
  language: "Language",
  save: "Save",
  saved: "Saved",
  sessions: "Sessions",
  sessionsHint: "Devices signed in to your account.",
  thisDevice: "This device",
  revoke: "Sign out",
  revokeOthers: "Sign out other sessions",
  lastActive: "Active {time}",
  deleteAccount: "Delete account",
  deleteHint:
    "Deletes your account and removes you from all teams. This cannot be undone.",
  deleteConfirm: "Delete my account",
  deleteDescription:
    "Your account, personal API keys and sessions are deleted. Teams you own must be transferred first.",
}

const deviceIcon = (device: string) =>
  /cli/i.test(device)
    ? TerminalIcon
    : /iphone|android|mobile/i.test(device)
      ? SmartphoneIcon
      : LaptopIcon

/**
 * An account page: the profile (avatar with an upload slot, name, username, email, bio),
 * preferences (time zone, language), the signed-in sessions with sign-out, and deleting the account
 * behind a type-to-confirm dialog. Each block saves on its own (`onSave` gets the changed values);
 * `avatarSlot` replaces the default upload button (e.g. an `UploadDropzone`). Times are relative to
 * `now` in the `locale`.
 */
export function ProfilePage({
  values,
  onSave,
  sessions = [],
  onRevoke,
  onRevokeOthers,
  onDelete,
  onAvatarUpload,
  avatarSlot,
  timezones = ["UTC", "Europe/Berlin", "Europe/Stockholm", "America/New_York"],
  languages = [
    { value: "en", label: "English" },
    { value: "de", label: "Deutsch" },
  ],
  now,
  locale = "en",
  labels: custom,
  className,
}: {
  values: ProfileValues
  onSave: (values: Partial<ProfileValues>) => void | Promise<void>
  sessions?: ProfileSession[]
  onRevoke?: (id: string) => void
  onRevokeOthers?: () => void
  /** Shows the delete block. */
  onDelete?: () => void | Promise<void>
  onAvatarUpload?: (file: File) => void
  avatarSlot?: React.ReactNode
  timezones?: string[]
  languages?: { value: string; label: string }[]
  now: number
  locale?: string
  labels?: Partial<ProfilePageLabels>
  className?: string
}) {
  const labels = { ...PROFILE_PAGE_LABELS, ...custom }
  const [draft, setDraft] = React.useState(values)
  const [saved, setSaved] = React.useState<string | null>(null)
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const ago = (iso: string) => {
    const m = (Date.parse(iso) - now) / 60_000
    if (Math.abs(m) < 60) return relative.format(Math.round(m), "minute")
    if (Math.abs(m) < 1440) return relative.format(Math.round(m / 60), "hour")
    return relative.format(Math.round(m / 1440), "day")
  }
  const field = (key: keyof ProfileValues) => ({
    value: draft[key],
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => setDraft({ ...draft, [key]: e.target.value }),
  })
  const save = async (block: string, keys: (keyof ProfileValues)[]) => {
    const changed: Partial<ProfileValues> = {}
    for (const k of keys) if (draft[k] !== values[k]) changed[k] = draft[k]
    await onSave(changed)
    setSaved(block)
    setTimeout(() => setSaved(null), 1800)
  }
  const dirty = (keys: (keyof ProfileValues)[]) =>
    keys.some((k) => draft[k] !== values[k])
  const PROFILE: (keyof ProfileValues)[] = ["name", "username", "email", "bio"]
  const PREFS: (keyof ProfileValues)[] = ["timezone", "language"]
  const fieldClass = "grid gap-1.5 text-sm"
  return (
    <div
      data-slot="profile-page"
      className={cn("flex flex-col gap-6", className)}
    >
      <SettingsSection
        title={labels.profile}
        description={labels.profileHint}
        footer={saved === "profile" ? labels.saved : labels.emailHint}
        action={
          <Button
            size="sm"
            disabled={!dirty(PROFILE)}
            onClick={() => void save("profile", PROFILE)}
          >
            {labels.save}
          </Button>
        }
      >
        <div className="flex items-center gap-4">
          <UserAvatar
            name={draft.name}
            email={draft.email}
            className="size-16 text-lg"
          />
          {avatarSlot ?? (
            <label className="inline-flex">
              <input
                type="file"
                accept="image/*"
                className="peer sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) onAvatarUpload?.(f)
                }}
              />
              <span className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:bg-muted">
                <UploadIcon className="size-4" aria-hidden />
                {labels.upload}
              </span>
            </label>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={fieldClass}>
            {labels.name}
            <Input autoComplete="name" {...field("name")} />
          </label>
          <label className={fieldClass}>
            {labels.username}
            <Input autoComplete="username" {...field("username")} />
          </label>
          <label className={cn(fieldClass, "sm:col-span-2")}>
            {labels.email}
            <Input type="email" autoComplete="email" {...field("email")} />
          </label>
          <label className={cn(fieldClass, "sm:col-span-2")}>
            {labels.bio}
            <Textarea rows={3} {...field("bio")} />
          </label>
        </div>
      </SettingsSection>
      <SettingsSection
        title={labels.preferences}
        description={labels.preferencesHint}
        footer={saved === "prefs" ? labels.saved : undefined}
        action={
          <Button
            size="sm"
            disabled={!dirty(PREFS)}
            onClick={() => void save("prefs", PREFS)}
          >
            {labels.save}
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={fieldClass}>
            {labels.timezone}
            <NativeSelect {...field("timezone")} className="w-full">
              {timezones.map((tz) => (
                <NativeSelectOption key={tz} value={tz}>
                  {tz}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <label className={fieldClass}>
            {labels.language}
            <NativeSelect {...field("language")} className="w-full">
              {languages.map((l) => (
                <NativeSelectOption key={l.value} value={l.value}>
                  {l.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </div>
      </SettingsSection>
      {sessions.length > 0 && (
        <SettingsSection
          title={labels.sessions}
          description={labels.sessionsHint}
          action={
            onRevokeOthers && sessions.some((s) => !s.current) ? (
              <Button size="sm" variant="outline" onClick={onRevokeOthers}>
                {labels.revokeOthers}
              </Button>
            ) : undefined
          }
        >
          <ul className="-mx-5 divide-y border-t">
            {sessions.map((s) => {
              const Icon = deviceIcon(s.device)
              return (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                  <Icon className="size-5 text-muted-foreground" aria-hidden />
                  <div className="flex min-w-0 flex-1 flex-col text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      {s.device}
                      {s.current && (
                        <Badge variant="secondary">{labels.thisDevice}</Badge>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {[
                        s.location,
                        labels.lastActive.replace("{time}", ago(s.lastActive)),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  {!s.current && onRevoke && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRevoke(s.id)}
                    >
                      {labels.revoke}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </SettingsSection>
      )}
      {onDelete && (
        <SettingsSection
          tone="danger"
          title={labels.deleteAccount}
          description={labels.deleteHint}
          action={
            <ConfirmDialog
              tone="destructive"
              title={labels.deleteAccount}
              description={labels.deleteDescription}
              confirmText={values.username}
              confirmLabel={labels.deleteConfirm}
              onConfirm={onDelete}
              trigger={
                <Button size="sm" variant="destructive">
                  {labels.deleteAccount}
                </Button>
              }
            />
          }
        />
      )}
    </div>
  )
}
