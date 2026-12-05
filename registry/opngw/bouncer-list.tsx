"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ClockAlertIcon,
  CloudIcon,
  CpuIcon,
  KeyRoundIcon,
  NetworkIcon,
  PlusIcon,
  ServerIcon,
  ShieldIcon,
  TriangleAlertIcon,
  XCircleIcon,
} from "lucide-react"

import { CopyButton } from "@/components/opngw/copy-button"
import { ToneBadge } from "@/components/opngw/security-badges"
import {
  fillLabel,
  formatAgo,
  formatDateTime,
  useNow,
} from "@/components/opngw/security-format"
import type { Tone } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** The software of a component; others are shown as given. */
export type RemediationType =
  | "opngw"
  | "nginx"
  | "firewall"
  | "cloudflare"
  | "traefik"
  | "agent"
  | (string & {})

/** A bouncer (applies decisions) or a machine (log processor that raises alerts). */
export interface RemediationComponent {
  id: string
  kind: "bouncer" | "machine"
  name: string
  type: RemediationType
  version?: string
  ip?: string
  /** Last decision pull (bouncers) or heartbeat (machines). */
  lastSeen?: number
  revoked?: boolean
}

/** Health derived from `lastSeen`. */
export type ComponentHealth = "healthy" | "stale" | "offline"

/** The texts of the bouncer list. */
export interface BouncerListLabels {
  bouncers: string
  machines: string
  name: string
  type: string
  version: string
  ip: string
  lastSeen: string
  status: string
  never: string
  health: Record<ComponentHealth, string>
  types: Record<string, string>
  addKey: string
  revoke: string
  revokeOne: string
  revokeTitle: string
  revokeDescription: string
  cancel: string
  confirmRevoke: string
  keyTitle: string
  keyDescription: string
  keyName: string
  keyNamePlaceholder: string
  keyNameError: string
  create: string
  creating: string
  keyCreated: string
  keyOnce: string
  copyKey: string
  done: string
  empty: string
  /** The accessible name of the card list that replaces the table on narrow widths. */
  label: string
}

export const BOUNCER_LIST_LABELS: BouncerListLabels = {
  bouncers: "Bouncers",
  machines: "Machines",
  name: "Name",
  type: "Type",
  version: "Version",
  ip: "IP",
  lastSeen: "Last pull / heartbeat",
  status: "Status",
  never: "Never",
  health: { healthy: "Healthy", stale: "Stale", offline: "Offline" },
  types: {
    opngw: "opngw gateway",
    nginx: "nginx",
    firewall: "Firewall (nftables)",
    cloudflare: "Cloudflare worker",
    traefik: "Traefik",
    agent: "Log processor",
  },
  addKey: "Add bouncer",
  revoke: "Revoke",
  revokeOne: "Revoke {name}",
  revokeTitle: "Revoke {name}?",
  revokeDescription:
    "Its API key stops working at once; the component no longer gets decisions.",
  cancel: "Cancel",
  confirmRevoke: "Revoke",
  keyTitle: "New bouncer API key",
  keyDescription: "A bouncer authenticates with this key to pull decisions.",
  keyName: "Name",
  keyNamePlaceholder: "edge-nginx-2",
  keyNameError: "Use 2–64 letters, digits, dots, dashes or underscores.",
  create: "Create key",
  creating: "Creating…",
  keyCreated: "API key for {name}",
  keyOnce: "Copy it now: it is shown only once and cannot be retrieved later.",
  copyKey: "Copy API key",
  done: "Done",
  empty: "Nothing registered yet",
  label: "Bouncers and machines",
}

const TYPE_ICON: Record<string, React.ElementType> = {
  opngw: ShieldIcon,
  nginx: ServerIcon,
  firewall: NetworkIcon,
  cloudflare: CloudIcon,
  traefik: ServerIcon,
  agent: CpuIcon,
}

const HEALTH_TONE: Record<ComponentHealth, Tone> = {
  healthy: "success",
  stale: "warning",
  offline: "danger",
}

const HEALTH_ICON = {
  healthy: CheckCircle2Icon,
  stale: ClockAlertIcon,
  offline: XCircleIcon,
} satisfies Record<ComponentHealth, React.ElementType>

/** The health of a component: healthy until `staleAfter`, stale until `offlineAfter`. */
export function componentHealth(
  lastSeen: number | undefined,
  now: number,
  staleAfter = 5 * 60_000,
  offlineAfter = 60 * 60_000
): ComponentHealth {
  if (lastSeen === undefined) return "offline"
  const age = now - lastSeen
  return age < staleAfter ? "healthy" : age < offlineAfter ? "stale" : "offline"
}

