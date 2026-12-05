"use client"

import {
  CameraIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  MessageSquareHeartIcon,
  StarIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The scale of the rating. */
export type FeedbackScale = "stars" | "emoji" | "thumbs" | "nps"

/** What the widget sends. */
export interface FeedbackValue {
  /** The rating (stars 1–5, emoji 1–5, thumbs 0/1, NPS 0–10), or `null` for none. */
  rating: number | null
  /** The text. */
  message: string
  /** The screenshot as returned by `onCapture` (e.g. a data URL). */
  screenshot?: string
}

/** The texts of the feedback widget. */
export interface FeedbackWidgetLabels {
  /** The popover's trigger button. */
  trigger: string
  /** Default heading. */
  title: string
  /** Accessible name of the rating group. */
  rating: string
  /** Accessible name of the text box. */
  message: string
  /** Placeholder of the text box. */
  placeholder: string
  /** The screenshot button and image alt text. */
  screenshot: string
  /** Accessible name of the remove-screenshot button. */
  removeScreenshot: string
  /** Send button. */
  submit: string
  /** Note after sending. */
  thanks: string
  /** Names of the five faces, worst first. */
  emoji: [string, string, string, string, string]
  /** Thumbs down, thumbs up. */
  thumbs: [string, string]
  /** Under NPS 0. */
  npsLow: string
  /** Under NPS 10. */
  npsHigh: string
  /** `{n}` of `{max}`. */
  star: string
  /** Shown when `onSubmit` throws. */
  error?: string
}

export const FEEDBACK_WIDGET_LABELS: FeedbackWidgetLabels = {
  trigger: "Feedback",
  title: "How is your experience?",
  rating: "Rating",
  message: "Tell us more",
  placeholder: "What works, what doesn't?",
  screenshot: "Attach a screenshot",
  removeScreenshot: "Remove the screenshot",
  submit: "Send feedback",
  thanks: "Thank you! Your feedback helps us improve.",
  emoji: ["Terrible", "Bad", "Okay", "Good", "Great"],
  thumbs: ["Not helpful", "Helpful"],
  npsLow: "Not likely",
  npsHigh: "Very likely",
  star: "{n} of {max} stars",
  error: "Your feedback was not sent. Please try again.",
}

const FACES = ["😞", "🙁", "😐", "🙂", "😍"]

/** Arrow keys move the choice within a radio group, like native radios. */
function radioKeys(event: React.KeyboardEvent<HTMLElement>) {
  const step =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0
  if (!step) return
  const radios = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]"),
  ]
  const at = radios.indexOf(document.activeElement as HTMLButtonElement)
  const next = radios[(at + step + radios.length) % radios.length]
  if (!next) return
  event.preventDefault()
  next.focus()
  next.click()
}

