"use client"

import {
  CircleAlertIcon,
  ClockAlertIcon,
  MailIcon,
  MoreHorizontalIcon,
  SearchIcon,
  UserMinusIcon,
  UserPlusIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type Action,
  ActionForm,
  usePending,
} from "@/components/opngw/action-form"
import { UserAvatar } from "@/components/opngw/user-avatar"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A role a member can have. */
export interface TeamRole {
  /** Stable value, stored on members and invites. */
  value: string
  /** Display name. */
  label: string
  /** What the role may do, shown in the invite dialog. */
  description?: string
}

/** A member of the team. */
export interface TeamMember {
  /** Stable id, passed to the callbacks and compared with `me`. */
  id: string
  /** Full name. */
  name: string
  /** Email address. */
  email: string
  /** A `TeamRole` value. */
  role: string
  /** ISO timestamp. */
  lastActive?: string
}

/** An invitation not yet accepted. */
export interface TeamInvite {
  /** Stable id, passed to `onResend` and `onRevoke`. */
  id: string
  /** Invited address. */
  email: string
  /** A `TeamRole` value. */
  role: string
  /** Name of the person who invited. */
  invitedBy?: string
  /** ISO timestamp. */
  sentAt: string
  /** ISO timestamp; past ones are marked expired. */
  expiresAt: string
}

/** The texts of the team pieces. */
export interface TeamInviteLabels {
  invite: string
  inviteTitle: string
  inviteDescription: string
  emails: string
  emailsHint: string
  removeEmail: string
  invalidEmail: string
  role: string
  message: string
  messagePlaceholder: string
  send: string
  /** `{n}` invitations. */
  sendCount: string
  cancel: string
  members: string
  pending: string
  search: string
  you: string
  changeRole: string
  remove: string
  resend: string
  revoke: string
  expired: string
  /** `{time}`. */
  expires: string
  /** `{time}`. */
  lastActive: string
  never: string
  /** `{used}`, `{total}`. */
  seats: string
  actions: string
  empty: string
  /** Placeholder of the email field. */
  emailsPlaceholder?: string
  /** More addresses than seats left, `{n}`. */
  overSeats?: string
  /** Shown when `onInvite` throws. */
  inviteError?: string
  /** Accessible name of the loading placeholder. */
  loading?: string
  /** Toast after `inviteAction` succeeded. */
  invited?: string
  /** Toast after `resendAction` succeeded. */
  resent?: string
  /** Toast after `cancelAction` succeeded. */
  revoked?: string
  /** Toast after `removeAction` succeeded. */
  removed?: string
  /** Toast after `roleAction` succeeded. */
  roleChanged?: string
  /** Confirmation of `cancelAction`, `{email}`. */
  revokeConfirm?: string
  /** Confirmation of `removeAction`, `{name}`. */
  removeConfirm?: string
}

export const TEAM_INVITE_LABELS: TeamInviteLabels = {
  invite: "Invite members",
  inviteTitle: "Invite to the team",
  inviteDescription:
    "They get an email with a link to join. Links expire after 7 days.",
  emails: "Email addresses",
  emailsHint: "Separate several with commas, spaces or new lines.",
  removeEmail: "Remove {email}",
  invalidEmail: "Not a valid email address: {email}",
  role: "Role",
  message: "Personal message (optional)",
  messagePlaceholder: "Hi, join us on opngw…",
  send: "Send invitation",
  sendCount: "Send {n} invitations",
  cancel: "Cancel",
  members: "Members",
  pending: "Pending invitations",
  search: "Search members",
  you: "You",
  changeRole: "Role of {name}",
  remove: "Remove from team",
  resend: "Resend",
  revoke: "Revoke",
  expired: "Expired",
  expires: "Expires {time}",
  lastActive: "Active {time}",
  never: "Never signed in",
  seats: "{used} of {total} seats used",
  actions: "Actions for {name}",
  empty: "No members match the search.",
  emailsPlaceholder: "name@company.com",
  overSeats: "Only {n} seats left. Remove some addresses or add seats.",
  inviteError: "The invitations were not sent. Please try again.",
  loading: "Loading members",
  invited: "Invitations sent",
  resent: "Invitation sent again",
  revoked: "Invitation revoked",
  removed: "Member removed",
  roleChanged: "Role changed",
  revokeConfirm: "The invitation link sent to {email} stops working.",
  removeConfirm: "{name} loses access to the team and its projects.",
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))

