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
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  href?: string
  onSelect?: () => void
}

/** The texts of the share menu. */
export interface ShareMenuLabels {
  trigger: string
  copyLink: string
  copyMarkdown: string
  copyEmbed: string
  copyId: string
  email: string
  native: string
  copied: string
  heading: string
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
}

/**
 * A copy and share menu: copy the link (⌘C hint), as a Markdown link, the embed code or the id,
 * send by email (a `mailto:` with title and link), the system share sheet where the browser has
 * one, and any extra `items`. Each copy confirms with a toast (`copied: false` for none) and a
 * check on the trigger. `variant`: a labelled button, an icon button, or `inline` buttons in a row.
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
  labels: custom,
  className,
}: {
  url: string
  title?: string
  /** Shows "Copy ID". */
  id?: string
  /** Shows "Copy embed code" with this HTML. */
  embed?: string
  items?: ShareMenuItem[]
  variant?: "button" | "icon" | "inline"
  /** Toast text after copying; `false` for none. Defaults to the label. */
  copied?: string | false
  /** Called with what was copied (`link`, `markdown`, `embed`, `id`). */
  onCopy?: (kind: "link" | "markdown" | "embed" | "id") => void
  labels?: Partial<ShareMenuLabels>
  className?: string
}) {
  const labels = { ...SHARE_MENU_LABELS, ...custom }
  const [done, setDone] = React.useState(false)
  const copy = async (
    text: string,
    kind: "link" | "markdown" | "embed" | "id"
  ) => {
    await navigator.clipboard.writeText(text)
    onCopy?.(kind)
    setDone(true)
    setTimeout(() => setDone(false), 1500)
    const message = copiedToast ?? labels.copied
    if (message !== false) toast.success(message)
  }
  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  const mail = `mailto:?subject=${encodeURIComponent(title ?? "")}&body=${encodeURIComponent(
    title ? `${title}\n${url}` : url
  )}`
  if (variant === "inline")
    return (
      <div
        data-slot="share-menu"
        className={cn("flex flex-wrap items-center gap-2", className)}
      >
        <Button size="sm" variant="outline" onClick={() => copy(url, "link")}>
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
          render={<a href={mail} />}
        >
          <MailIcon data-icon="inline-start" />
          {labels.email}
        </Button>
      </div>
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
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
      <DropdownMenuContent align="end" className="w-60">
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
  )
}
