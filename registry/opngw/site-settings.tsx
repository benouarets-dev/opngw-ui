"use client"

import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { fillLabel } from "@/components/opngw/analytics-format"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** Someone with access to the site's statistics. */
export interface SiteMember {
  id: string
  name: string
  email?: string
  role: "viewer" | "admin"
}

/** All settings of a tracked website. */
export interface SiteSettingsValue {
  domain: string
  /** IANA time zone the reports use, e.g. `Europe/Berlin`. */
  timezone: string
  /** Anyone with the share link can see the dashboard (read-only). */
  publicShare: boolean
  /** The public dashboard URL. */
  shareUrl: string
  team: SiteMember[]
  /** IPs or CIDR ranges that are not counted (your office). */
  excludedIps: string[]
  /** Path patterns that are not counted, `*` as wildcard (`/admin/*`). */
  excludedPaths: string[]
  /** Days raw events are kept before only aggregates remain; 0 for forever. */
  retentionDays: number
}

/** The texts of the site settings and the tracking snippet dialog. */
export interface SiteSettingsLabels {
  general: string
  domain: string
  domainHint: string
  timezone: string
  sharing: string
  publicShare: string
  publicShareHint: string
  shareUrl: string
  regenerate: string
  copy: string
  copied: string
  team: string
  teamHint: string
  viewer: string
  admin: string
  role: string
  remove: string
  invite: string
  inviteEmail: string
  exclusions: string
  exclusionsHint: string
  excludedIps: string
  excludedPaths: string
  ipPlaceholder: string
  pathPlaceholder: string
  invalidIp: string
  invalidPath: string
  add: string
  retention: string
  retentionHint: string
  forever: string
  /** `{days}` days. */
  days: string
  tracking: string
  trackingHint: string
  showSnippet: string
  snippetTitle: string
  snippetDescription: string
  proxyTitle: string
  proxyHint: string
  danger: string
  deleteSite: string
}

export const SITE_SETTINGS_LABELS: SiteSettingsLabels = {
  general: "General",
  domain: "Domain",
  domainHint: "Without https:// and path, e.g. example.com.",
  timezone: "Reporting time zone",
  sharing: "Public dashboard",
  publicShare: "Share a public dashboard",
  publicShareHint:
    "Anyone with the link can see the aggregated statistics, read-only. No personal data is in them.",
  shareUrl: "Share link",
  regenerate: "New link",
  copy: "Copy",
  copied: "Copied",
  team: "Team access",
  teamHint: "Viewers see the dashboard, admins also change these settings.",
  viewer: "Viewer",
  admin: "Admin",
  role: "Role",
  remove: "Remove",
  invite: "Invite",
  inviteEmail: "Email address",
  exclusions: "Exclusions",
  exclusionsHint:
    "Visits from these addresses or to these paths are not counted. Addresses are compared on arrival and never stored.",
  excludedIps: "IP addresses and ranges",
  excludedPaths: "Paths",
  ipPlaceholder: "203.0.113.0/24",
  pathPlaceholder: "/admin/*",
  invalidIp: "Not an IPv4/IPv6 address or CIDR range.",
  invalidPath: "A path starts with /.",
  add: "Add",
  retention: "Data retention",
  retentionHint:
    "Raw events are deleted after this period; daily aggregates are kept.",
  forever: "Keep forever",
  days: "{days} days",
  tracking: "Tracking code",
  trackingHint:
    "A small script without cookies. Add it to the <head> of every page.",
  showSnippet: "Show tracking code",
  snippetTitle: "Tracking code",
  snippetDescription:
    "Paste this into the <head> of your site. It sets no cookies and stores nothing on the visitor's device.",
  proxyTitle: "Serve it from your own domain",
  proxyHint:
    "Ad blockers often block third-party analytics. Proxy the script and the event endpoint through your own domain (e.g. /stats/script.js and /stats/api/event) so all visits are counted.",
  danger: "Remove website",
  deleteSite: "Delete this website and all its statistics",
}

