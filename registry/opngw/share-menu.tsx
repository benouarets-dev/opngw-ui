"use client"

import {
  CheckIcon,
  CodeIcon,
  LinkIcon,
  MailIcon,
  Share2Icon,
  ShareIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** An extra entry of the share menu. */
export interface ShareMenuItem {
  /** Stable id. */
  id: string
  /** Text of the entry. */
  label: string
  /** Icon before the text. */
  icon?: React.ComponentType<{ className?: string }>
  /** Opens this URL in a new tab. */
  href?: string
  /** Runs on select. */
  onSelect?: () => void
}

/** The texts of the share menu. */
export interface ShareMenuLabels {
  /** The trigger button (and its accessible name in the icon variant). */
  trigger: string
  /** Copies the URL. */
  copyLink: string
  /** Copies `[title](url)`. */
  copyMarkdown: string
  /** Copies `embed`. */
  copyEmbed: string
  /** Copies `id`. */
  copyId: string
  /** Opens a `mailto:` link. */
  email: string
  /** Opens the system share sheet. */
  native: string
  /** Toast and screen-reader note after copying. */
  copied: string
  /** Heading of the menu. */
  heading: string
  /** Toast and screen-reader note when the clipboard refuses. */
  copyFailed?: string
}

export const SHARE_MENU_LABELS: ShareMenuLabels = {
  trigger: "Share",
  copyLink: "Copy link",
  copyMarkdown: "Copy as Markdown link",
  copyEmbed: "Copy embed code",
  copyId: "Copy ID",
  email: "Send by email",
  native: "More options…",
  copied: "Copied to the clipboard",
  heading: "Share",
  copyFailed: "Could not copy. Select the text and copy it by hand.",
}

const subscribeNothing = () => () => {}
const hasShareSheet = () => typeof navigator.share === "function"

/**
 * A copy and share menu: copy the link (⌘C hint), as a Markdown link, the embed code or the id,
 * send by email (a `mailto:` with title and link), the system share sheet where the browser has
 * one, and any extra `items`. Each copy confirms with a toast (`copied: false` for none) and a
 * check on the trigger, and is announced to screen readers. `variant`: a labelled button, an icon
 * button, or `inline` buttons in a row.
 */
export function ShareMenu({
  url,
  title,
  id,
  embed,
  items = [],
  variant = "button",
  copied: copiedToast,
  onCopy,
  disabled = false,
  labels: custom,
  className,
}: {
  /** The link to share. */
  url: string
  /** Title for the Markdown link, the email subject and the share sheet. */
  title?: string
  /** Shows "Copy ID". */
  id?: string
  /** Shows "Copy embed code" with this HTML. */
  embed?: string
  /** Extra entries after "Send by email". */
  items?: ShareMenuItem[]
  /** A labelled button, an icon button, or buttons in a row. */
  variant?: "button" | "icon" | "inline"
  /** Toast text after copying; `false` for none. Defaults to the label. */
  copied?: string | false
  /** Called with what was copied (`link`, `markdown`, `embed`, `id`). */
  onCopy?: (kind: "link" | "markdown" | "embed" | "id") => void
  /** Disables the trigger (or the buttons). */
  disabled?: boolean
  /** Texts; defaults to `SHARE_MENU_LABELS`. */
  labels?: Partial<ShareMenuLabels>
  /** Classes for the trigger, or for the row in the inline variant. */
  className?: string
}) {
  const labels = { ...SHARE_MENU_LABELS, ...custom }
  const [done, setDone] = React.useState(false)
  const [note, setNote] = React.useState("")
  const copy = async (
    text: string,
    kind: "link" | "markdown" | "embed" | "id"
  ) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      setNote(labels.copyFailed ?? "")
      if (labels.copyFailed) toast.error(labels.copyFailed)
      return
    }
    onCopy?.(kind)
    setDone(true)
    setNote(labels.copied)
    setTimeout(() => {
      setDone(false)
      setNote("")
    }, 1500)
    const message = copiedToast ?? labels.copied
    if (message !== false) toast.success(message)
  }
  // Read after hydration only, so server and client render the same menu.
  const canShare = React.useSyncExternalStore(
    subscribeNothing,
    hasShareSheet,
    () => false
  )
  // A polite live region next to the trigger, so the copy is announced without a toast too.
  const live = (
    <span aria-live="polite" className="sr-only">
      {note}
    </span>
  )
  const mail = `mailto:?subject=${encodeURIComponent(title ?? "")}&body=${encodeURIComponent(
    title ? `${title}\n${url}` : url
  )}`
  if (variant === "inline")
    return (
      <div
        data-slot="share-menu"
        className={cn("flex flex-wrap items-center gap-2", className)}
      >
        {live}
        <Button
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={() => copy(url, "link")}
        >
          {done ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <LinkIcon data-icon="inline-start" />
          )}
          {labels.copyLink}
        </Button>
        {embed && (
          <Button
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => copy(embed, "embed")}
          >
            <CodeIcon data-icon="inline-start" />
            {labels.copyEmbed}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          disabled={disabled}
          render={<a href={mail} />}
        >
          <MailIcon data-icon="inline-start" />
          {labels.email}
        </Button>
      </div>
    )
  return (
    <>
      {live}
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={disabled}
          render={
            variant === "icon" ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.trigger}
                className={className}
              />
            ) : (
              <Button variant="outline" size="sm" className={className} />
            )
          }
        >
          {done ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <Share2Icon data-icon="inline-start" />
          )}
          {variant !== "icon" && labels.trigger}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-60"
          onKeyDown={(event) => {
            // Makes the ⌘C hint true: copies the link while the menu is open.
            if (
              event.key.toLowerCase() === "c" &&
              (event.metaKey || event.ctrlKey)
            ) {
              event.preventDefault()
              void copy(url, "link")
            }
          }}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>{labels.heading}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => copy(url, "link")}>
              <LinkIcon />
              {labels.copyLink}
              <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            {title && (
              <DropdownMenuItem
                onClick={() => copy(`[${title}](${url})`, "markdown")}
              >
                <span aria-hidden className="w-4 text-center font-mono text-xs">
                  M↓
                </span>
                {labels.copyMarkdown}
              </DropdownMenuItem>
            )}
            {embed && (
              <DropdownMenuItem onClick={() => copy(embed, "embed")}>
                <CodeIcon />
                {labels.copyEmbed}
              </DropdownMenuItem>
            )}
            {id && (
              <DropdownMenuItem onClick={() => copy(id, "id")}>
                <span aria-hidden className="w-4 text-center font-mono text-xs">
                  #
                </span>
                {labels.copyId}
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem render={<a href={mail} />}>
              <MailIcon />
              {labels.email}
            </DropdownMenuItem>
            {items.map((item) => {
              const Icon = item.icon
              return (
                <DropdownMenuItem
                  key={item.id}
                  onClick={item.onSelect}
                  render={
                    item.href ? (
                      <a href={item.href} target="_blank" rel="noreferrer" />
                    ) : undefined
                  }
                >
                  {Icon && <Icon />}
                  {item.label}
                </DropdownMenuItem>
              )
            })}
            {canShare && (
              <DropdownMenuItem
                onClick={() => {
                  void navigator.share({ title, url }).catch(() => {})
                }}
              >
                <ShareIcon />
                {labels.native}
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
