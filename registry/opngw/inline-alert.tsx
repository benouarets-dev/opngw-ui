"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  type LucideIcon,
  MegaphoneIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The meaning of an alert. */
export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral"

/** The texts of the inline alert and toast helpers. */
export interface InlineAlertLabels {
  dismiss: string
  undo: string
  retry: string
  loading: string
}

export const INLINE_ALERT_LABELS: InlineAlertLabels = {
  dismiss: "Dismiss",
  undo: "Undo",
  retry: "Retry",
  loading: "Working…",
}

const ICON: Record<AlertTone, LucideIcon> = {
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  danger: CircleAlertIcon,
  neutral: MegaphoneIcon,
}

const SUBTLE: Record<AlertTone, string> = {
  info: "border-info/30 bg-info/5 [&_[data-icon]]:text-info",
  success: "border-success/30 bg-success/5 [&_[data-icon]]:text-success",
  warning: "border-warning/40 bg-warning/10 [&_[data-icon]]:text-warning",
  danger:
    "border-destructive/30 bg-destructive/5 [&_[data-icon]]:text-destructive",
  neutral: "bg-muted/50 [&_[data-icon]]:text-muted-foreground",
}

const SOLID: Record<AlertTone, string> = {
  // The dark-mode tones are light, so they take dark text (danger is dimmed like shadcn's button).
  info: "border-transparent bg-info text-white dark:text-black",
  success: "border-transparent bg-success text-white dark:text-black",
  warning: "border-transparent bg-warning text-black",
  danger: "border-transparent bg-destructive text-white dark:bg-destructive/60",
  neutral: "border-transparent bg-foreground text-background",
}

const BAR: Record<AlertTone, string> = {
  info: "[&_[data-icon]]:bg-info/10 [&_[data-icon]]:text-info",
  success: "[&_[data-icon]]:bg-success/10 [&_[data-icon]]:text-success",
  warning: "[&_[data-icon]]:bg-warning/15 [&_[data-icon]]:text-warning",
  danger: "[&_[data-icon]]:bg-destructive/10 [&_[data-icon]]:text-destructive",
  neutral: "[&_[data-icon]]:bg-muted [&_[data-icon]]:text-muted-foreground",
}

/**
 * An alert inside the page: an icon by `tone` (info, success, warning, danger, neutral), a title,
 * text, actions and an optional dismiss button. Variants: `subtle` (tinted), `outline` (only the
 * border), `solid` (filled, for one urgent message) and `accent` (the icon on a tinted tile).
 * `size="sm"` is a single line for forms and tables. Danger and warning are announced
 * (`role="alert"`), the others are a polite `status`.
 */
export function InlineAlert({
  tone = "info",
  variant = "subtle",
  size = "default",
  title,
  children,
  actions,
  icon,
  onDismiss,
  role,
  labels: custom,
  className,
}: {
  /** The meaning; picks the icon and colour. */
  tone?: AlertTone
  /** `subtle` tinted, `outline` border only, `solid` filled, `accent` icon on a tinted tile. */
  variant?: "subtle" | "outline" | "solid" | "accent"
  /** `sm` is a single line for forms and tables. */
  size?: "sm" | "default"
  title?: React.ReactNode
  /** The message. */
  children?: React.ReactNode
  /** Buttons at the end (or under the text on small screens). */
  actions?: React.ReactNode
  /** Replaces the tone's icon; `false` for none. */
  icon?: LucideIcon | false
  /** Shows a dismiss button that calls it. */
  onDismiss?: () => void
  /**
   * Overrides the live role: by default danger and warning are `alert`, the others `status`.
   * Pass `"none"` for a static hint that should not be announced when the page loads.
   */
  role?: "alert" | "status" | "none"
  /** Texts; see `INLINE_ALERT_LABELS`. */
  labels?: Partial<InlineAlertLabels>
  className?: string
}) {
  const labels = { ...INLINE_ALERT_LABELS, ...custom }
  const Icon = icon === false ? null : (icon ?? ICON[tone])
  const urgent = tone === "danger" || tone === "warning"
  return (
    <div
      data-slot="inline-alert"
      data-tone={tone}
      role={
        role === "none" ? undefined : (role ?? (urgent ? "alert" : "status"))
      }
      className={cn(
        "relative flex gap-3 rounded-lg border text-sm",
        size === "sm" ? "items-center px-3 py-2" : "items-start p-4",
        variant === "subtle" && SUBTLE[tone],
        variant === "outline" &&
          cn(
            "bg-card",
            SUBTLE[tone]
              .split(" ")
              .filter((c) => c.startsWith("border-") || c.startsWith("[&"))
          ),
        variant === "solid" && SOLID[tone],
        variant === "accent" &&
          cn(
            "bg-card [&_[data-icon]]:box-content [&_[data-icon]]:rounded-md [&_[data-icon]]:p-1.5",
            BAR[tone]
          ),
        className
      )}
    >
      {Icon && (
        <Icon
          data-icon
          aria-hidden
          className={cn("size-4 shrink-0", size !== "sm" && "mt-0.5")}
        />
      )}
      <div
        className={cn(
          "flex min-w-0 flex-1 gap-x-4 gap-y-2",
          size === "sm"
            ? "items-center justify-between"
            : "flex-col sm:flex-row sm:items-start sm:justify-between"
        )}
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          {title && <p className="font-medium">{title}</p>}
          {children && (
            <div
              className={cn(
                variant === "solid" ? "opacity-90" : "text-muted-foreground",
                !title && variant !== "solid" && "text-foreground"
              )}
            >
              {children}
            </div>
          )}
        </div>
        {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={labels.dismiss}
          onClick={onDismiss}
          className={cn(
            "-my-0.5 shrink-0",
            variant === "solid" && "text-current hover:bg-white/15"
          )}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}

/**
 * Toasts with the house defaults (on sonner; render the `Toaster` once in the layout):
 * `notify.success|info|warning|error(title, description?)`, `notify.undo(title, onUndo)` with an
 * Undo button for reversible actions, `notify.retry(title, onRetry)` for failures, and
 * `notify.promise(promise, { loading, success, error })` for async work.
 */
export const notify = {
  success: (title: string, description?: string) =>
    toast.success(title, { description }),
  info: (title: string, description?: string) =>
    toast.info(title, { description }),
  warning: (title: string, description?: string) =>
    toast.warning(title, { description }),
  error: (title: string, description?: string) =>
    toast.error(title, { description, duration: 8000 }),
  undo: (
    title: string,
    onUndo: () => void,
    labels: Partial<InlineAlertLabels> = {}
  ) =>
    toast(title, {
      duration: 6000,
      action: {
        label: labels.undo ?? INLINE_ALERT_LABELS.undo,
        onClick: onUndo,
      },
    }),
  retry: (
    title: string,
    onRetry: () => void,
    description?: string,
    labels: Partial<InlineAlertLabels> = {}
  ) =>
    toast.error(title, {
      description,
      duration: 10000,
      action: {
        label: labels.retry ?? INLINE_ALERT_LABELS.retry,
        onClick: onRetry,
      },
    }),
  promise: <T,>(
    promise: Promise<T>,
    texts: {
      loading?: string
      success: string | ((value: T) => string)
      error: string | ((error: unknown) => string)
    }
  ) =>
    toast.promise(promise, {
      loading: texts.loading ?? INLINE_ALERT_LABELS.loading,
      success: texts.success,
      error: texts.error,
    }),
}