/**
 * Remediation components like `cscli bouncers list` and `cscli machines list`: bouncers (nginx,
 * firewall, Cloudflare, the opngw gateway) and machines with type, version, IP, last pull or
 * heartbeat and a health status (healthy, stale, offline) that follows the clock. An "Add
 * bouncer" dialog creates an API key through `onCreateKey` and shows it once with a copy button;
 * `onRevoke` revokes after a confirmation.
 * Below 42rem of its own width (a container query) the rows turn into cards.
 */
export function BouncerList({
  components,
  onCreateKey,
  onRevoke,
  staleAfter,
  offlineAfter,
  now,
  initialNow,
  locale = "en-US",
  labels: custom,
  className,
}: {
  components: RemediationComponent[]
  /** Creates a bouncer with that name and returns its API key. */
  onCreateKey?: (name: string) => string | Promise<string>
  onRevoke?: (id: string) => void
  staleAfter?: number
  offlineAfter?: number
  /** The clock (stable function; defaults to Date.now). */
  now?: () => number
  initialNow?: number
  locale?: string
  labels?: Partial<BouncerListLabels>
  className?: string
}) {
  const labels = { ...BOUNCER_LIST_LABELS, ...custom }
  const current = useNow(now, initialNow, 5_000)
  const [kind, setKind] = React.useState<"bouncer" | "machine">("bouncer")
  const [creating, setCreating] = React.useState(false)
  const [revoking, setRevoking] = React.useState<RemediationComponent>()
  const shown = components.filter((c) => c.kind === kind && !c.revoked)
  const count = (k: string) =>
    components.filter((c) => c.kind === k && !c.revoked).length
  const counts = { bouncer: count("bouncer"), machine: count("machine") }

  return (
    <div
      data-slot="bouncer-list"
      className={cn("@container/bouncers flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <UnderlineTabs
          value={kind}
          onValueChange={(v) => setKind(v as "bouncer" | "machine")}
        >
          <UnderlineTabsList>
            <UnderlineTabsTrigger value="bouncer" count={counts.bouncer}>
              {labels.bouncers}
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="machine" count={counts.machine}>
              {labels.machines}
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
        </UnderlineTabs>
        {onCreateKey && (
          <Button onClick={() => setCreating(true)}>
            <PlusIcon />
            {labels.addKey}
          </Button>
        )}
      </div>
      <ul
        aria-label={labels.label}
        className="flex flex-col divide-y rounded-lg border @2xl/bouncers:hidden"
      >
        {shown.length === 0 && (
          <li className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {labels.empty}
          </li>
        )}
        {shown.map((c) => {
          const health = componentHealth(
            c.lastSeen,
            current,
            staleAfter,
            offlineAfter
          )
          const Icon = TYPE_ICON[c.type] ?? ServerIcon
          return (
            <li key={c.id} className="flex min-w-0 items-start gap-3 p-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate font-mono text-xs" title={c.name}>
                    {c.name}
                  </span>
                  <ToneBadge
                    tone={HEALTH_TONE[health]}
                    icon={HEALTH_ICON[health]}
                    className="ml-auto shrink-0"
                  >
                    {labels.health[health]}
                  </ToneBadge>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon className="size-3.5" aria-hidden />
                    {labels.types[c.type] ?? c.type}
                  </span>
                  {c.version && <span className="font-mono">{c.version}</span>}
                  {c.ip && <span className="font-mono">{c.ip}</span>}
                  {c.lastSeen ? (
                    <time
                      dateTime={new Date(c.lastSeen).toISOString()}
                      title={formatDateTime(c.lastSeen, locale)}
                    >
                      {formatAgo(c.lastSeen, current, locale)}
                    </time>
                  ) : (
                    <span>{labels.never}</span>
                  )}
                </div>
              </div>
              {onRevoke && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-destructive"
                  aria-label={fillLabel(labels.revokeOne, { name: c.name })}
                  onClick={() => setRevoking(c)}
                >
                  {labels.revoke}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      <div className="hidden overflow-x-auto rounded-lg border @2xl/bouncers:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.name}</TableHead>
              <TableHead>{labels.type}</TableHead>
              <TableHead>{labels.version}</TableHead>
              <TableHead className="hidden md:table-cell">
                {labels.ip}
              </TableHead>
              <TableHead>{labels.lastSeen}</TableHead>
              <TableHead>{labels.status}</TableHead>
              {onRevoke && (
                <TableHead className="w-20">
                  <span className="sr-only">{labels.revoke}</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-20 text-center text-muted-foreground"
                >
                  {labels.empty}
                </TableCell>
              </TableRow>
            )}
            {shown.map((c) => {
              const health = componentHealth(
                c.lastSeen,
                current,
                staleAfter,
                offlineAfter
              )
              const Icon = TYPE_ICON[c.type] ?? ServerIcon
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-mono text-xs">{c.name}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-sm">
                      <Icon
                        className="size-3.5 text-muted-foreground"
                        aria-hidden
                      />
                      {labels.types[c.type] ?? c.type}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {c.version ?? "—"}
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs md:table-cell">
                    {c.ip ?? "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {c.lastSeen ? (
                      <time
                        dateTime={new Date(c.lastSeen).toISOString()}
                        title={formatDateTime(c.lastSeen, locale)}
                      >
                        {formatAgo(c.lastSeen, current, locale)}
                      </time>
                    ) : (
                      labels.never
                    )}
                  </TableCell>
                  <TableCell>
                    <ToneBadge
                      tone={HEALTH_TONE[health]}
                      icon={HEALTH_ICON[health]}
                    >
                      {labels.health[health]}
                    </ToneBadge>
                  </TableCell>
                  {onRevoke && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        aria-label={fillLabel(labels.revokeOne, {
                          name: c.name,
                        })}
                        onClick={() => setRevoking(c)}
                      >
                        {labels.revoke}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      {onCreateKey && (
        <ApiKeyDialog
          open={creating}
          onOpenChange={setCreating}
          onCreate={onCreateKey}
          labels={labels}
        />
      )}
      {onRevoke && (
        <AlertDialog
          open={!!revoking}
          onOpenChange={(open) => !open && setRevoking(undefined)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {fillLabel(labels.revokeTitle, { name: revoking?.name ?? "" })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {labels.revokeDescription}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{labels.cancel}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  if (revoking) onRevoke(revoking.id)
                  setRevoking(undefined)
                }}
              >
                {labels.confirmRevoke}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}

const NAME = /^[A-Za-z0-9._-]{2,64}$/

function ApiKeyDialog({
  open,
  onOpenChange,
  onCreate,
  labels,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (name: string) => string | Promise<string>
  labels: BouncerListLabels
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <ApiKeyForm
            onCreate={onCreate}
            onDone={() => onOpenChange(false)}
            labels={labels}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ApiKeyForm({
  onCreate,
  onDone,
  labels,
}: {
  onCreate: (name: string) => string | Promise<string>
  onDone: () => void
  labels: BouncerListLabels
}) {
  const id = React.useId()
  const [name, setName] = React.useState("")
  const [touched, setTouched] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [key, setKey] = React.useState<string>()
  const invalid = !NAME.test(name.trim())

  if (key) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>{fillLabel(labels.keyCreated, { name })}</DialogTitle>
          <DialogDescription className="flex items-start gap-1.5">
            <TriangleAlertIcon
              className="mt-0.5 size-4 shrink-0 text-warning"
              aria-hidden
            />
            {labels.keyOnce}
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-1 rounded-md border bg-muted/50 py-1 pr-1 pl-3">
          <KeyRoundIcon
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <code className="min-w-0 flex-1 font-mono text-xs break-all select-all">
            {key}
          </code>
          <CopyButton value={key} label={labels.copyKey} />
        </div>
        <DialogFooter>
          <Button onClick={onDone}>{labels.done}</Button>
        </DialogFooter>
      </>
    )
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setTouched(true)
        if (invalid) return
        setBusy(true)
        try {
          setKey(await onCreate(name.trim()))
        } finally {
          setBusy(false)
        }
      }}
    >
      <DialogHeader>
        <DialogTitle>{labels.keyTitle}</DialogTitle>
        <DialogDescription>{labels.keyDescription}</DialogDescription>
      </DialogHeader>
      <Field data-invalid={(touched && invalid) || undefined}>
        <FieldLabel htmlFor={`${id}-name`}>{labels.keyName}</FieldLabel>
        <Input
          id={`${id}-name`}
          value={name}
          autoComplete="off"
          className="font-mono"
          placeholder={labels.keyNamePlaceholder}
          aria-invalid={(touched && invalid) || undefined}
          aria-describedby={touched && invalid ? `${id}-error` : undefined}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
        />
        {touched && invalid && (
          <FieldError id={`${id}-error`}>{labels.keyNameError}</FieldError>
        )}
      </Field>
      <DialogFooter>
        <Button type="submit" disabled={busy}>
          {busy ? labels.creating : labels.create}
        </Button>
      </DialogFooter>
    </form>
  )
}
