"use client"

import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  DownloadIcon,
  EllipsisIcon,
  EllipsisVerticalIcon,
  FileIcon,
  FileTextIcon,
  ForwardIcon,
  ImageOffIcon,
  MapPinIcon,
  ReplyAllIcon,
  ReplyIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { ImageLightbox } from "@/components/opngw/image-lightbox"
import { MailLabelChip } from "@/components/opngw/mail-list"
import {
  addressName,
  fill,
  formatBytes,
  formatMailDate,
  formatRelative,
  type MailAttachment,
  type MailAuth,
  type MailAuthResult,
  type MailInvite,
  type MailInviteResponse,
  type MailLabel,
  type MailMessage,
  useHydrated,
  useMailNow,
} from "@/components/opngw/mail-shared"
import { PdfViewer } from "@/components/opngw/pdf-viewer"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------
 * Safe HTML
 * ---------------------------------------------------------------------------------------- */

/** Elements that never render in a message: active content, frames, forms, metadata. */
const STRIP =
  "script, noscript, template, iframe, frame, frameset, object, embed, applet, portal, form, base, link, meta, title"
/** Attributes holding URLs. */
const URL_ATTRS = [
  "href",
  "src",
  "srcset",
  "background",
  "poster",
  "action",
  "formaction",
  "xlink:href",
  "lowsrc",
  "dynsrc",
  "longdesc",
  "data",
]
/** Attributes that load resources (blocked while remote content is off). */
const LOAD_ATTRS = ["src", "srcset", "background", "poster", "lowsrc", "dynsrc"]
/** The first quoted reply of the common clients. */
const QUOTE =
  ".gmail_quote, .gmail_extra, blockquote[type=cite], .yahoo_quoted, #divRplyFwdMsg, #appendonsend, .moz-cite-prefix"