/**
 * The invitation dialog: email addresses as chips (type or paste several; invalid ones are marked
 * and block sending), a role with its description, an optional message. `onInvite` gets the
 * addresses, the role and the message; `seatsLeft` caps the count.
 *
 * Server-first: pass a Server Action as `action` instead of `onInvite`. It receives the fields
 * `emails` (one entry per address; split each on commas and spaces, the last one may hold text not
 * yet turned into a chip), `role` and `message`. `{ ok: true }` closes the dialog with a toast,
 * `{ error }` stays in it.
 */
export function InviteDialog({
  open,
  onOpenChange,
  roles,
  defaultRole,
  onInvite,
  action,
  seatsLeft,
  labels: custom,
  className,
}: {
  /** Whether the dialog is shown. */
  open: boolean
  /** Called on cancel, Esc and after sending. */
  onOpenChange: (open: boolean) => void
  /** The roles to choose from. */
  roles: TeamRole[]
  /** The preselected role; defaults to the last (least privileged) one. */
  defaultRole?: string
  /** Sends the invitations; may be async. Throwing keeps the dialog open with an error. */
  onInvite?: (invite: {
    emails: string[]
    role: string
    message: string
  }) => void | Promise<void>
  /** Server-first: a Server Action receiving `emails`, `role` and `message`. */
  action?: Action
  /** Seats still free; more addresses block sending. */
  seatsLeft?: number
  /** Texts; defaults to `TEAM_INVITE_LABELS`. */
  labels?: Partial<TeamInviteLabels>
  /** Classes for the dialog content. */
  className?: string
}) {
  const labels = { ...TEAM_INVITE_LABELS, ...custom }
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [emails, setEmails] = React.useState<string[]>([])
  const [text, setText] = React.useState("")
  const [role, setRole] = React.useState(
    defaultRole ?? roles[roles.length - 1]?.value ?? ""
  )
  const [message, setMessage] = React.useState("")
  const inputId = React.useId()
  const commit = (raw: string) => {
    const parts = raw
      .split(/[\s,;]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean)
    if (parts.length) setEmails((list) => [...new Set([...list, ...parts])])
    setText("")
  }
  const invalid = emails.filter((e) => !EMAIL.test(e))
  const over = seatsLeft !== undefined && emails.length > seatsLeft
  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setEmails([])
      setText("")
      setMessage("")
      setFailed(false)
    }
  }
  const roleInfo = roles.find((r) => r.value === role)
  const blocked =
    (emails.length === 0 && !text.trim()) || invalid.length > 0 || over
  const sendLabel =
    emails.length > 1
      ? fill(labels.sendCount, { n: emails.length })
      : labels.send
  const fields = (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium">
          {labels.emails}
        </label>
        <div className="flex min-h-9 flex-wrap items-center gap-1 rounded-md border px-2 py-1 focus-within:ring-2 focus-within:ring-ring">
          {emails.map((e) => (
            <span
              key={e}
              className={cn(
                "inline-flex items-center gap-1 rounded bg-muted py-0.5 pr-0.5 pl-1.5 text-xs",
                !EMAIL.test(e) &&
                  "bg-destructive/10 text-destructive ring-1 ring-destructive/40"
              )}
            >
              {e}
              <button
                type="button"
                aria-label={fill(labels.removeEmail, { email: e })}
                onClick={() => setEmails(emails.filter((x) => x !== e))}
                className="rounded p-0.5 outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XIcon className="size-3" aria-hidden />
              </button>
              {action && <input type="hidden" name="emails" value={e} />}
            </span>
          ))}
          <input
            id={inputId}
            name={action ? "emails" : undefined}
            value={text}
            autoFocus
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder={emails.length ? "" : labels.emailsPlaceholder}
            onChange={(e) => {
              const v = e.target.value
              if (/[\s,;]$/.test(v)) commit(v)
              else setText(v)
            }}
            onPaste={(e) => {
              e.preventDefault()
              commit(text + e.clipboardData.getData("text"))
            }}
            onBlur={() => text && commit(text)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && text) {
                e.preventDefault()
                commit(text)
              } else if (e.key === "Backspace" && !text && emails.length)
                setEmails(emails.slice(0, -1))
            }}
            className="min-w-32 flex-1 bg-transparent py-0.5 text-sm outline-none"
          />
        </div>
        {invalid.length > 0 ? (
          <p role="alert" className="text-xs text-destructive">
            {fill(labels.invalidEmail, { email: invalid.join(", ") })}
          </p>
        ) : (
          <p
            className={cn(
              "text-xs",
              over ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {over
              ? fill(labels.overSeats ?? labels.seats, {
                  n: seatsLeft ?? 0,
                  used: emails.length,
                  total: seatsLeft ?? 0,
                })
              : labels.emailsHint}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{labels.role}</span>
        <div
          role="radiogroup"
          aria-label={labels.role}
          className="grid gap-2 sm:grid-cols-2"
        >
          {roles.map((r) => (
            <label
              key={r.value}
              className={cn(
                "flex cursor-pointer flex-col gap-0.5 rounded-lg border p-2.5 text-sm has-focus-visible:ring-2 has-focus-visible:ring-ring",
                role === r.value && "border-primary bg-primary/5"
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="font-medium">{r.label}</span>
              {r.description && (
                <span className="text-xs text-muted-foreground">
                  {r.description}
                </span>
              )}
            </label>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">
          {roleInfo?.description}
        </span>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {labels.message}
        <Textarea
          name="message"
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={labels.messagePlaceholder}
          className="font-normal"
        />
      </label>
    </>
  )
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        className={cn(
          "max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg",
          className
        )}
      >
        <DialogHeader>
          <DialogTitle>{labels.inviteTitle}</DialogTitle>
          <DialogDescription>{labels.inviteDescription}</DialogDescription>
        </DialogHeader>
        {action && !onInvite ? (
          <ActionForm
            action={action}
            submit={sendLabel}
            success={labels.invited}
            onSuccess={() => close(false)}
            layout={({ outcome }) => (
              <>
                {fields}
                {outcome}
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => close(false)}
                  >
                    {labels.cancel}
                  </Button>
                  <InviteSubmit disabled={blocked}>{sendLabel}</InviteSubmit>
                </DialogFooter>
              </>
            )}
          />
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={async (event) => {
              event.preventDefault()
              const all = text.trim()
                ? [
                    ...new Set([
                      ...emails,
                      ...text.split(/[\s,;]+/).filter(Boolean),
                    ]),
                  ]
                : emails
              if (!all.length || all.some((e) => !EMAIL.test(e)) || over) return
              setPending(true)
              setFailed(false)
              try {
                await onInvite?.({ emails: all, role, message })
                close(false)
              } catch {
                setFailed(true)
              } finally {
                setPending(false)
              }
            }}
          >
            {fields}
            {failed && (
              <p
                role="alert"
                className="flex items-center gap-1.5 text-sm text-destructive"
              >
                <CircleAlertIcon className="size-4 shrink-0" aria-hidden />
                {labels.inviteError}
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
              <Button type="submit" disabled={pending || blocked}>
                <MailIcon data-icon="inline-start" />
                {sendLabel}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** The send button of the invite dialog's action form: spins while the action runs. */
function InviteSubmit({
  disabled,
  children,
}: {
  disabled: boolean
  children: React.ReactNode
}) {
  const pending = usePending()
  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      focusableWhenDisabled={pending}
      aria-busy={pending || undefined}
    >
      {pending ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <MailIcon data-icon="inline-start" />
      )}
      {children}
    </Button>
  )
}

/** A member's role select that submits its action form on change. */
function RoleSelect({
  label,
  role,
  roles,
}: {
  label: string
  role: string
  roles: TeamRole[]
}) {
  const pending = usePending()
  return (
    <NativeSelect
      aria-label={label}
      name="role"
      defaultValue={role}
      disabled={pending}
      aria-busy={pending || undefined}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className="h-8 w-32"
    >
      {roles.map((r) => (
        <NativeSelectOption key={r.value} value={r.value}>
          {r.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

/** A row's action form: the button, and its error below it. */
const rowLayout = ({
  outcome,
  button,
}: {
  outcome: React.ReactNode
  button: React.ReactNode
}) => (
  <div className="flex max-w-64 flex-col items-end gap-1">
    {button}
    {outcome}
  </div>
)

/**
 * The members of a team and its pending invitations: search, a seat count, each member with
 * avatar, email, last activity and a role select (not for yourself or when `canManage` is false),
 * a menu to remove; each invitation with its role, expiry (expired ones marked) and resend /
 * revoke. The "Invite members" button opens `InviteDialog`. Fully controlled through callbacks.
 *
 * Server-first: a Server Component page passes `members` and `invites` it loaded and Server
 * Actions instead of the callbacks: `inviteAction` (`emails`, `role`, `message`; see
 * `InviteDialog`), `resendAction` and `cancelAction` (`id` of the invitation; cancel is
 * confirmed), `roleAction` (`id`, `role`; the select submits on change) and `removeAction` (`id`,
 * confirmed). Each shows its pending state and an `{ error }` it returns; revalidate the page in
 * the action so the lists update. A callback wins over its action when both are given.
 */
export function TeamMembers({
  members,
  invites = [],
  roles,
  me,
  canManage = true,
  seats,
  onInvite,
  onRoleChange,
  onRemove,
  onResend,
  onRevoke,
  inviteAction,
  resendAction,
  cancelAction,
  roleAction,
  removeAction,
  now,
  loading = false,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The members of the team. */
  members: TeamMember[]
  /** Pending invitations. */
  invites?: TeamInvite[]
  /** The roles, most privileged first. */
  roles: TeamRole[]
  /** The viewer's member id. */
  me?: string
  /** `false` shows the list read-only: no role selects, menus, resend or invite. */
  canManage?: boolean
  /** Total seats of the plan. */
  seats?: number
  /** Adds "Invite members" and the dialog. */
  onInvite?: (invite: {
    emails: string[]
    role: string
    message: string
  }) => void | Promise<void>
  /** Adds a role select to each other member. */
  onRoleChange?: (id: string, role: string) => void
  /** Adds "Remove from team" to each other member. */
  onRemove?: (id: string) => void
  /** Adds "Resend" to invitations. */
  onResend?: (id: string) => void
  /** Adds "Revoke" to invitations. */
  onRevoke?: (id: string) => void
  /** Server-first invite: a Server Action receiving `emails`, `role` and `message`. */
  inviteAction?: Action
  /** Server-first resend: a Server Action receiving the invitation's `id`. */
  resendAction?: Action
  /** Server-first revoke of an invitation (confirmed): a Server Action receiving `id`. */
  cancelAction?: Action
  /** Server-first role change: a Server Action receiving the member's `id` and the new `role`. */
  roleAction?: Action
  /** Server-first removal (confirmed): a Server Action receiving the member's `id`. */
  removeAction?: Action
  /** "Now" in ms for relative times (pass it for stable server renders). */
  now: number
  /** Shows placeholder rows instead of the members. */
  loading?: boolean
  /** BCP 47 locale for the times. */
  locale?: string
  /** Texts; defaults to `TEAM_INVITE_LABELS`. */
  labels?: Partial<TeamInviteLabels>
  /** Classes for the root. */
  className?: string
}) {
  const labels = { ...TEAM_INVITE_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const relative = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
  })
  const ago = (iso: string) => {
    const h = (Date.parse(iso) - now) / 3_600_000
    if (Math.abs(h) < 1) return relative.format(Math.round(h * 60), "minute")
    if (Math.abs(h) < 24) return relative.format(Math.round(h), "hour")
    return relative.format(Math.round(h / 24), "day")
  }
  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v
  const q = query.trim().toLowerCase()
  const shown = members.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q)
  )
  const used =
    members.length + invites.filter((i) => Date.parse(i.expiresAt) > now).length
  return (
    <div
      data-slot="team-members"
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8 sm:max-w-xs"
          />
        </div>
        {seats !== undefined && (
          <span className="text-sm text-muted-foreground tabular-nums">
            {fill(labels.seats, { used, total: seats })}
          </span>
        )}
        {(onInvite || inviteAction) && canManage && (
          <Button onClick={() => setOpen(true)}>
            <UserPlusIcon data-icon="inline-start" />
            {labels.invite}
          </Button>
        )}
      </div>
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">
          {labels.members}{" "}
          <span className="font-normal text-muted-foreground">
            {members.length}
          </span>
        </h2>
        <ul
          className="divide-y rounded-xl border"
          aria-busy={loading || undefined}
          aria-label={loading ? labels.loading : undefined}
        >
          {loading &&
            [0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-3 p-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-52" />
                </div>
                <Skeleton className="h-8 w-32" />
              </li>
            ))}
          {!loading && shown.length === 0 && (
            <li className="p-6 text-center text-sm text-muted-foreground">
              {labels.empty}
            </li>
          )}
          {!loading &&
            shown.map((m) => {
              const self = m.id === me
              return (
                <li
                  key={m.id}
                  className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap"
                >
                  <UserAvatar name={m.name} email={m.email} />
                  <div className="flex min-w-0 flex-1 flex-col text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="truncate">{m.name}</span>
                      {self && <Badge variant="secondary">{labels.you}</Badge>}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {m.email}
                      {" · "}
                      {m.lastActive
                        ? fill(labels.lastActive, { time: ago(m.lastActive) })
                        : labels.never}
                    </span>
                  </div>
                  {canManage && !self && !onRoleChange && roleAction ? (
                    <ActionForm
                      action={roleAction}
                      submit={labels.role}
                      hideSubmit
                      success={labels.roleChanged}
                      layout={({ outcome }) => (
                        <div className="flex max-w-64 flex-col items-end gap-1">
                          <input type="hidden" name="id" value={m.id} />
                          <RoleSelect
                            label={fill(labels.changeRole, { name: m.name })}
                            role={m.role}
                            roles={roles}
                          />
                          {outcome}
                        </div>
                      )}
                    />
                  ) : canManage && !self && onRoleChange ? (
                    <NativeSelect
                      aria-label={fill(labels.changeRole, { name: m.name })}
                      value={m.role}
                      onChange={(e) => onRoleChange(m.id, e.target.value)}
                      className="h-8 w-32"
                    >
                      {roles.map((r) => (
                        <NativeSelectOption key={r.value} value={r.value}>
                          {r.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  ) : (
                    <span className="w-32 text-sm text-muted-foreground">
                      {roleLabel(m.role)}
                    </span>
                  )}
                  {canManage && !self && !onRemove && removeAction && (
                    <ActionForm
                      action={removeAction}
                      submit={labels.remove}
                      icon={<UserMinusIcon />}
                      variant="destructive"
                      confirm={fill(labels.removeConfirm ?? "", {
                        name: m.name,
                      })}
                      success={labels.removed}
                      layout={({ outcome, button }) =>
                        rowLayout({
                          outcome,
                          button: (
                            <>
                              <input type="hidden" name="id" value={m.id} />
                              {button}
                            </>
                          ),
                        })
                      }
                    />
                  )}
                  {canManage && !self && onRemove && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={fill(labels.actions, { name: m.name })}
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => onRemove(m.id)}
                          >
                            {labels.remove}
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </li>
              )
            })}
        </ul>
      </section>
      {invites.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold">
            {labels.pending}{" "}
            <span className="font-normal text-muted-foreground">
              {invites.length}
            </span>
          </h2>
          <ul className="divide-y rounded-xl border">
            {invites.map((i) => {
              const expired = Date.parse(i.expiresAt) <= now
              return (
                <li
                  key={i.id}
                  className="flex flex-wrap items-center gap-3 p-3"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
                    <MailIcon className="size-4" aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col text-sm">
                    <span className="truncate font-medium">{i.email}</span>
                    <span className="text-xs text-muted-foreground">
                      {roleLabel(i.role)}
                      {i.invitedBy && ` · ${i.invitedBy}`}
                      {" · "}
                      {expired ? (
                        <Badge variant="destructive" className="ml-0.5">
                          <ClockAlertIcon data-icon="inline-start" />
                          {labels.expired}
                        </Badge>
                      ) : (
                        fill(labels.expires, { time: ago(i.expiresAt) })
                      )}
                    </span>
                  </div>
                  {canManage && !onResend && resendAction && (
                    <ActionForm
                      action={resendAction}
                      submit={labels.resend}
                      size="sm"
                      variant="outline"
                      success={labels.resent}
                      layout={({ outcome, button }) =>
                        rowLayout({
                          outcome,
                          button: (
                            <>
                              <input type="hidden" name="id" value={i.id} />
                              {button}
                            </>
                          ),
                        })
                      }
                    />
                  )}
                  {canManage && !onRevoke && cancelAction && (
                    <ActionForm
                      action={cancelAction}
                      submit={labels.revoke}
                      size="sm"
                      variant="ghost"
                      confirm={fill(labels.revokeConfirm ?? "", {
                        email: i.email,
                      })}
                      success={labels.revoked}
                      layout={({ outcome, button }) =>
                        rowLayout({
                          outcome,
                          button: (
                            <>
                              <input type="hidden" name="id" value={i.id} />
                              {button}
                            </>
                          ),
                        })
                      }
                    />
                  )}
                  {canManage && onResend && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onResend(i.id)}
                    >
                      {labels.resend}
                    </Button>
                  )}
                  {canManage && onRevoke && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onRevoke(i.id)}
                    >
                      {labels.revoke}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
      {(onInvite || inviteAction) && (
        <InviteDialog
          open={open}
          onOpenChange={setOpen}
          roles={roles}
          onInvite={onInvite}
          action={inviteAction}
          seatsLeft={
            seats !== undefined ? Math.max(0, seats - used) : undefined
          }
          labels={labels}
        />
      )}
    </div>
  )
}
