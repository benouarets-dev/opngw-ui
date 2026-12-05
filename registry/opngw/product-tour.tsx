"use client"

import { XIcon } from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Where the step's card sits relative to its target. */
export type TourPlacement = "top" | "bottom" | "left" | "right" | "center"

/** One step of a product tour. */
export interface TourStep {
  /** Stable id of the step. */
  id: string
  /** A CSS selector of the element to spotlight; without it the card is centred. */
  target?: string
  /** Heading of the card. */
  title: string
  /** Text of the card. */
  body: React.ReactNode
  /** Side of the target the card sits on; flipped when there is no room. Defaults to `bottom`. */
  placement?: TourPlacement
  /** Extra room around the spotlight, in pixels. */
  padding?: number
}

/** The texts of the product tour. */
export interface ProductTourLabels {
  /** Primary button on all steps but the last. */
  next: string
  /** Goes one step back. */
  back: string
  /** Primary button on the last step. */
  done: string
  /** Ends the tour from the first step. */
  skip: string
  /** Accessible name of the close button. */
  close: string
  /** `{n}`, `{total}`. */
  progress: string
  /** Screen-reader hint on the card. */
  keyboard: string
}

export const PRODUCT_TOUR_LABELS: ProductTourLabels = {
  next: "Next",
  back: "Back",
  done: "Done",
  skip: "Skip tour",
  close: "Close the tour",
  progress: "{n} of {total}",
  keyboard: "Use the arrow keys to move between steps and Escape to close.",
}

const CARD_W = 320

const subscribeNothing = () => () => {}

/** `true` on the client after hydration, `false` on the server (no effect needed). */
function useMounted() {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Smooth scrolling unless the user asked for reduced motion. */
function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth"
}
const GAP = 12

type Rect = { top: number; left: number; width: number; height: number }

/** Card position for a placement, kept inside the viewport. */
function place(
  rect: Rect | null,
  placement: TourPlacement,
  card: { w: number; h: number }
) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(card.w, vw - 16)
  if (!rect || placement === "center")
    return { top: (vh - card.h) / 2, left: (vw - w) / 2, w, side: "center" }
  let side = placement
  // Flip to the side with room.
  if (side === "bottom" && rect.top + rect.height + GAP + card.h > vh)
    side = "top"
  else if (side === "top" && rect.top - GAP - card.h < 0) side = "bottom"
  else if (side === "right" && rect.left + rect.width + GAP + w > vw)
    side = vw < 640 ? "bottom" : "left"
  else if (side === "left" && rect.left - GAP - w < 0)
    side = vw < 640 ? "bottom" : "right"
  let top = 0
  let left = 0
  if (side === "bottom" || side === "top") {
    top =
      side === "bottom" ? rect.top + rect.height + GAP : rect.top - GAP - card.h
    left = rect.left + rect.width / 2 - w / 2
  } else {
    top = rect.top + rect.height / 2 - card.h / 2
    left = side === "right" ? rect.left + rect.width + GAP : rect.left - GAP - w
  }
  return {
    top: Math.max(8, Math.min(vh - card.h - 8, top)),
    left: Math.max(8, Math.min(vw - w - 8, left)),
    w,
    side,
  }
}

/**
 * A guided product tour with coach marks: the page dims, the current step's target is cut out as a
 * spotlight, and a card next to it (top, bottom, left, right or centred; flipped when there is no
 * room) shows the step with Back / Next and a progress count. Keyboard: → / Enter next, ← back,
 * Esc closes; focus moves to the card on every step, Tab stays inside the card, and focus returns to
 * the element that had it when the tour closes. Targets are CSS selectors, scrolled into view
 * and re-measured on scroll and resize (ref callbacks, no effects). Controlled with `open`,
 * `step` and their callbacks; `onFinish` runs after the last step.
 */