/** Whether a URL fetches from the network (anything but inline data and content ids). */
function isRemote(url: string) {
  return !/^\s*(data:|cid:|#|about:blank)/i.test(url)
}
const REMOTE_CSS_URL = /url\(\s*(['"]?)(?!\s*['"]?(?:data:|cid:|#))[^)]*\)/gi

export interface SanitizedMail {
  /** The full document for `srcdoc`. */
  html: string
  /** Remote images and backgrounds that were blocked. */
  blocked: number
  /** A quoted reply was found (and hidden unless `showQuoted`). */
  quoted: boolean
}

/**
 * Turns an untrusted e-mail body into an inert document for a sandboxed `srcdoc` frame: drops
 * scripts, frames, forms, `<base>`, `<link>` and `<meta>`, event handler attributes and
 * `javascript:`/`vbscript:`/`data:text/html` URLs; opens links in a new tab without a referrer;
 * blocks remote images, backgrounds and CSS `url()`s unless `allowRemote`; marks the quoted reply;
 * and prepends a strict Content-Security-Policy. The frame's `sandbox` (no `allow-scripts`) is
 * the second wall: nothing here is trusted to be complete. Browser only (DOMParser).
 */
export function sanitizeMailHtml(
  source: string,
  {
    allowRemote = false,
    showQuoted = false,
  }: { allowRemote?: boolean; showQuoted?: boolean } = {}
): SanitizedMail {
  const doc = new DOMParser().parseFromString(source, "text/html")
  doc.querySelectorAll(STRIP).forEach((el) => el.remove())
  let blocked = 0
  for (const el of Array.from(doc.querySelectorAll("*"))) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      const value = attr.value.replace(/[\u0000- ]/g, "")
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name)
      } else if (
        URL_ATTRS.includes(name) &&
        /^(javascript|vbscript|data:text\/html)/i.test(value)
      ) {
        el.removeAttribute(attr.name)
      } else if (
        !allowRemote &&
        LOAD_ATTRS.includes(name) &&
        attr.value &&
        (name === "srcset" || isRemote(attr.value))
      ) {
        el.setAttribute(`data-blocked-${name}`, attr.value)
        el.removeAttribute(attr.name)
        blocked++
      } else if (name === "style" && !allowRemote) {
        const style = attr.value.replace(REMOTE_CSS_URL, () => {
          blocked++
          return "none"
        })
        if (style !== attr.value) el.setAttribute("style", style)
      }
    }
    if (el.tagName === "A" && el.hasAttribute("href")) {
      el.setAttribute("target", "_blank")
      el.setAttribute("rel", "noopener noreferrer")
    }
  }
  for (const style of Array.from(doc.querySelectorAll("style"))) {
    let css = (style.textContent ?? "").replace(/@import[^;]*;?/gi, "")
    if (!allowRemote) {
      css = css.replace(REMOTE_CSS_URL, () => {
        blocked++
        return "none"
      })
    }
    style.textContent = css
  }
  const quote = doc.querySelector(QUOTE)
  quote?.setAttribute("data-mail-quote", "")
  const media = allowRemote ? "* data: cid: blob:" : "data: cid: blob:"
  const csp = [
    "default-src 'none'",
    `img-src ${media}`,
    `media-src ${media}`,
    "style-src 'unsafe-inline'",
    "font-src data:",
    "script-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ")
  const head = Array.from(doc.head.querySelectorAll("style"))
    .map((s) => s.outerHTML)
    .join("")
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="light"><style>html{color-scheme:light}body{margin:0;padding:16px;font:14px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f2328;background:#fff;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}pre{white-space:pre-wrap}a{color:#2563eb}${showQuoted ? "" : "[data-mail-quote],[data-mail-quote]~*{display:none!important}"}</style>${head}</head><body>${doc.body.innerHTML}</body></html>`
  return { html, blocked, quoted: !!quote }
}

/**
 * An HTML e-mail body in a sandboxed iframe (`sandbox="allow-popups
 * allow-popups-to-escape-sandbox allow-same-origin"`, never `allow-scripts`), fed through
 * `sanitizeMailHtml` as `srcdoc`. Grows to its content's height. `allow-same-origin` only lets
 * this page measure the frame; with scripts off the message itself can do nothing with it.
 */
export function MailHtmlFrame({
  html,
  title,
  allowRemote = false,
  showQuoted = false,
  onSanitized,
  className,
}: {
  html: string
  /** The frame's accessible name, e.g. the subject. */
  title: string
  allowRemote?: boolean
  showQuoted?: boolean
  /** Called with the counts after each sanitizing pass. */
  onSanitized?: (result: Omit<SanitizedMail, "html">) => void
  className?: string
}) {
  const hydrated = useHydrated()
  const [height, setHeight] = React.useState(120)
  const observer = React.useRef<ResizeObserver | null>(null)
  const result = hydrated
    ? sanitizeMailHtml(html, { allowRemote, showQuoted })
    : undefined
  const measure = (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument
    if (!doc?.documentElement) return
    setHeight(Math.max(40, doc.documentElement.scrollHeight))
  }
  if (!result) {
    return (
      <div
        className={cn("h-32 animate-pulse rounded-lg bg-muted", className)}
      />
    )
  }
  return (
    <iframe
      ref={(frame) => {
        if (!frame) return
        return () => observer.current?.disconnect()
      }}
      title={title}
      srcDoc={result.html}
      sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
      referrerPolicy="no-referrer"
      onLoad={(event) => {
        const frame = event.currentTarget
        onSanitized?.({ blocked: result.blocked, quoted: result.quoted })
        measure(frame)
        observer.current?.disconnect()
        const body = frame.contentDocument?.body
        if (body) {
          observer.current = new ResizeObserver(() => measure(frame))
          observer.current.observe(body)
        }
      }}
      style={{ height }}
      className={cn(
        "block w-full rounded-lg border bg-white dark:border-transparent",
        className
      )}
    />
  )
}

/* ------------------------------------------------------------------------------------------
 * Pieces
 * ---------------------------------------------------------------------------------------- */

export interface MailThreadLabels {
  thread: string
  expandAll: string
  collapseAll: string
  olderMessages: string
  to: string
  cc: string
  bcc: string
  from: string
  date: string
  me: string
  details: string
  mailedBy: string
  signedBy: string
  security: string
  reply: string
  replyAll: string
  forward: string
  more: string
  removeLabel: string
  showQuoted: string
  hideQuoted: string
  imagesBlocked: string
  showImages: string
  alwaysShowImages: string
  unsubscribe: string
  attachments: string
  download: string
  preview: string
  warningTitle: Record<"spoofing" | "phishing" | "suspicious", string>
  warningDescription: string
  authFailed: string
  auth: Record<MailAuthResult, string>
  invite: {
    title: string
    organizer: string
    attendees: string
    going: string
    accept: string
    maybe: string
    decline: string
    responded: Record<MailInviteResponse, string>
  }
}

export const MAIL_THREAD_LABELS: MailThreadLabels = {
  thread: "Conversation",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  olderMessages: "{count} older messages",
  to: "to",
  cc: "cc",
  bcc: "bcc",
  from: "from",
  date: "date",
  me: "me",
  details: "Show details",
  mailedBy: "mailed-by",
  signedBy: "signed-by",
  security: "security",
  reply: "Reply",
  replyAll: "Reply all",
  forward: "Forward",
  more: "More",
  removeLabel: "Remove label {name}",
  showQuoted: "Show quoted text",
  hideQuoted: "Hide quoted text",
  imagesBlocked: "Images from the sender are hidden to protect your privacy.",
  showImages: "Show images",
  alwaysShowImages: "Always show from {email}",
  unsubscribe: "Unsubscribe",
  attachments: "{count} attachments",
  download: "Download {name}",
  preview: "Preview {name}",
  warningTitle: {
    spoofing: "This message may not be from who it claims",
    phishing: "This message looks like phishing",
    suspicious: "Be careful with this message",
  },
  warningDescription:
    "Don't click links, download attachments or reply with personal information.",
  authFailed: "{checks} failed for {domain}.",
  auth: {
    pass: "pass",
    fail: "fail",
    softfail: "soft fail",
    neutral: "neutral",
    none: "none",
    temperror: "temporary error",
    permerror: "permanent error",
  },
  invite: {
    title: "Invitation",
    organizer: "Organizer",
    attendees: "{count} guests",
    going: "Going?",
    accept: "Yes",
    maybe: "Maybe",
    decline: "No",
    responded: {
      accepted: "You accepted",
      tentative: "You replied maybe",
      declined: "You declined",
    },
  },
}

const BAD: MailAuthResult[] = ["fail", "softfail", "permerror"]

/** The failed checks of an authentication result, e.g. `["SPF", "DMARC"]`. */
export function failedAuthChecks(auth?: MailAuth) {
  if (!auth) return []
  return (["spf", "dkim", "dmarc"] as const)
    .filter((k) => auth[k] && BAD.includes(auth[k]!))
    .map((k) => k.toUpperCase())
}

/** SPF, DKIM and DMARC as small badges. */
export function MailAuthBadges({
  auth,
  labels: custom,
}: {
  auth: MailAuth
  labels?: Partial<MailThreadLabels["auth"]>
}) {
  const labels = { ...MAIL_THREAD_LABELS.auth, ...custom }
  return (
    <span className="inline-flex flex-wrap gap-1">
      {(["spf", "dkim", "dmarc"] as const).map((k) =>
        auth[k] ? (
          <Badge
            key={k}
            variant={
              BAD.includes(auth[k]!)
                ? "destructive"
                : auth[k] === "pass"
                  ? "secondary"
                  : "outline"
            }
            className="font-mono text-[10px] uppercase"
          >
            {k} {labels[auth[k]!]}
          </Badge>
        ) : null
      )}
    </span>
  )
}

/** The red banner above a message that failed authentication or was flagged. */
export function MailWarningBanner({
  message,
  labels: custom,
}: {
  message: MailMessage
  labels?: Partial<MailThreadLabels>
}) {
  const labels = { ...MAIL_THREAD_LABELS, ...custom }
  const failed = failedAuthChecks(message.auth)
  const kind = message.warning?.kind ?? (failed.length ? "spoofing" : undefined)
  if (!kind) return null
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm"
    >
      <ShieldAlertIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-medium text-destructive">
          {labels.warningTitle[kind]}
        </p>
        {message.warning?.reason ? <p>{message.warning.reason}</p> : null}
        {failed.length ? (
          <p>
            {fill(labels.authFailed, {
              checks: failed.join(", "),
              domain: message.from.email.split("@")[1] ?? message.from.email,
            })}
          </p>
        ) : null}
        <p className="text-muted-foreground">{labels.warningDescription}</p>
        {message.auth ? (
          <MailAuthBadges auth={message.auth} labels={labels.auth} />
        ) : null}
      </div>
    </div>
  )
}

