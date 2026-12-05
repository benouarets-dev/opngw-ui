import { cn } from "@/lib/utils"

/** The state of a live connection (a WebSocket). */
export type LiveState = "connected" | "connecting" | "offline"

export const LIVE_INDICATOR_LABELS: Record<LiveState, string> = {
  connected: "Live",
  connecting: "Connecting…",
  offline: "Offline",
}

/**
 * Whether a page receives live updates: a pulsing green dot while connected, amber while
 * connecting, grey when offline. The connection itself is the application's (pass its state).
 */
export function LiveIndicator({
  state,
  labels: custom,
  className,
}: {
  state: LiveState
  labels?: Partial<Record<LiveState, string>>
  className?: string
}) {
  const labels = { ...LIVE_INDICATOR_LABELS, ...custom }
  return (
    <span
      role="status"
      data-slot="live-indicator"
      data-state={state}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground",
        className
      )}
    >
      <span className="relative flex size-2">
        {state === "connected" && (
          <span
            aria-hidden
            className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none"
          />
        )}
        <span
          aria-hidden
          className={cn(
            "relative inline-flex size-2 rounded-full",
            state === "connected" && "bg-success",
            state === "connecting" &&
              "animate-pulse bg-warning motion-reduce:animate-none",
            state === "offline" && "bg-muted-foreground/50"
          )}
        />
      </span>
      {labels[state]}
    </span>
  )
}
