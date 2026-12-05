"use client"

import {
  CheckCircle2Icon,
  StarIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"
import * as React from "react"

import { formatDate, formatNumber } from "@/components/opngw/commerce-format"
import { DistributionBar } from "@/components/opngw/distribution-bar"
import { StatCard } from "@/components/opngw/stat-card"
import { TimeSeriesCard } from "@/components/opngw/time-series-card"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The answer of a survey. */
export interface SurveyAnswer {
  /** 1–5 for CSAT (thumbs: 1 or 5), 0–10 for NPS. */
  score: number
  comment?: string
}

/** The texts of the surveys and the report. */
export interface CsatNpsLabels {
  csatQuestion: string
  npsQuestion: string
  commentPrompt: string
  commentPlaceholder: string
  submit: string
  skip: string
  thanks: string
  thanksDescription: string
  notLikely: string
  veryLikely: string
  stars: (n: number) => string
  emoji: string[]
  thumbsUp: string
  thumbsDown: string
  csatScore: string
  npsScore: string
  responses: string
  responseRate: string
  trend: string
  distribution: string
  breakdown: string
  by: string
  comments: string
  all: string
  positive: string
  negative: string
  noComments: string
  showMore: (count: number) => string
  promoters: string
  passives: string
  detractors: string
  score: string
  group: string
  count: string
}

export const CSAT_NPS_LABELS: CsatNpsLabels = {
  csatQuestion: "How would you rate the support you received?",
  npsQuestion: "How likely are you to recommend us to a friend or colleague?",
  commentPrompt: "Anything you'd like to add?",
  commentPlaceholder: "Your comment (optional)",
  submit: "Send",
  skip: "Skip",
  thanks: "Thank you!",
  thanksDescription: "Your feedback helps us get better.",
  notLikely: "Not likely",
  veryLikely: "Very likely",
  stars: (n) => `${n} of 5 stars`,
  emoji: ["Very unhappy", "Unhappy", "Neutral", "Happy", "Very happy"],
  thumbsUp: "Good",
  thumbsDown: "Bad",
  csatScore: "CSAT",
  npsScore: "NPS",
  responses: "Responses",
  responseRate: "Response rate",
  trend: "Score over time",
  distribution: "Distribution",
  breakdown: "Breakdown",
  by: "By",
  comments: "Comments",
  all: "All",
  positive: "Positive",
  negative: "Negative",
  noComments: "No comments.",
  showMore: (count) => `Show ${count} more`,
  promoters: "Promoters",
  passives: "Passives",
  detractors: "Detractors",
  score: "Score",
  group: "Group",
  count: "Responses",
}

const EMOJI = ["😠", "🙁", "😐", "🙂", "😍"]

function Thanks({ labels }: { labels: CsatNpsLabels }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-1 py-4 text-center"
    >
      <CheckCircle2Icon aria-hidden className="size-8 text-success" />
      <p className="font-semibold">{labels.thanks}</p>
      <p className="text-sm text-muted-foreground">
        {labels.thanksDescription}
      </p>
    </div>
  )
}

function CommentStep({
  labels,
  onSubmit,
  onSkip,
}: {
  labels: CsatNpsLabels
  onSubmit: (comment?: string) => void
  onSkip?: () => void
}) {
  const [comment, setComment] = React.useState("")
  const id = React.useId()
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(comment.trim() || undefined)
      }}
    >
      <label className="text-sm font-medium" htmlFor={id}>
        {labels.commentPrompt}
      </label>
      <Textarea
        id={id}
        rows={3}
        value={comment}
        placeholder={labels.commentPlaceholder}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        {onSkip && (
          <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
            {labels.skip}
          </Button>
        )}
        <Button type="submit" size="sm">
          {labels.submit}
        </Button>
      </div>
    </form>
  )
}

/**
 * A CSAT survey: the question, then stars (1–5), five emoji faces or thumbs up/down, an optional
 * comment and a thank-you. `onSubmit` gets the score (thumbs: 1 or 5) and the comment; `comment:
 * false` submits on the first click. `bare` drops the card (inside a chat window).
 */