/** The rating buttons of one scale. */
function RatingInput({
  scale,
  value,
  onChange,
  labels,
}: {
  scale: FeedbackScale
  value: number | null
  onChange: (value: number) => void
  labels: FeedbackWidgetLabels
}) {
  const base =
    "flex items-center justify-center rounded-md border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring hover:bg-muted"
  if (scale === "thumbs")
    return (
      <div
        role="radiogroup"
        aria-label={labels.rating}
        onKeyDown={radioKeys}
        className="flex gap-2"
      >
        {[0, 1].map((v) => {
          const Icon = v ? ThumbsUpIcon : ThumbsDownIcon
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={value === v}
              tabIndex={value === v || (value === null && v === 0) ? 0 : -1}
              onClick={() => onChange(v)}
              className={cn(
                base,
                "h-9 flex-1 gap-2 text-sm",
                value === v && "border-primary bg-primary/10 text-primary"
              )}
            >
              <Icon className="size-4" aria-hidden />
              {labels.thumbs[v]}
            </button>
          )
        })}
      </div>
    )
  if (scale === "nps")
    return (
      <div className="flex flex-col gap-1">
        <div
          role="radiogroup"
          aria-label={labels.rating}
          onKeyDown={radioKeys}
          className="grid grid-cols-11 gap-1"
        >
          {Array.from({ length: 11 }, (_, v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={value === v}
              tabIndex={value === v || (value === null && v === 0) ? 0 : -1}
              onClick={() => onChange(v)}
              className={cn(
                base,
                "h-8 text-xs tabular-nums",
                value === v &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{labels.npsLow}</span>
          <span>{labels.npsHigh}</span>
        </div>
      </div>
    )
  if (scale === "emoji")
    return (
      <div
        role="radiogroup"
        aria-label={labels.rating}
        onKeyDown={radioKeys}
        className="flex gap-2"
      >
        {FACES.map((face, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i + 1}
            tabIndex={value === i + 1 || (value === null && i === 0) ? 0 : -1}
            aria-label={labels.emoji[i]}
            title={labels.emoji[i]}
            onClick={() => onChange(i + 1)}
            className={cn(
              base,
              "size-10 text-xl grayscale-[0.6]",
              value === i + 1 &&
                "scale-110 border-primary bg-primary/10 grayscale-0"
            )}
          >
            {face}
          </button>
        ))}
      </div>
    )
  return (
    <div
      role="radiogroup"
      aria-label={labels.rating}
      onKeyDown={radioKeys}
      className="flex gap-1"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          tabIndex={value === n || (value === null && n === 1) ? 0 : -1}
          aria-label={labels.star
            .replace("{n}", String(n))
            .replace("{max}", "5")}
          onClick={() => onChange(n)}
          className="rounded-sm p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StarIcon
            aria-hidden
            className={cn(
              "size-6",
              value !== null && n <= value
                ? "fill-warning text-warning"
                : "text-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  )
}

/** The form: rating, text, screenshot slot and send. */
function FeedbackForm({
  scale,
  requireRating,
  onCapture,
  onSubmit,
  labels,
}: {
  scale: FeedbackScale
  requireRating: boolean
  onCapture?: () => Promise<string | null> | string | null
  onSubmit: (value: FeedbackValue) => void | Promise<void>
  labels: FeedbackWidgetLabels
}) {
  const [rating, setRating] = React.useState<number | null>(null)
  const [message, setMessage] = React.useState("")
  const [screenshot, setScreenshot] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const id = React.useId()
  if (sent)
    return (
      <p
        role="status"
        className="flex flex-col items-center gap-2 py-4 text-center text-sm"
      >
        <CircleCheckIcon className="size-5 text-success" aria-hidden />
        {labels.thanks}
      </p>
    )
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault()
        setPending(true)
        setFailed(false)
        try {
          await onSubmit({
            rating,
            message,
            screenshot: screenshot ?? undefined,
          })
          setSent(true)
        } catch {
          setFailed(true)
        } finally {
          setPending(false)
        }
      }}
    >
      <RatingInput
        scale={scale}
        value={rating}
        onChange={setRating}
        labels={labels}
      />
      <label htmlFor={id} className="sr-only">
        {labels.message}
      </label>
      <Textarea
        id={id}
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={labels.placeholder}
      />
      {onCapture && (
        <div className="flex items-center gap-2">
          {screenshot ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshot}
                alt={labels.screenshot}
                className="h-14 w-24 rounded-md border object-cover"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                aria-label={labels.removeScreenshot}
                onClick={() => setScreenshot(null)}
                className="absolute -top-2 -right-2 rounded-full"
              >
                <XIcon />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => setScreenshot(await onCapture())}
            >
              <CameraIcon data-icon="inline-start" />
              {labels.screenshot}
            </Button>
          )}
        </div>
      )}
      {failed && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-destructive"
        >
          <CircleAlertIcon className="size-3.5 shrink-0" aria-hidden />
          {labels.error}
        </p>
      )}
      <Button
        type="submit"
        disabled={
          pending ||
          (requireRating && rating === null) ||
          (!message && rating === null)
        }
      >
        {labels.submit}
      </Button>
    </form>
  )
}

/**
 * A feedback widget: a rating (stars, emoji faces, thumbs or a 0–10 NPS scale), a text field and
 * an optional screenshot slot (`onCapture` returns an image URL, e.g. from a canvas capture or an
 * upload), then a thank-you note. `variant="inline"` is a card in the page; `variant="popover"` a
 * "Feedback" button that opens the form. `onSubmit` receives `{ rating, message, screenshot }`.
 */
export function FeedbackWidget({
  scale = "emoji",
  variant = "inline",
  title,
  requireRating = false,
  onCapture,
  onSubmit,
  labels: custom,
  className,
}: {
  /** The rating scale. */
  scale?: FeedbackScale
  /** A card in the page, or a button that opens the form in a popover. */
  variant?: "inline" | "popover"
  /** Heading; defaults to `labels.title`. */
  title?: React.ReactNode
  /** Blocks sending without a rating. */
  requireRating?: boolean
  /** Adds the screenshot button; returns an image URL or `null`. */
  onCapture?: () => Promise<string | null> | string | null
  /** Receives the feedback; may be async. Throwing shows `labels.error`. */
  onSubmit: (value: FeedbackValue) => void | Promise<void>
  /** Texts; defaults to `FEEDBACK_WIDGET_LABELS`. */
  labels?: Partial<FeedbackWidgetLabels>
  /** Classes for the card, or for the trigger in the popover variant. */
  className?: string
}) {
  const labels = { ...FEEDBACK_WIDGET_LABELS, ...custom }
  const form = (
    <FeedbackForm
      scale={scale}
      requireRating={requireRating}
      onCapture={onCapture}
      onSubmit={onSubmit}
      labels={labels}
    />
  )
  if (variant === "popover")
    return (
      <Popover>
        <PopoverTrigger
          render={<Button variant="outline" size="sm" className={className} />}
        >
          <MessageSquareHeartIcon data-icon="inline-start" />
          {labels.trigger}
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 gap-3 p-4">
          <p className="text-sm font-semibold">{title ?? labels.title}</p>
          {form}
        </PopoverContent>
      </Popover>
    )
  return (
    <section
      data-slot="feedback-widget"
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-4",
        className
      )}
    >
      <h2 className="text-sm font-semibold">{title ?? labels.title}</h2>
      {form}
    </section>
  )
}
