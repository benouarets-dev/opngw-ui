import {
  CircleAlertIcon,
  InboxIcon,
  LockIcon,
  type LucideIcon,
  SearchXIcon,
  SparklesIcon,
  WifiOffIcon,
} from "lucide-react"

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { cn } from "@/lib/utils"

/** The kind of empty state; picks the default icon and accent. */
export type EmptyStateVariant =
  "default" | "first-use" | "no-results" | "error" | "permission" | "offline"

const ICONS: Record<EmptyStateVariant, LucideIcon> = {
  default: InboxIcon,
  "first-use": SparklesIcon,
  "no-results": SearchXIcon,
  error: CircleAlertIcon,
  permission: LockIcon,
  offline: WifiOffIcon,
}

const ACCENT: Partial<Record<EmptyStateVariant, string>> = {
  "first-use": "bg-primary/10 text-primary",
  error: "bg-destructive/10 text-destructive",
  permission: "bg-warning/15 text-warning",
}

/**
 * Nothing here yet or no results: icon, title, hint and the action that changes it, in a dashed
 * frame. `variant` picks a fitting icon and accent (first use, no results, error, permission
 * denied, offline); `illustration` replaces the icon with any picture (an SVG, an image);
 * `size="sm"` is a dense version for panels and table bodies; `bordered={false}` drops the frame.
 */
export function EmptyState({
  title,
  description,
  icon,
  variant = "default",
  illustration,
  size = "default",
  bordered = true,
  className,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  icon?: LucideIcon
  variant?: EmptyStateVariant
  /** Shown instead of the icon. */
  illustration?: React.ReactNode
  size?: "sm" | "default" | "lg"
  bordered?: boolean
  className?: string
  children?: React.ReactNode
}) {
  const Icon = icon ?? ICONS[variant]
  return (
    <Empty
      data-slot="empty-state"
      data-variant={variant}
      role={variant === "error" ? "alert" : undefined}
      className={cn(
        bordered && "border border-dashed",
        size === "sm" && "gap-3 p-4 md:p-6",
        size === "lg" && "min-h-96",
        className
      )}
    >
      <EmptyHeader>
        {illustration ? (
          <div aria-hidden className="mb-2 flex justify-center">
            {illustration}
          </div>
        ) : (
          <EmptyMedia variant="icon" className={ACCENT[variant]}>
            <Icon />
          </EmptyMedia>
        )}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