export function CsatSurvey({
  variant = "stars",
  question,
  comment = true,
  onSubmit,
  bare = false,
  labels: custom,
  className,
}: {
  variant?: "stars" | "emoji" | "thumbs"
  /** Replaces the default question. */
  question?: string
  comment?: boolean
  onSubmit?: (answer: SurveyAnswer) => void
  bare?: boolean
  labels?: Partial<CsatNpsLabels>
  className?: string
}) {
  const labels = { ...CSAT_NPS_LABELS, ...custom }
  const [score, setScore] = React.useState(0)
  const [hover, setHover] = React.useState(0)
  const qid = React.useId()
  const [done, setDone] = React.useState(false)
  const pick = (value: number) => {
    setScore(value)
    if (!comment) {
      setDone(true)
      onSubmit?.({ score: value })
    }
  }
  const finish = (text?: string) => {
    setDone(true)
    onSubmit?.({ score, comment: text })
  }
  const body = done ? (
    <Thanks labels={labels} />
  ) : (
    <div className="flex flex-col gap-4">
      <p id={qid} className="text-center font-medium text-balance">
        {question ?? labels.csatQuestion}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={qid}
        className="flex justify-center gap-1"
        onMouseLeave={() => setHover(0)}
      >
        {variant === "stars" &&
          [1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={score === n}
              aria-label={labels.stars(n)}
              onMouseEnter={() => setHover(n)}
              onClick={() => pick(n)}
              className="rounded-md p-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <StarIcon
                aria-hidden
                className={cn(
                  "size-8 transition-colors",
                  (hover || score) >= n
                    ? "fill-warning text-warning"
                    : "text-muted-foreground/40"
                )}
              />
            </button>
          ))}
        {variant === "emoji" &&
          EMOJI.map((e, i) => (
            <button
              key={e}
              type="button"
              role="radio"
              aria-checked={score === i + 1}
              aria-label={labels.emoji[i]}
              title={labels.emoji[i]}
              onClick={() => pick(i + 1)}
              className={cn(
                "rounded-full p-1.5 text-3xl grayscale-[60%] transition hover:scale-110 hover:grayscale-0 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                score === i + 1 && "scale-110 bg-primary/10 grayscale-0"
              )}
            >
              <span aria-hidden>{e}</span>
            </button>
          ))}
        {variant === "thumbs" &&
          (
            [
              [5, ThumbsUpIcon, labels.thumbsUp, "text-success"],
              [1, ThumbsDownIcon, labels.thumbsDown, "text-destructive"],
            ] as const
          ).map(([value, Icon, label, tone]) => (
            <Button
              key={value}
              type="button"
              role="radio"
              aria-checked={score === value}
              variant="outline"
              onClick={() => pick(value)}
              className={cn(
                score === value && "border-current bg-muted",
                score === value && tone
              )}
            >
              <Icon /> {label}
            </Button>
          ))}
      </div>
      {comment && score > 0 && (
        <CommentStep
          labels={labels}
          onSubmit={finish}
          onSkip={() => finish()}
        />
      )}
    </div>
  )
  return bare ? (
    <div data-slot="csat-survey" className={className}>
      {body}
    </div>
  ) : (
    <Card data-slot="csat-survey" className={cn("p-5", className)}>
      {body}
    </Card>
  )
}

/** NPS category of a 0–10 score. */
export function npsCategory(score: number) {
  return score >= 9 ? "promoter" : score >= 7 ? "passive" : "detractor"
}

/** The Net Promoter Score (−100…100) of scores. */
export function npsScore(scores: number[]) {
  if (scores.length === 0) return 0
  const p = scores.filter((s) => s >= 9).length
  const d = scores.filter((s) => s <= 6).length
  return Math.round(((p - d) / scores.length) * 100)
}

/** The CSAT (share of 4 and 5 among 1–5 scores, 0–100). */
export function csatScore(scores: number[]) {
  if (scores.length === 0) return 0
  return Math.round((scores.filter((s) => s >= 4).length / scores.length) * 100)
}

/**
 * An NPS survey: "How likely are you to recommend us?" with 0–10 buttons coloured by category
 * (detractor, passive, promoter), the scale's ends labelled, then a comment and a thank-you.
 */