/** A calendar invitation with Yes / Maybe / No. */
export function MailInviteCard({
  invite,
  onRespond,
  locale,
  labels: custom,
  className,
}: {
  invite: MailInvite
  onRespond?: (response: MailInviteResponse) => void
  locale?: string
  labels?: Partial<MailThreadLabels["invite"]>
  className?: string
}) {
  const labels = { ...MAIL_THREAD_LABELS.invite, ...custom }
  const start = new Date(invite.start)
  const end = new Date(invite.end)
  const when = new Intl.DateTimeFormat(
    locale,
    invite.allDay
      ? { dateStyle: "full" }
      : {
          weekday: "long",
          day: "numeric",
          month: "long",
          hour: "numeric",
          minute: "2-digit",
        }
  ).formatRange(start, end)
  const choices: [MailInviteResponse, string][] = [
    ["accepted", labels.accept],
    ["tentative", labels.maybe],
    ["declined", labels.decline],
  ]
  return (
    <section
      aria-label={labels.title}
      className={cn(
        "flex gap-4 rounded-lg border bg-card p-4 text-sm",
        className
      )}
    >
      <div className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-md border text-center">
        <span className="w-full bg-primary py-0.5 text-[10px] font-semibold text-primary-foreground uppercase">
          {new Intl.DateTimeFormat(locale ?? "en-US", {
            month: "short",
          }).format(start)}
        </span>
        <span className="py-1 text-xl font-semibold">{start.getDate()}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="font-semibold">{invite.title}</p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <CalendarIcon className="size-4 shrink-0" /> {when}
        </p>
        {invite.location ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <MapPinIcon className="size-4 shrink-0" /> {invite.location}
          </p>
        ) : null}
        <p className="flex items-center gap-2 text-muted-foreground">
          <UsersIcon className="size-4 shrink-0" />
          {labels.organizer}: {addressName(invite.organizer)}
          {invite.attendees?.length
            ? ` · ${fill(labels.attendees, { count: invite.attendees.length })}`
            : null}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">
            {invite.response ? labels.responded[invite.response] : labels.going}
          </span>
          <div role="group" aria-label={labels.going} className="flex gap-1">
            {choices.map(([value, label]) => (
              <Button
                key={value}
                size="sm"
                variant={invite.response === value ? "default" : "outline"}
                aria-pressed={invite.response === value}
                onClick={() => onRespond?.(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function AttachmentTile({
  attachment,
  locale,
  onPreview,
  labels,
}: {
  attachment: MailAttachment
  locale?: string
  onPreview?: () => void
  labels: MailThreadLabels
}) {
  const pdf = attachment.type === "application/pdf"
  const Icon = pdf ? FileTextIcon : FileIcon
  return (
    <div className="group/att flex w-52 items-center gap-2.5 rounded-lg border bg-card p-2 text-sm">
      <button
        type="button"
        disabled={!onPreview}
        onClick={onPreview}
        aria-label={fill(labels.preview, { name: attachment.name })}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left disabled:cursor-default"
      >
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-md",
            pdf
              ? "bg-red-500/10 text-red-600"
              : "bg-muted text-muted-foreground"
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{attachment.name}</span>
          <span className="text-xs text-muted-foreground">
            {formatBytes(attachment.size, locale)}
          </span>
        </span>
      </button>
      {attachment.url ? (
        <a
          href={attachment.url}
          download={attachment.name}
          aria-label={fill(labels.download, { name: attachment.name })}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <DownloadIcon className="size-4" />
        </a>
      ) : null}
    </div>
  )
}

function MailAttachments({
  attachments,
  locale,
  pdfWorkerSrc,
  labels,
}: {
  attachments: MailAttachment[]
  locale?: string
  pdfWorkerSrc?: string
  labels: MailThreadLabels
}) {
  const [pdf, setPdf] = React.useState<MailAttachment>()
  const images = attachments.filter((a) => a.type.startsWith("image/") && a.url)
  const others = attachments.filter((a) => !images.includes(a))
  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <p className="text-xs font-medium text-muted-foreground">
        {fill(labels.attachments, { count: attachments.length })}
      </p>
      {images.length ? (
        <ImageLightbox
          images={images.map((a) => ({
            src: a.url!,
            thumbnail: a.thumbnail,
            alt: a.name,
            caption: `${a.name} · ${formatBytes(a.size, locale)}`,
            downloadHref: a.url,
          }))}
          thumbnailClassName="size-24"
        />
      ) : null}
      {others.length ? (
        <div className="flex flex-wrap gap-2">
          {others.map((a) => (
            <AttachmentTile
              key={a.id}
              attachment={a}
              locale={locale}
              labels={labels}
              onPreview={
                a.type === "application/pdf" && a.url
                  ? () => setPdf(a)
                  : undefined
              }
            />
          ))}
        </div>
      ) : null}
      <Dialog open={!!pdf} onOpenChange={(open) => !open && setPdf(undefined)}>
        <DialogContent className="flex max-h-[90svh] flex-col sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{pdf?.name}</DialogTitle>
          </DialogHeader>
          {pdf?.url ? (
            <PdfViewer
              src={pdf.url}
              title={pdf.name}
              workerSrc={pdfWorkerSrc}
              thumbnails={false}
              viewportClassName="h-[65svh]"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Splits a plain-text body at its trailing quoted reply (`On … wrote:` and `>` lines). */
export function splitQuotedText(text: string): [string, string] {
  const lines = text.split("\n")
  let start = lines.length
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim()
    if (line === "" || line.startsWith(">")) start = i
    else if (
      /^(On .+wrote:|Am .+schrieb.+:|-{2,} ?Original Message ?-{2,})$/i.test(
        line
      )
    ) {
      start = i
      break
    } else break
  }
  while (start < lines.length && lines[start].trim() === "") start++
  if (
    start >= lines.length ||
    !lines.slice(start).some((l) => l.startsWith(">"))
  )
    return [text, ""]
  return [
    lines.slice(0, start).join("\n").trimEnd(),
    lines.slice(start).join("\n"),
  ]
}

function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s<>"')]+)/g).map((part, i) =>
    i % 2 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-2"
      >
        {part}
      </a>
    ) : (
      part
    )
  )
}

/* ------------------------------------------------------------------------------------------
 * Thread
 * ---------------------------------------------------------------------------------------- */

/** An extra entry of a message's "More" menu. */
export interface MailMessageAction {
  id: string
  label: string
  icon?: React.ReactNode
  onSelect: (message: MailMessage) => void
}

/**
 * The reading pane: a conversation with older messages collapsed to one line (and a "N older
 * messages" fold in long threads), each with from, to and cc, the date, authentication details
 * and attachments (images in a lightbox, PDFs in the PDF viewer). HTML bodies render in a
 * sandboxed frame with remote images blocked until "Show images"; quoted replies fold.
 * Flagged or unauthenticated mail gets a warning banner, invitations a Yes/Maybe/No card,
 * newsletters an Unsubscribe link.
 */
export function MailThread({
  subject,
  messages,
  mailLabels = [],
  threadLabels = [],
  onRemoveLabel,
  onReply,
  onReplyAll,
  onForward,
  messageActions = [],
  onUnsubscribe,
  onInviteResponse,
  trustedSenders = [],
  onTrustSender,
  headerActions,
  renderMessageExtras,
  me,
  locale,
  now: fixedNow,
  pdfWorkerSrc,
  labels: custom,
  className,
}: {
  subject: string
  /** Oldest first. */
  messages: MailMessage[]
  /** Every label, to resolve `threadLabels`. */
  mailLabels?: MailLabel[]
  /** The ids of the labels on this conversation. */
  threadLabels?: string[]
  onRemoveLabel?: (labelId: string) => void
  onReply?: (message: MailMessage) => void
  onReplyAll?: (message: MailMessage) => void
  onForward?: (message: MailMessage) => void
  messageActions?: MailMessageAction[]
  onUnsubscribe?: (message: MailMessage) => void
  onInviteResponse?: (
    message: MailMessage,
    response: MailInviteResponse
  ) => void
  /** Senders whose remote images load without asking. */
  trustedSenders?: string[]
  onTrustSender?: (email: string) => void
  /** Toolbar controls next to the subject (archive, delete, move, close). */
  headerActions?: React.ReactNode
  /** Extra content above a message's body, e.g. a spam report (`MailSpamReport`). */
  renderMessageExtras?: (message: MailMessage) => React.ReactNode
  /** The viewer's address: shown as "me". */
  me?: string
  locale?: string
  now?: Date | string
  pdfWorkerSrc?: string
  labels?: Partial<MailThreadLabels>
  className?: string
}) {
  const labels: MailThreadLabels = {
    ...MAIL_THREAD_LABELS,
    ...custom,
    invite: { ...MAIL_THREAD_LABELS.invite, ...custom?.invite },
    auth: { ...MAIL_THREAD_LABELS.auth, ...custom?.auth },
    warningTitle: {
      ...MAIL_THREAD_LABELS.warningTitle,
      ...custom?.warningTitle,
    },
  }
  const now = useMailNow(fixedNow)
  const last = messages[messages.length - 1]
  const [expanded, setExpanded] = React.useState(
    () =>
      new Set(messages.filter((m) => m.unread || m === last).map((m) => m.id))
  )
  const [unfolded, setUnfolded] = React.useState(false)
  const allOpen = messages.every((m) => expanded.has(m.id))
  const labelIndex = new Map(mailLabels.map((l, i) => [l.id, i]))
  const name = (a: { name?: string; email: string }) =>
    me && a.email.toLowerCase() === me.toLowerCase()
      ? labels.me
      : addressName(a)

  // In long threads the collapsed run between the first and the last two folds into one line.
  const fold =
    !unfolded && messages.length > 4
      ? messages.slice(1, -2).every((m) => !expanded.has(m.id))
        ? [1, messages.length - 2]
        : undefined
      : undefined

  return (
    <article
      aria-label={labels.thread}
      className={cn("@container/thread flex min-h-0 flex-col", className)}
    >
      <header className="flex flex-col gap-2 px-4 pt-4 pb-3 @lg/thread:px-6">
        {headerActions ? (
          <div className="-mx-2 flex items-center gap-1">{headerActions}</div>
        ) : null}
        <div className="flex items-start gap-3">
          <h2 className="min-w-0 flex-1 text-xl font-semibold text-balance">
            {subject}
          </h2>
          {messages.length > 1 ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={allOpen ? labels.collapseAll : labels.expandAll}
              title={allOpen ? labels.collapseAll : labels.expandAll}
              onClick={() => {
                setUnfolded(true)
                setExpanded(
                  allOpen
                    ? new Set([last.id])
                    : new Set(messages.map((m) => m.id))
                )
              }}
            >
              {allOpen ? <ChevronsDownUpIcon /> : <ChevronsUpDownIcon />}
            </Button>
          ) : null}
        </div>
        {threadLabels.length ? (
          <div className="flex flex-wrap gap-1.5">
            {threadLabels.map((id) => {
              const label = mailLabels.find((l) => l.id === id)
              if (!label) return null
              return (
                <span key={id} className="inline-flex items-center">
                  <MailLabelChip
                    label={label}
                    index={labelIndex.get(id) ?? 0}
                  />
                  {onRemoveLabel ? (
                    <button
                      type="button"
                      onClick={() => onRemoveLabel(id)}
                      aria-label={fill(labels.removeLabel, {
                        name: label.name,
                      })}
                      className="-ml-1 grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground"
                    >
                      <XIcon className="size-3" />
                    </button>
                  ) : null}
                </span>
              )
            })}
          </div>
        ) : null}
      </header>
      <div className="flex flex-col border-t">
        {messages.map((message, index) => {
          if (fold && index >= fold[0] && index < fold[1]) {
            if (index !== fold[0]) return null
            return (
              <button
                key="fold"
                type="button"
                onClick={() => setUnfolded(true)}
                className="relative flex h-8 items-center justify-center border-b text-xs text-muted-foreground hover:bg-muted"
              >
                <span className="rounded-full border bg-background px-3 py-0.5">
                  {fill(labels.olderMessages, { count: fold[1] - fold[0] })}
                </span>
              </button>
            )
          }
          const open = expanded.has(message.id)
          const toggle = () =>
            setExpanded((all) => {
              const next = new Set(all)
              if (next.has(message.id)) next.delete(message.id)
              else next.add(message.id)
              return next
            })
          if (!open) {
            return (
              <button
                key={message.id}
                type="button"
                onClick={toggle}
                aria-expanded={false}
                className="flex items-center gap-3 border-b px-4 py-2.5 text-left text-sm hover:bg-muted/50 @lg/thread:px-6"
              >
                <UserAvatar
                  name={addressName(message.from)}
                  email={message.from.email}
                />
                <span
                  className={cn(
                    "w-36 shrink-0 truncate",
                    message.unread && "font-semibold"
                  )}
                >
                  {name(message.from)}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">
                  {message.snippet ?? message.text?.slice(0, 160)}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatMailDate(message.date, { locale, now })}
                </span>
              </button>
            )
          }
          return (
            <MessageView
              key={message.id}
              message={message}
              subject={subject}
              onCollapse={messages.length > 1 ? toggle : undefined}
              name={name}
              locale={locale}
              now={now}
              labels={labels}
              onReply={onReply}
              onReplyAll={onReplyAll}
              onForward={onForward}
              messageActions={messageActions}
              onUnsubscribe={onUnsubscribe}
              onInviteResponse={onInviteResponse}
              trusted={trustedSenders.includes(message.from.email)}
              onTrustSender={onTrustSender}
              pdfWorkerSrc={pdfWorkerSrc}
              extras={renderMessageExtras?.(message)}
            />
          )
        })}
      </div>
      {last && (onReply || onReplyAll || onForward) ? (
        <div className="flex flex-wrap gap-2 px-4 py-4 @lg/thread:px-6">
          {onReply ? (
            <Button variant="outline" onClick={() => onReply(last)}>
              <ReplyIcon /> {labels.reply}
            </Button>
          ) : null}
          {onReplyAll && last.to.length + (last.cc?.length ?? 0) > 1 ? (
            <Button variant="outline" onClick={() => onReplyAll(last)}>
              <ReplyAllIcon /> {labels.replyAll}
            </Button>
          ) : null}
          {onForward ? (
            <Button variant="outline" onClick={() => onForward(last)}>
              <ForwardIcon /> {labels.forward}
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}

function MessageView({
  message,
  subject,
  onCollapse,
  name,
  locale,
  now,
  labels,
  onReply,
  onReplyAll,
  onForward,
  messageActions,
  onUnsubscribe,
  onInviteResponse,
  trusted,
  onTrustSender,
  pdfWorkerSrc,
  extras,
}: {
  extras?: React.ReactNode
  message: MailMessage
  subject: string
  onCollapse?: () => void
  name: (a: { name?: string; email: string }) => string
  locale?: string
  now: number | null
  labels: MailThreadLabels
  onReply?: (message: MailMessage) => void
  onReplyAll?: (message: MailMessage) => void
  onForward?: (message: MailMessage) => void
  messageActions: MailMessageAction[]
  onUnsubscribe?: (message: MailMessage) => void
  onInviteResponse?: (
    message: MailMessage,
    response: MailInviteResponse
  ) => void
  trusted: boolean
  onTrustSender?: (email: string) => void
  pdfWorkerSrc?: string
}) {
  const [details, setDetails] = React.useState(false)
  const [quoted, setQuoted] = React.useState(false)
  const [allowed, setAllowed] = React.useState(false)
  const [frame, setFrame] = React.useState({ blocked: 0, quoted: false })
  const remote = allowed || trusted
  const detailsId = React.useId()
  const [text, quote] = message.html
    ? [undefined, ""]
    : splitQuotedText(message.text ?? "")
  const recipients = [...message.to, ...(message.cc ?? [])]
  const hasQuote = message.html ? frame.quoted : !!quote

  return (
    <section
      aria-label={`${addressName(message.from)}, ${formatMailDate(message.date, { locale, style: "long" })}`}
      className="flex flex-col gap-3 border-b px-4 py-4 @lg/thread:px-6"
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          name={addressName(message.from)}
          email={message.from.email}
          className="size-10"
        />
        <div className="flex min-w-0 flex-1 flex-col text-sm">
          <div
            className={cn(
              "flex min-w-0 flex-wrap items-baseline gap-x-1.5",
              onCollapse && "cursor-pointer"
            )}
            onClick={onCollapse}
          >
            <span className="font-semibold">{addressName(message.from)}</span>
            <span className="truncate text-xs text-muted-foreground">
              &lt;{message.from.email}&gt;
            </span>
            {message.unsubscribe && onUnsubscribe ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onUnsubscribe(message)
                }}
                className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                {labels.unsubscribe}
              </button>
            ) : null}
          </div>
          <button
            type="button"
            aria-expanded={details}
            aria-controls={detailsId}
            onClick={() => setDetails((d) => !d)}
            className="flex w-fit max-w-full items-center gap-1 text-left text-xs text-muted-foreground hover:text-foreground"
          >
            <span className="truncate">
              {labels.to} {recipients.map(name).join(", ")}
            </span>
            <ChevronDownIcon
              className={cn("size-3.5 shrink-0", details && "rotate-180")}
            />
            <span className="sr-only">{labels.details}</span>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <span
            className="mr-1 hidden text-xs text-muted-foreground @lg/thread:inline"
            title={formatMailDate(message.date, { locale, style: "long" })}
          >
            {formatMailDate(message.date, { locale, style: "long" })}
            {now != null
              ? ` (${formatRelative(message.date, now, locale)})`
              : ""}
          </span>
          {onReply ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.reply}
              title={labels.reply}
              onClick={() => onReply(message)}
            >
              <ReplyIcon />
            </Button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.more}
                  title={labels.more}
                />
              }
            >
              <EllipsisVerticalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuGroup>
                {onReply ? (
                  <DropdownMenuItem onClick={() => onReply(message)}>
                    <ReplyIcon /> {labels.reply}
                  </DropdownMenuItem>
                ) : null}
                {onReplyAll ? (
                  <DropdownMenuItem onClick={() => onReplyAll(message)}>
                    <ReplyAllIcon /> {labels.replyAll}
                  </DropdownMenuItem>
                ) : null}
                {onForward ? (
                  <DropdownMenuItem onClick={() => onForward(message)}>
                    <ForwardIcon /> {labels.forward}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuGroup>
              {messageActions.length ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {messageActions.map((action) => (
                      <DropdownMenuItem
                        key={action.id}
                        onClick={() => action.onSelect(message)}
                      >
                        {action.icon} {action.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {details ? (
        <dl
          id={detailsId}
          className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg border p-3 text-xs @lg/thread:ml-13"
        >
          <dt className="text-right text-muted-foreground">{labels.from}:</dt>
          <dd className="break-all">
            {addressName(message.from)} &lt;{message.from.email}&gt;
          </dd>
          <dt className="text-right text-muted-foreground">{labels.to}:</dt>
          <dd className="break-all">
            {message.to.map((a) => a.email).join(", ")}
          </dd>
          {message.cc?.length ? (
            <>
              <dt className="text-right text-muted-foreground">{labels.cc}:</dt>
              <dd className="break-all">
                {message.cc.map((a) => a.email).join(", ")}
              </dd>
            </>
          ) : null}
          {message.bcc?.length ? (
            <>
              <dt className="text-right text-muted-foreground">
                {labels.bcc}:
              </dt>
              <dd className="break-all">
                {message.bcc.map((a) => a.email).join(", ")}
              </dd>
            </>
          ) : null}
          <dt className="text-right text-muted-foreground">{labels.date}:</dt>
          <dd>{formatMailDate(message.date, { locale, style: "long" })}</dd>
          {message.auth?.mailedBy ? (
            <>
              <dt className="text-right text-muted-foreground">
                {labels.mailedBy}:
              </dt>
              <dd>{message.auth.mailedBy}</dd>
            </>
          ) : null}
          {message.auth?.signedBy ? (
            <>
              <dt className="text-right text-muted-foreground">
                {labels.signedBy}:
              </dt>
              <dd>{message.auth.signedBy}</dd>
            </>
          ) : null}
          {message.auth ? (
            <>
              <dt className="text-right text-muted-foreground">
                {labels.security}:
              </dt>
              <dd className="flex items-center gap-1.5">
                {failedAuthChecks(message.auth).length ? (
                  <ShieldAlertIcon className="size-3.5 text-destructive" />
                ) : (
                  <ShieldCheckIcon className="size-3.5 text-emerald-600" />
                )}
                <MailAuthBadges auth={message.auth} labels={labels.auth} />
              </dd>
            </>
          ) : null}
        </dl>
      ) : null}
      <div className="flex flex-col gap-3 @lg/thread:pl-13">
        <MailWarningBanner message={message} labels={labels} />
        {extras}
        {message.invite ? (
          <MailInviteCard
            invite={message.invite}
            locale={locale}
            labels={labels.invite}
            onRespond={
              onInviteResponse
                ? (response) => onInviteResponse(message, response)
                : undefined
            }
          />
        ) : null}
        {message.html && frame.blocked > 0 && !remote ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-muted px-3 py-2 text-xs">
            <ImageOffIcon className="size-4 text-muted-foreground" />
            <span className="flex-1">{labels.imagesBlocked}</span>
            <button
              type="button"
              onClick={() => setAllowed(true)}
              className="font-medium text-primary hover:underline"
            >
              {labels.showImages}
            </button>
            {onTrustSender ? (
              <button
                type="button"
                onClick={() => onTrustSender(message.from.email)}
                className="text-primary hover:underline"
              >
                {fill(labels.alwaysShowImages, { email: message.from.email })}
              </button>
            ) : null}
          </div>
        ) : null}
        {message.html ? (
          <MailHtmlFrame
            html={message.html}
            title={message.subject ?? subject}
            allowRemote={remote}
            showQuoted={quoted}
            onSanitized={(result) =>
              setFrame((f) =>
                f.blocked === result.blocked && f.quoted === result.quoted
                  ? f
                  : result
              )
            }
          />
        ) : (
          <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
            {linkify(text ?? "")}
            {quote && quoted ? (
              <div className="mt-3 border-l-2 pl-3 text-muted-foreground">
                {linkify(quote)}
              </div>
            ) : null}
          </div>
        )}
        {hasQuote ? (
          <button
            type="button"
            aria-expanded={quoted}
            aria-label={quoted ? labels.hideQuoted : labels.showQuoted}
            title={quoted ? labels.hideQuoted : labels.showQuoted}
            onClick={() => setQuoted((q) => !q)}
            className="grid h-4 w-7 place-items-center rounded-sm bg-muted text-muted-foreground hover:bg-muted-foreground/20"
          >
            <EllipsisIcon className="size-4" />
          </button>
        ) : null}
        {message.attachments?.length ? (
          <MailAttachments
            attachments={message.attachments}
            locale={locale}
            pdfWorkerSrc={pdfWorkerSrc}
            labels={labels}
          />
        ) : null}
      </div>
    </section>
  )
}