const IP =
  /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}(?:\/(?:3[0-2]|[12]?\d))?|[0-9a-f:]*:[0-9a-f:]*(?:\/(?:12[0-8]|1[01]\d|[1-9]?\d))?)$/i

/** Whether a string is an IPv4/IPv6 address or CIDR range (a light check). */
export function isIpOrCidr(value: string) {
  return IP.test(value.trim())
}

/** A button that copies `value` and says so for two seconds. */
function CopyText({
  value,
  label,
  done,
  className,
}: {
  value: string
  label: string
  done: string
  className?: string
}) {
  const [copied, setCopied] = React.useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      onClick={async () => {
        await navigator.clipboard?.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span aria-live="polite">{copied ? done : label}</span>
    </Button>
  )
}

/** The tracking script tag for a site. */
export function trackingSnippet({
  scriptUrl,
  siteId,
  domain,
}: {
  scriptUrl: string
  siteId: string
  domain?: string
}) {
  return `<script defer src="${scriptUrl}" data-site-id="${siteId}"${domain ? ` data-domain="${domain}"` : ""}></script>`
}

/**
 * The tracking code of a site in a dialog: the script tag with a copy button and a hint to serve
 * it through your own domain (a reverse proxy), so ad blockers do not drop the visits.
 */
export function TrackingSnippetDialog({
  open,
  onOpenChange,
  scriptUrl,
  siteId,
  domain,
  proxyExample,
  labels: custom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  scriptUrl: string
  siteId: string
  domain?: string
  /** A proxy configuration to show under the hint, e.g. an nginx `location` block. */
  proxyExample?: string
  labels?: Partial<SiteSettingsLabels>
}) {
  const labels = { ...SITE_SETTINGS_LABELS, ...custom }
  const snippet = trackingSnippet({ scriptUrl, siteId, domain })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{labels.snippetTitle}</DialogTitle>
          <DialogDescription>{labels.snippetDescription}</DialogDescription>
        </DialogHeader>
        <div className="relative min-w-0">
          <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-3 pr-24 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap">
            <code>{snippet}</code>
          </pre>
          <CopyText
            value={snippet}
            label={labels.copy}
            done={labels.copied}
            className="absolute top-2 right-2"
          />
        </div>
        <div className="grid gap-1.5 rounded-lg border border-dashed p-3">
          <span className="text-sm font-medium">{labels.proxyTitle}</span>
          <p className="text-xs text-muted-foreground">{labels.proxyHint}</p>
          {proxyExample && (
            <pre className="overflow-x-auto rounded-md bg-muted/50 p-2 font-mono text-[11px] leading-relaxed">
              <code>{proxyExample}</code>
            </pre>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** A section of the settings: title and hint on the left, controls on the right. */
function Section({
  title,
  hint,
  children,
  className,
}: {
  title: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  return (
    <Card
      role="region"
      aria-labelledby={id}
      className={cn(
        "grid gap-4 px-5 py-5 md:grid-cols-[16rem_minmax(0,1fr)]",
        className
      )}
    >
      <div className="grid content-start gap-1">
        <h3 id={id} className="text-sm font-medium">
          {title}
        </h3>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="grid min-w-0 content-start gap-4">{children}</div>
    </Card>
  )
}

/** A list of strings with an add field (IPs, paths). */
function ListEditor({
  label,
  items,
  placeholder,
  validate,
  invalid,
  addLabel,
  removeLabel,
  onChange,
}: {
  label: string
  items: string[]
  placeholder: string
  validate?: (value: string) => boolean
  invalid?: string
  addLabel: string
  removeLabel: string
  onChange: (items: string[]) => void
}) {
  const id = React.useId()
  const [draft, setDraft] = React.useState("")
  const bad = !!draft.trim() && validate && !validate(draft)
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li
              key={item}
              className="inline-flex h-7 items-center gap-1 rounded-md border bg-muted/40 pr-0.5 pl-2 font-mono text-xs"
            >
              {item}
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`${removeLabel}: ${item}`}
                onClick={() => onChange(items.filter((i) => i !== item))}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const v = draft.trim()
          if (!v || bad || items.includes(v)) return
          onChange([...items, v])
          setDraft("")
        }}
      >
        <Input
          id={id}
          value={draft}
          placeholder={placeholder}
          aria-invalid={bad || undefined}
          aria-describedby={bad ? `${id}-error` : undefined}
          onChange={(e) => setDraft(e.target.value)}
          className="h-8 font-mono text-xs"
        />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={!draft.trim() || bad}
        >
          <PlusIcon />
          {addLabel}
        </Button>
      </form>
      {bad && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {invalid}
        </p>
      )}
    </div>
  )
}

