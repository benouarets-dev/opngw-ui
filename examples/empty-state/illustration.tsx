import { EmptyState } from "@/components/opngw/empty-state"
import { Button } from "@/components/ui/button"

/** An illustration slot instead of the icon, large and without a frame. */
export default function EmptyStateIllustration() {
  return (
    <EmptyState
      size="lg"
      bordered={false}
      className="w-full"
      illustration={
        <svg viewBox="0 0 160 100" className="h-28 w-auto" fill="none">
          <rect
            x="20"
            y="20"
            width="120"
            height="70"
            rx="10"
            className="fill-muted stroke-border"
          />
          <rect
            x="34"
            y="36"
            width="60"
            height="8"
            rx="4"
            className="fill-[var(--chart-1)] opacity-60"
          />
          <rect
            x="34"
            y="52"
            width="92"
            height="6"
            rx="3"
            className="fill-border"
          />
          <rect
            x="34"
            y="64"
            width="76"
            height="6"
            rx="3"
            className="fill-border"
          />
          <circle
            cx="128"
            cy="22"
            r="14"
            className="fill-[var(--chart-3)] opacity-70"
          />
        </svg>
      }
      title="No databases yet"
      description="SQLite and PostgreSQL databases live next to your applications."
    >
      <Button>Create database</Button>
    </EmptyState>
  )
}
