import { cn } from "@/lib/utils"

/** The state of a live connection (a WebSocket). */
export type LiveState = "connected" | "connecting" | "offline"

export const LIVE_INDICATOR_LABELS: Record<LiveState, string> = {
  connected: "Live",
  connecting: "Connecting…",
  offline: "Offline",
}

/**
 * Whether a page receives live updates: a pulsing green dot while connected, a pulsing amber dot
 * while connecting, a hollow grey ring when offline, always with the state in words. The pulse
 * stops under `prefers-reduced-motion`. The connection itself is the application's (pass its
 * state); changes are announced politely.
 */
export function LiveIndicator({
  state,
  labels: custom,
  size = "default",
  className,
}: {
  /** The connection state. */
  state: LiveState
  /** Texts per state; see `LIVE_INDICATOR_LABELS`. */
  labels?: Partial<Record<LiveState, string>>
  /** `sm` drops the frame for toolbars and table headers. */
  size?: "default" | "sm"
  className?: string
}) {
  const labels = { ...LIVE_INDICATOR_LABELS, ...custom }
  return (
    <span
      role="status"
      data-slot="live-indicator"
      data-state={state}
      className={cn(
        "inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground",
        size === "default" && "rounded-full border px-2 py-0.5",
        className
      )}
    >
      <span aria-hidden className="relative flex size-2">
        {state === "connected" && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
        )}
        <span
          className={cn(
            "relative inline-flex size-2 rounded-full",
            state === "connected" && "bg-success",
            state === "connecting" &&
              "animate-pulse bg-warning motion-reduce:animate-none",
            state === "offline" && "border border-muted-foreground/70"
          )}
        />
      </span>
      {labels[state]}
    </span>
  )
}
