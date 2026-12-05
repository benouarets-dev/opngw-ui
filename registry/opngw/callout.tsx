import {
  CircleAlertIcon,
  InfoIcon,
  LightbulbIcon,
  MessageSquareWarningIcon,
  OctagonAlertIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/** The kinds of callout; `caution` is an alias of `danger` (GitHub's `> [!CAUTION]`). */
export type CalloutType =
  "note" | "tip" | "important" | "warning" | "danger" | "caution"

/** The default titles of the callout kinds. */
export interface CalloutLabels {
  note: string
  tip: string
  important: string
  warning: string
  danger: string
}

export const CALLOUT_LABELS: CalloutLabels = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  danger: "Danger",
}

const KINDS: Record<
  keyof CalloutLabels,
  { Icon: LucideIcon; className: string }
> = {
  note: { Icon: InfoIcon, className: "[&_[data-icon]]:text-info" },
  tip: { Icon: LightbulbIcon, className: "[&_[data-icon]]:text-success" },
  important: {
    Icon: MessageSquareWarningIcon,
    className: "[&_[data-icon]]:text-foreground",
  },
  warning: {
    Icon: CircleAlertIcon,
    className: "border-warning/40 [&_[data-icon]]:text-warning",
  },
  danger: {
    Icon: OctagonAlertIcon,
    className: "border-destructive/40 [&_[data-icon]]:text-destructive",
  },
}

/**
 * A highlighted aside in a docs article: note, tip, important, warning or danger, each with its
 * icon and color (GitHub's `> [!NOTE]` callouts map one to one). The title defaults to the kind's
 * label; `title={null}` hides it. Warnings and dangers are announced as `role="note"` asides, not
 * as alerts, since they are part of the page and not a live message.
 */
export function Callout({
  type = "note",
  title,
  icon,
  labels: custom,
  className,
  children,
}: {
  type?: CalloutType
  /** Replaces the kind's label; `null` hides the title line. */
  title?: React.ReactNode
  /** Replaces the kind's icon. */
  icon?: LucideIcon
  labels?: Partial<CalloutLabels>
  className?: string
  children?: React.ReactNode
}) {
  const labels = { ...CALLOUT_LABELS, ...custom }
  const kind = type === "caution" ? "danger" : type
  const { Icon: KindIcon, className: tone } = KINDS[kind] ?? KINDS.note
  const Icon = icon ?? KindIcon
  const heading = title === undefined ? labels[kind] : title
  return (
    <aside
      role="note"
      data-slot="callout"
      data-type={kind}
      className={cn(
        "flex gap-3 rounded-xl border bg-muted/40 px-4 py-3 text-sm dark:bg-muted/20",
        tone,
        className
      )}
    >
      <Icon data-icon="" aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {heading !== null && <p className="font-medium">{heading}</p>}
        <div className="leading-6 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&>*+*]:mt-3">
          {children}
        </div>
      </div>
    </aside>
  )
}
