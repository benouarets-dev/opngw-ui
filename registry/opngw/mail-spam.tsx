"use client"

import {
  BanIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  OctagonAlertIcon,
  PlusIcon,
  ShieldIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The spam filter's verdict on one message (e.g. from X-Spam-Status / the filter's report). */
export interface SpamVerdict {
  score: number
  /** At or above: spam. */
  threshold: number
  /** Rules that fired, with their score contribution. */
  rules: { name: string; score: number; description?: string }[]
  /** Classifier (Bayes) probability 0–1, if any. */
  bayes?: number
}

export interface MailSpamReportLabels {
  spam: string
  ham: string
  score: string
  why: string
  rule: string
  contribution: string
  bayes: string
  trainSpam: string
  trainHam: string
  trained: string
}

export const MAIL_SPAM_REPORT_LABELS: MailSpamReportLabels = {
  spam: "Spam",
  ham: "Not spam",
  score: "Spam score {score} of {threshold}",
  why: "Why is this spam?",
  rule: "Rule",
  contribution: "Score",
  bayes: "Classifier: {pct} % spam",
  trainSpam: "Report spam",
  trainHam: "Not spam",
  trained: "Thanks, the filter learns from this.",
}

/**
 * A message's spam score against the threshold as a meter, the rule hits behind it ("Why is
 * this spam?"), and buttons that train the filter as spam or ham. Fits `MailThread`'s
 * `renderMessageExtras` slot.
 */
export function MailSpamReport({
  verdict,
  onTrain,
  defaultOpen,
  labels: custom,
  className,
}: {
  verdict: SpamVerdict
  onTrain?: (as: "spam" | "ham") => void
  defaultOpen?: boolean
  labels?: Partial<MailSpamReportLabels>
  className?: string
}) {
  const labels = { ...MAIL_SPAM_REPORT_LABELS, ...custom }
  const [open, setOpen] = React.useState(!!defaultOpen)
  const [trained, setTrained] = React.useState(false)
  const spam = verdict.score >= verdict.threshold
  const max = Math.max(verdict.threshold * 2, verdict.score, 1)
  const id = React.useId()
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3 text-sm",
        spam ? "border-destructive/30 bg-destructive/5" : "bg-muted/30",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        {spam ? (
          <OctagonAlertIcon className="size-4 text-destructive" />
        ) : (
          <ShieldIcon className="size-4 text-muted-foreground" />
        )}
        <Badge variant={spam ? "destructive" : "secondary"}>
          {spam ? labels.spam : labels.ham}
        </Badge>
        <div className="flex min-w-40 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            {labels.score
              .replace("{score}", verdict.score.toFixed(1))
              .replace("{threshold}", verdict.threshold.toFixed(1))}
          </span>
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={verdict.score}
            aria-label={labels.score
              .replace("{score}", verdict.score.toFixed(1))
              .replace("{threshold}", verdict.threshold.toFixed(1))}
            className="relative h-1.5 rounded-full bg-muted"
          >
            <span
              className={cn(
                "absolute inset-y-0 left-0 rounded-full",
                spam
                  ? "bg-destructive"
                  : verdict.score > verdict.threshold * 0.6
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              )}
              style={{
                width: `${Math.max(0, Math.min(100, (verdict.score / max) * 100))}%`,
              }}
            />
            <span
              className="absolute -inset-y-1 w-0.5 bg-foreground/60"
              style={{ left: `${(verdict.threshold / max) * 100}%` }}
            />
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          {labels.why} <ChevronDownIcon className={cn(open && "rotate-180")} />
        </Button>
      </div>
      {open ? (
        <div id={id} className="flex flex-col gap-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1 font-medium">{labels.rule}</th>
                <th className="py-1 text-right font-medium">
                  {labels.contribution}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...verdict.rules]
                .sort((a, b) => b.score - a.score)
                .map((r) => (
                  <tr key={r.name} className="border-t">
                    <td className="py-1.5">
                      <span className="font-mono">{r.name}</span>
                      {r.description ? (
                        <span className="block text-muted-foreground">
                          {r.description}
                        </span>
                      ) : null}
                    </td>
                    <td
                      className={cn(
                        "py-1.5 text-right font-mono tabular-nums",
                        r.score > 0 ? "text-destructive" : "text-emerald-600"
                      )}
                    >
                      {r.score > 0 ? "+" : ""}
                      {r.score.toFixed(1)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {verdict.bayes !== undefined ? (
            <p className="text-xs text-muted-foreground">
              {labels.bayes.replace(
                "{pct}",
                String(Math.round(verdict.bayes * 100))
              )}
            </p>
          ) : null}
        </div>
      ) : null}
      {onTrain ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              onTrain("spam")
              setTrained(true)
            }}
          >
            <OctagonAlertIcon /> {labels.trainSpam}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              onTrain("ham")
              setTrained(true)
            }}
          >
            <CircleCheckIcon /> {labels.trainHam}
          </Button>
          <span aria-live="polite" className="text-xs text-muted-foreground">
            {trained ? labels.trained : ""}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export interface SpamListsLabels {
  title: string
  description: string
  allow: string
  block: string
  add: string
  placeholder: string
  remove: string
  empty: string
  invalid: string
}