export function NpsSurvey({
  question,
  comment = true,
  onSubmit,
  bare = false,
  labels: custom,
  className,
}: {
  question?: string
  comment?: boolean
  onSubmit?: (answer: SurveyAnswer) => void
  bare?: boolean
  labels?: Partial<CsatNpsLabels>
  className?: string
}) {
  const labels = { ...CSAT_NPS_LABELS, ...custom }
  const [score, setScore] = React.useState<number | null>(null)
  const qid = React.useId()
  const [done, setDone] = React.useState(false)
  const tone = (n: number) =>
    n >= 9
      ? "data-[on=true]:bg-success data-[on=true]:border-success"
      : n >= 7
        ? "data-[on=true]:bg-warning data-[on=true]:border-warning"
        : "data-[on=true]:bg-destructive data-[on=true]:border-destructive"
  const body = done ? (
    <Thanks labels={labels} />
  ) : (
    <div className="flex flex-col gap-4">
      <p id={qid} className="text-center font-medium text-balance">
        {question ?? labels.npsQuestion}
      </p>
      <div className="flex flex-col gap-1.5">
        <div
          role="radiogroup"
          aria-labelledby={qid}
          className="grid grid-cols-11 gap-1"
        >
          {Array.from({ length: 11 }, (_, n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={score === n}
              data-on={score === n}
              onClick={() => {
                setScore(n)
                if (!comment) {
                  setDone(true)
                  onSubmit?.({ score: n })
                }
              }}
              className={cn(
                "flex h-9 items-center justify-center rounded-md border text-sm tabular-nums transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-[on=true]:text-white",
                tone(n)
              )}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{labels.notLikely}</span>
          <span>{labels.veryLikely}</span>
        </div>
      </div>
      {comment && score !== null && (
        <CommentStep
          labels={labels}
          onSubmit={(c) => {
            setDone(true)
            onSubmit?.({ score, comment: c })
          }}
          onSkip={() => {
            setDone(true)
            onSubmit?.({ score })
          }}
        />
      )}
    </div>
  )
  return bare ? (
    <div data-slot="nps-survey" className={className}>
      {body}
    </div>
  ) : (
    <Card data-slot="nps-survey" className={cn("p-5", className)}>
      {body}
    </Card>
  )
}

/** One survey response for the report. */
export interface SurveyResponse {
  id: string
  score: number
  comment?: string
  author: string
  email: string
  /** ISO date. */
  at: string
  /** Group keys, e.g. `{ agent: "Ada", channel: "Chat" }`. */
  groups?: Record<string, string>
}

/**
 * The report of a CSAT or NPS survey: the score (CSAT % satisfied or NPS), responses and response
 * rate, the trend over time, the distribution (1–5 or detractors/passives/promoters), a breakdown
 * by a chosen group (agent, channel, …) and the comments filtered to positive or negative.
 */
export function SurveyReport({
  kind = "csat",
  responses,
  trend = [],
  sent,
  groupKeys = [],
  pageSize = 8,
  locale = "en-US",
  labels: custom,
  className,
}: {
  kind?: "csat" | "nps"
  responses: SurveyResponse[]
  /** The score per period, oldest first: `{ at: "Nov 1", score: 88 }`. */
  trend?: { at: string; score: number }[]
  /** Surveys sent, for the response rate. */
  sent?: number
  /** Keys of `groups` to break down by, e.g. `["agent", "channel"]`. */
  groupKeys?: string[]
  /** Comments shown before "Show more". */
  pageSize?: number
  locale?: string
  labels?: Partial<CsatNpsLabels>
  className?: string
}) {
  const labels = { ...CSAT_NPS_LABELS, ...custom }
  const [groupKey, setGroupKey] = React.useState(groupKeys[0] ?? "")
  const [filter, setFilter] = React.useState<"all" | "positive" | "negative">(
    "all"
  )
  const [shown, setShown] = React.useState(pageSize)
  const scoreOf = (list: SurveyResponse[]) =>
    kind === "nps"
      ? npsScore(list.map((r) => r.score))
      : csatScore(list.map((r) => r.score))
  const score = scoreOf(responses)
  const positive = (s: number) => (kind === "nps" ? s >= 9 : s >= 4)
  const negative = (s: number) => (kind === "nps" ? s <= 6 : s <= 2)
  const segments =
    kind === "nps"
      ? [
          {
            key: "d",
            label: labels.detractors,
            value: responses.filter((r) => r.score <= 6).length,
            color: "var(--destructive)",
          },
          {
            key: "p",
            label: labels.passives,
            value: responses.filter((r) => r.score >= 7 && r.score <= 8).length,
            color: "var(--warning)",
          },
          {
            key: "pr",
            label: labels.promoters,
            value: responses.filter((r) => r.score >= 9).length,
            color: "var(--success)",
          },
        ]
      : [1, 2, 3, 4, 5].map((n) => ({
          key: String(n),
          label: labels.stars(n),
          value: responses.filter((r) => r.score === n).length,
          color: `var(--chart-${n})`,
        }))
  const groups = new Map<string, SurveyResponse[]>()
  for (const r of responses) {
    const g = r.groups?.[groupKey]
    if (g) groups.set(g, [...(groups.get(g) ?? []), r])
  }
  const comments = responses
    .filter((r) => r.comment)
    .filter((r) =>
      filter === "all"
        ? true
        : filter === "positive"
          ? positive(r.score)
          : negative(r.score)
    )
    .sort((a, b) => b.at.localeCompare(a.at))
  const name = kind === "nps" ? labels.npsScore : labels.csatScore
  return (
    <div
      data-slot="survey-report"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={name}
          value={
            kind === "nps"
              ? formatNumber(score, locale, { signDisplay: "exceptZero" })
              : `${score}%`
          }
          points={trend.map((t) => t.score)}
        />
        <StatCard
          label={labels.responses}
          value={formatNumber(responses.length, locale)}
        />
        {sent !== undefined && (
          <StatCard
            label={labels.responseRate}
            value={formatNumber(responses.length / Math.max(1, sent), locale, {
              style: "percent",
            })}
          />
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {trend.length > 0 && (
          <TimeSeriesCard
            title={labels.trend}
            data={trend}
            series={[{ key: "score", label: name }]}
            kind="line"
            stacked={false}
            chartClassName="h-48 w-full"
          />
        )}
        <Card className="gap-4 p-5">
          <h3 className="text-sm font-semibold">{labels.distribution}</h3>
          <DistributionBar segments={segments} label={labels.distribution} />
          {groupKeys.length > 0 && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{labels.breakdown}</h3>
                <NativeSelect
                  size="sm"
                  aria-label={labels.by}
                  value={groupKey}
                  onChange={(e) => setGroupKey(e.target.value)}
                >
                  {groupKeys.map((k) => (
                    <NativeSelectOption key={k} value={k}>
                      {labels.by} {k}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="py-1 font-medium">{labels.group}</th>
                    <th className="py-1 text-right font-medium">
                      {labels.count}
                    </th>
                    <th className="py-1 text-right font-medium">
                      {labels.score}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...groups.entries()]
                    .sort((a, b) => scoreOf(b[1]) - scoreOf(a[1]))
                    .map(([g, list]) => {
                      const s = scoreOf(list)
                      return (
                        <tr key={g} className="border-t">
                          <td className="py-1.5">{g}</td>
                          <td className="py-1.5 text-right tabular-nums">
                            {list.length}
                          </td>
                          <td className="py-1.5 text-right">
                            <span className="inline-flex items-center gap-2">
                              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                                <span
                                  className="block h-full rounded-full bg-[var(--chart-1)]"
                                  style={{
                                    width: `${kind === "nps" ? (s + 100) / 2 : s}%`,
                                  }}
                                />
                              </span>
                              <span className="w-10 tabular-nums">
                                {kind === "nps" ? s : `${s}%`}
                              </span>
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </>
          )}
        </Card>
      </div>
      <Card className="gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">{labels.comments}</h3>
          <div role="group" aria-label={labels.comments} className="flex gap-1">
            {(["all", "positive", "negative"] as const).map((f) => (
              <Button
                key={f}
                size="xs"
                variant={filter === f ? "secondary" : "ghost"}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {labels[f]}
              </Button>
            ))}
          </div>
        </div>
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{labels.noComments}</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {comments.slice(0, shown).map((r) => (
              <li key={r.id} className="flex gap-3 py-3">
                <UserAvatar
                  name={r.author}
                  email={r.email}
                  className="size-7"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-medium">{r.author}</span>
                    <span
                      className={cn(
                        "rounded px-1.5 text-xs font-medium tabular-nums",
                        positive(r.score)
                          ? "bg-success/15 text-success"
                          : negative(r.score)
                            ? "bg-destructive/10 text-destructive"
                            : "bg-warning/15 text-warning"
                      )}
                    >
                      {kind === "nps" ? r.score : `${r.score}/5`}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(r.at, locale)}
                      {r.groups &&
                        Object.values(r.groups).length > 0 &&
                        ` · ${Object.values(r.groups).join(" · ")}`}
                    </span>
                  </p>
                  <p className="text-sm">{r.comment}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {comments.length > shown && (
          <Button
            variant="ghost"
            size="sm"
            className="self-center"
            onClick={() => setShown((n) => n + pageSize)}
          >
            {labels.showMore(Math.min(pageSize, comments.length - shown))}
          </Button>
        )}
      </Card>
    </div>
  )
}