const DEFAULT_TIMEZONES = [
  "UTC",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Madrid",
  "Europe/Warsaw",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
]

/**
 * The settings of a tracked website: domain and reporting time zone, the public share link
 * (toggle, copy, new link), team access with viewer/admin roles, excluded IP ranges and paths,
 * data retention, the tracking code in a dialog and an optional delete action. Controlled:
 * `onChange` gets the whole new value; saving is the parent's.
 */
export function SiteSettings({
  value,
  onChange,
  siteId,
  scriptUrl,
  proxyExample,
  timezones = DEFAULT_TIMEZONES,
  retentionOptions = [30, 90, 180, 365, 730, 0],
  onRegenerateShareUrl,
  onInvite,
  onDelete,
  labels: custom,
  className,
}: {
  value: SiteSettingsValue
  onChange: (value: SiteSettingsValue) => void
  /** For the tracking code. */
  siteId: string
  /** The URL of the tracking script. */
  scriptUrl: string
  proxyExample?: string
  timezones?: string[]
  /** Retention choices in days; 0 means forever. */
  retentionOptions?: number[]
  onRegenerateShareUrl?: () => void
  /** Invites someone by email; the parent adds the member when accepted. */
  onInvite?: (email: string, role: SiteMember["role"]) => void
  onDelete?: () => void
  labels?: Partial<SiteSettingsLabels>
  className?: string
}) {
  const labels = { ...SITE_SETTINGS_LABELS, ...custom }
  const id = React.useId()
  const [snippetOpen, setSnippetOpen] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<SiteMember["role"]>("viewer")
  const set = <K extends keyof SiteSettingsValue>(
    key: K,
    v: SiteSettingsValue[K]
  ) => onChange({ ...value, [key]: v })
  const zones = timezones.includes(value.timezone)
    ? timezones
    : [value.timezone, ...timezones]

  return (
    <div data-slot="site-settings" className={cn("grid gap-4", className)}>
      <Section title={labels.general}>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-domain`}>{labels.domain}</Label>
          <Input
            id={`${id}-domain`}
            value={value.domain}
            onChange={(e) =>
              set(
                "domain",
                e.target.value.replace(/^https?:\/\//, "").replace(/\/.*$/, "")
              )
            }
            aria-describedby={`${id}-domain-hint`}
          />
          <p id={`${id}-domain-hint`} className="text-xs text-muted-foreground">
            {labels.domainHint}
          </p>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-tz`}>{labels.timezone}</Label>
          <NativeSelect
            id={`${id}-tz`}
            className="w-full max-w-sm"
            value={value.timezone}
            onChange={(e) => set("timezone", e.target.value)}
          >
            {zones.map((z) => (
              <NativeSelectOption key={z} value={z}>
                {z.replace(/_/g, " ")}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </Section>

      <Section title={labels.tracking} hint={labels.trackingHint}>
        <Button
          variant="outline"
          className="w-fit"
          onClick={() => setSnippetOpen(true)}
        >
          <CodeIcon />
          {labels.showSnippet}
        </Button>
        <TrackingSnippetDialog
          open={snippetOpen}
          onOpenChange={setSnippetOpen}
          scriptUrl={scriptUrl}
          siteId={siteId}
          domain={value.domain}
          proxyExample={proxyExample}
          labels={labels}
        />
      </Section>

      <Section title={labels.sharing} hint={labels.publicShareHint}>
        <div className="flex items-center gap-3">
          <Switch
            id={`${id}-share`}
            checked={value.publicShare}
            onCheckedChange={(checked: boolean) => set("publicShare", checked)}
          />
          <Label htmlFor={`${id}-share`}>{labels.publicShare}</Label>
        </div>
        {value.publicShare && (
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-url`}>{labels.shareUrl}</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id={`${id}-url`}
                readOnly
                value={value.shareUrl}
                className="min-w-0 flex-1 font-mono text-xs"
                onFocus={(e) => e.currentTarget.select()}
              />
              <CopyText
                value={value.shareUrl}
                label={labels.copy}
                done={labels.copied}
              />
              {onRegenerateShareUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRegenerateShareUrl}
                >
                  <RefreshCwIcon />
                  {labels.regenerate}
                </Button>
              )}
            </div>
          </div>
        )}
      </Section>

      <Section title={labels.team} hint={labels.teamHint}>
        <ul className="grid divide-y rounded-lg border">
          {value.team.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-3 py-2">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{m.name}</span>
                {m.email && (
                  <span className="truncate text-xs text-muted-foreground">
                    {m.email}
                  </span>
                )}
              </span>
              <NativeSelect
                size="sm"
                aria-label={`${labels.role}: ${m.name}`}
                value={m.role}
                onChange={(e) =>
                  set(
                    "team",
                    value.team.map((x) =>
                      x.id === m.id
                        ? { ...x, role: e.target.value as SiteMember["role"] }
                        : x
                    )
                  )
                }
              >
                <NativeSelectOption value="viewer">
                  {labels.viewer}
                </NativeSelectOption>
                <NativeSelectOption value="admin">
                  {labels.admin}
                </NativeSelectOption>
              </NativeSelect>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`${labels.remove}: ${m.name}`}
                onClick={() =>
                  set(
                    "team",
                    value.team.filter((x) => x.id !== m.id)
                  )
                }
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
        {onInvite && (
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!email.includes("@")) return
              onInvite(email.trim(), role)
              setEmail("")
            }}
          >
            <Input
              type="email"
              required
              aria-label={labels.inviteEmail}
              placeholder={labels.inviteEmail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-8 min-w-48 flex-1"
            />
            <NativeSelect
              size="sm"
              aria-label={labels.role}
              value={role}
              onChange={(e) => setRole(e.target.value as SiteMember["role"])}
            >
              <NativeSelectOption value="viewer">
                {labels.viewer}
              </NativeSelectOption>
              <NativeSelectOption value="admin">
                {labels.admin}
              </NativeSelectOption>
            </NativeSelect>
            <Button type="submit" size="sm" variant="outline">
              <PlusIcon />
              {labels.invite}
            </Button>
          </form>
        )}
      </Section>

      <Section title={labels.exclusions} hint={labels.exclusionsHint}>
        <ListEditor
          label={labels.excludedIps}
          items={value.excludedIps}
          placeholder={labels.ipPlaceholder}
          validate={isIpOrCidr}
          invalid={labels.invalidIp}
          addLabel={labels.add}
          removeLabel={labels.remove}
          onChange={(items) => set("excludedIps", items)}
        />
        <ListEditor
          label={labels.excludedPaths}
          items={value.excludedPaths}
          placeholder={labels.pathPlaceholder}
          validate={(v) => v.trim().startsWith("/")}
          invalid={labels.invalidPath}
          addLabel={labels.add}
          removeLabel={labels.remove}
          onChange={(items) => set("excludedPaths", items)}
        />
      </Section>

      <Section title={labels.retention} hint={labels.retentionHint}>
        <NativeSelect
          aria-label={labels.retention}
          className="w-full max-w-xs"
          value={String(value.retentionDays)}
          onChange={(e) => set("retentionDays", Number(e.target.value))}
        >
          {retentionOptions.map((d) => (
            <NativeSelectOption key={d} value={String(d)}>
              {d === 0 ? labels.forever : fillLabel(labels.days, { days: d })}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Section>

      {onDelete && (
        <Section title={labels.danger} className="border-destructive/40">
          <Button variant="destructive" className="w-fit" onClick={onDelete}>
            <Trash2Icon />
            {labels.deleteSite}
          </Button>
        </Section>
      )}
    </div>
  )
}