export function ProductTour({
  steps,
  open,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onFinish,
  spotlight = true,
  labels: custom,
  className,
}: {
  /** The steps in order. */
  steps: TourStep[]
  /** Whether the tour is shown. */
  open: boolean
  /** Called with `false` on Esc, close, skip and after the last step. */
  onOpenChange: (open: boolean) => void
  /** The current step (controlled), 0-based. */
  step?: number
  /** The first step when uncontrolled. */
  defaultStep?: number
  /** Called with the new step index. */
  onStepChange?: (step: number) => void
  /** Called after "Done" on the last step (e.g. to store that the tour was seen). */
  onFinish?: () => void
  /** Dim the page around the target; `false` shows only a ring (coach mark). */
  spotlight?: boolean
  /** Texts; defaults to `PRODUCT_TOUR_LABELS`. */
  labels?: Partial<ProductTourLabels>
  /** Classes for the step card. */
  className?: string
}) {
  const labels = { ...PRODUCT_TOUR_LABELS, ...custom }
  const [stepState, setStepState] = React.useState(defaultStep)
  const index = Math.min(stepProp ?? stepState, steps.length - 1)
  const step = steps[index]
  const [rect, setRect] = React.useState<Rect | null>(null)
  const [card, setCard] = React.useState({ w: CARD_W, h: 180 })
  const titleId = React.useId()
  const mounted = useMounted()

  // Remembers the focused element when the tour opens and gives focus back when it closes. This
  // node comes before the card, so its ref runs before the card takes focus.
  const returnFocus = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const previous = document.activeElement as HTMLElement | null
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  const go = React.useCallback(
    (n: number) => {
      if (n >= steps.length) {
        onFinish?.()
        onOpenChange(false)
        return
      }
      if (n < 0) return
      setStepState(n)
      onStepChange?.(n)
    },
    [steps.length, onFinish, onOpenChange, onStepChange]
  )

  // Measures the target while the layer is mounted; keys and scroll/resize listeners live here.
  const layer = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const target = step?.target
        ? document.querySelector<HTMLElement>(step.target)
        : null
      const pad = step?.padding ?? 6
      const measure = () => {
        if (!target) return setRect(null)
        const r = target.getBoundingClientRect()
        setRect({
          top: r.top - pad,
          left: r.left - pad,
          width: r.width + pad * 2,
          height: r.height + pad * 2,
        })
      }
      target?.scrollIntoView({ block: "center", behavior: scrollBehavior() })
      measure()
      const frame = requestAnimationFrame(measure)
      const later = setTimeout(measure, 350)
      const onKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented) return
        if (event.key === "Escape") onOpenChange(false)
        else if (event.key === "ArrowRight") go(index + 1)
        else if (event.key === "ArrowLeft") go(index - 1)
      }
      window.addEventListener("resize", measure)
      window.addEventListener("scroll", measure, true)
      document.addEventListener("keydown", onKey)
      return () => {
        cancelAnimationFrame(frame)
        clearTimeout(later)
        window.removeEventListener("resize", measure)
        window.removeEventListener("scroll", measure, true)
        document.removeEventListener("keydown", onKey)
      }
    },
    [step, index, go, onOpenChange]
  )

  // Measures the card and takes focus on every step.
  const cardRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      const r = node.getBoundingClientRect()
      setCard((c) =>
        Math.abs(c.h - r.height) > 1 ? { w: CARD_W, h: r.height } : c
      )
      node.focus({ preventScroll: true })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index]
  )

  if (!open || !step || !mounted) return null
  const pos = place(
    rect,
    step.target ? (step.placement ?? "bottom") : "center",
    card
  )
  const last = index === steps.length - 1
  return createPortal(
    <div ref={layer} data-slot="product-tour" className="fixed inset-0 z-[60]">
      {/* Click outside the card does nothing, so a stray click does not lose the tour. */}
      <div ref={returnFocus} className="absolute inset-0" aria-hidden />
      {rect ? (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute rounded-lg ring-2 ring-primary transition-all duration-200 motion-reduce:transition-none",
            spotlight && "shadow-[0_0_0_9999px_rgb(0_0_0/0.55)]"
          )}
          style={rect}
        />
      ) : (
        spotlight && (
          <div aria-hidden className="absolute inset-0 bg-black/55" />
        )
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-body`}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.target === event.currentTarget)
            go(index + 1)
          // Keeps Tab inside the card while the tour is open.
          if (event.key === "Tab") {
            const items = [
              ...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE),
            ]
            if (items.length === 0) return event.preventDefault()
            const first = items[0]
            const lastItem = items[items.length - 1]
            const active = document.activeElement
            if (
              event.shiftKey &&
              (active === first || active === event.currentTarget)
            ) {
              event.preventDefault()
              lastItem.focus()
            } else if (!event.shiftKey && active === lastItem) {
              event.preventDefault()
              first.focus()
            }
          }
        }}
        className={cn(
          "absolute flex flex-col gap-3 rounded-xl border bg-popover p-4 text-popover-foreground shadow-xl transition-[top,left] duration-200 outline-none motion-reduce:transition-none",
          className
        )}
        style={{ top: pos.top, left: pos.left, width: pos.w }}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 id={titleId} className="leading-snug font-semibold">
            {step.title}
          </h2>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={labels.close}
            onClick={() => onOpenChange(false)}
          >
            <XIcon />
          </Button>
        </div>
        <div id={`${titleId}-body`} className="text-sm text-muted-foreground">
          {step.body}
          <span className="sr-only"> {labels.keyboard}</span>
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1" aria-hidden>
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  "size-1.5 rounded-full",
                  i === index ? "bg-primary" : "bg-muted-foreground/30"
                )}
              />
            ))}
          </div>
          <span className="sr-only">
            {labels.progress
              .replace("{n}", String(index + 1))
              .replace("{total}", String(steps.length))}
          </span>
          <div className="flex items-center gap-1.5">
            {index === 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                {labels.skip}
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => go(index - 1)}>
                {labels.back}
              </Button>
            )}
            <Button size="sm" onClick={() => go(index + 1)}>
              {last ? labels.done : labels.next}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