export const SPAM_LISTS_LABELS: SpamListsLabels = {
  title: "Allowed and blocked senders",
  description:
    "Addresses or whole domains (@example.com). Allowed senders skip the spam filter; blocked ones go straight to Spam.",
  allow: "Allowed",
  block: "Blocked",
  add: "Add",
  placeholder: "name@example.com or @example.com",
  remove: "Remove {entry}",
  empty: "Nothing here yet.",
  invalid: "Enter an address or @domain.",
}

/** Allow and block lists of addresses and domains. */
export function SpamLists({
  allow,
  block,
  onChange,
  labels: custom,
  className,
}: {
  allow: string[]
  block: string[]
  onChange: (lists: { allow: string[]; block: string[] }) => void
  labels?: Partial<SpamListsLabels>
  className?: string
}) {
  const labels = { ...SPAM_LISTS_LABELS, ...custom }
  const [tab, setTab] = React.useState<"allow" | "block">("allow")
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState(false)
  const list = tab === "allow" ? allow : block
  const set = (next: string[]) =>
    onChange(tab === "allow" ? { allow: next, block } : { allow, block: next })
  return (
    <section
      className={cn("flex flex-col gap-3", className)}
      aria-label={labels.title}
    >
      <div>
        <h3 className="font-medium">{labels.title}</h3>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </div>
      <UnderlineTabs value={tab} onValueChange={setTab}>
        <UnderlineTabsList aria-label={labels.title}>
          {(["allow", "block"] as const).map((t) => (
            <UnderlineTabsTrigger
              key={t}
              value={t}
              count={(t === "allow" ? allow : block).length}
            >
              {t === "allow" ? (
                <CircleCheckIcon className="size-3.5" />
              ) : (
                <BanIcon className="size-3.5" />
              )}
              {labels[t]}
            </UnderlineTabsTrigger>
          ))}
        </UnderlineTabsList>
      </UnderlineTabs>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const v = value.trim().toLowerCase()
          if (!/^(@|[^\s@]+@)[^\s@]+\.[^\s@]+$/.test(v)) {
            setError(true)
            return
          }
          if (!list.includes(v)) set([...list, v])
          setValue("")
          setError(false)
        }}
      >
        <Input
          aria-label={labels[tab]}
          placeholder={labels.placeholder}
          value={value}
          aria-invalid={error || undefined}
          onChange={(e) => setValue(e.target.value)}
          className="h-8"
        />
        <Button type="submit" size="sm">
          <PlusIcon /> {labels.add}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {labels.invalid}
        </p>
      ) : null}
      <ul className="flex flex-wrap gap-1.5">
        {list.length === 0 ? (
          <li className="text-sm text-muted-foreground">{labels.empty}</li>
        ) : null}
        {list.map((entry) => (
          <li key={entry}>
            <Badge
              variant={tab === "block" ? "destructive" : "secondary"}
              className="gap-1 font-mono"
            >
              {entry}
              <button
                type="button"
                aria-label={labels.remove.replace("{entry}", entry)}
                onClick={() => set(list.filter((x) => x !== entry))}
              >
                <XIcon />
              </button>
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  )
}
