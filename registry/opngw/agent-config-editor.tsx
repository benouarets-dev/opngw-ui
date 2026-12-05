"use client"

import { CheckIcon, ShieldAlertIcon } from "lucide-react"
import * as React from "react"

import { type AgentRef, formatCost } from "@/components/opngw/agent-avatar"
import { CronEditor } from "@/components/opngw/cron-editor"
import { MarkdownEditor } from "@/components/opngw/markdown-editor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** The configuration of one agent; the budget is per month in `currency` units. */
export interface AgentConfig {
  name: string
  role: string
  /** Markdown: who the agent is, what it does, how it works. */
  instructions: string
  model: string
  /** Ids of the enabled tools and skills. */
  tools: string[]
  /** Wake up on `schedule`; off means only tasks and chats start runs. */
  heartbeat: boolean
  /** A five-field cron expression in UTC. */
  schedule: string
  budget: number
  /** Stop the agent at the budget instead of only warning. */
  hardStop: boolean
  /** Who the agent reports to. */
  reportsTo?: string
  /** Who decides when the agent is stuck, over budget or asks for approval. */
  escalateTo?: string
}

/** A model to pick, with an optional note and price line. */
export interface AgentModelOption {
  id: string
  label: string
  /** "Best reasoning". */
  note?: string
  /** "$3 / $15 per 1M tokens". */
  price?: string
}

/** A tool or skill the agent may use. */
export interface AgentToolOption {
  id: string
  label: string
  description?: string
  /** Every call needs a human approval. */
  risky?: boolean
  /** "Code", "Communication": tools are listed under their group. */
  group?: string
}

/** The texts of the config editor. */
export interface AgentConfigEditorLabels {
  identity: string
  identityHint: string
  name: string
  role: string
  reportsTo: string
  nobody: string
  instructions: string
  instructionsHint: string
  model: string
  modelHint: string
  tools: string
  toolsHint: string
  /** Shown at tools that need approval. */
  risky: string
  /** `{n}` of `{total}` tools enabled. */
  toolsCount: string
  schedule: string
  scheduleHint: string
  heartbeat: string
  budget: string
  budgetHint: string
  monthlyBudget: string
  /** Under the budget: `{amount}`. */
  perDay: string
  hardStop: string
  hardStopHint: string
  escalation: string
  escalationHint: string
  escalateTo: string
  save: string
  saving: string
  saved: string
  reset: string
  unsaved: string
}

export const AGENT_CONFIG_EDITOR_LABELS: AgentConfigEditorLabels = {
  identity: "Identity",
  identityHint: "How the agent appears in the org chart and in tasks.",
  name: "Name",
  role: "Role",
  reportsTo: "Reports to",
  nobody: "Nobody",
  instructions: "Instructions",
  instructionsHint:
    "The agent reads these on every run. Markdown; keep goals, limits and tone here.",
  model: "Model",
  modelHint: "Larger models plan better and cost more per token.",
  tools: "Tools and skills",
  toolsHint: "What the agent may do. Marked tools ask a human first.",
  risky: "Asks for approval",
  toolsCount: "{n} of {total} enabled",
  schedule: "Heartbeat",
  scheduleHint: "When the agent wakes up on its own to check its work.",
  heartbeat: "Wake up on a schedule",
  budget: "Budget",
  budgetHint: "Spend per calendar month, across all runs.",
  monthlyBudget: "Monthly budget",
  perDay: "About {amount} per day",
  hardStop: "Stop at the limit",
  hardStopHint:
    "Pauses the agent when it reaches the budget instead of warning.",
  escalation: "Escalation",
  escalationHint: "Who decides when the agent is stuck or asks for approval.",
  escalateTo: "Escalate to",
  save: "Save changes",
  saving: "Saving…",
  saved: "Saved",
  reset: "Discard",
  unsaved: "Unsaved changes",
}

function Section({
  title,
  hint,
  id,
  children,
}: {
  title: string
  hint: string
  id: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-b py-6 first:pt-0 last:border-b-0 @3xl:grid-cols-[15rem_minmax(0,1fr)] @3xl:gap-8"
    >
      <div className="flex flex-col gap-1">
        <h3 id={id} className="text-sm font-semibold">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  )
}

/**
 * The settings of one agent as one form: name, role and manager, the instructions in a Markdown
 * editor, the model, tools and skills (risky ones marked as asking for approval), the
 * heartbeat schedule with the cron editor, the monthly budget with a hard stop, and the
 * escalation target. Save stays disabled until something changed; `onSave` gets the whole
 * configuration (a Server Action works). Sections stack in narrow containers.
 */
export function AgentConfigEditor({
  defaultValue,
  models,
  tools,
  people = [],
  onSave,
  currency = "USD",
  now,
  locale,
  labels: custom,
  className,
}: {
  /** The saved configuration. */
  defaultValue: AgentConfig
  models: AgentModelOption[]
  tools: AgentToolOption[]
  /** Managers and escalation targets: agents and humans. */
  people?: AgentRef[]
  /** Called with the configuration; the form shows "Saving…" until it settles. */
  onSave?: (config: AgentConfig) => void | Promise<void>
  /** ISO 4217 code of the budget. */
  currency?: string
  /** The reference time of the next heartbeats (ISO); fix it so server and browser agree. */
  now?: string
  /** For money and the schedule; defaults to "en-US". */
  locale?: string
  labels?: Partial<AgentConfigEditorLabels>
  className?: string
}) {
  const labels = { ...AGENT_CONFIG_EDITOR_LABELS, ...custom }
  const id = React.useId()
  const [saved, setSaved] = React.useState(defaultValue)
  const [config, setConfig] = React.useState(defaultValue)
  const [pending, startTransition] = React.useTransition()
  const [status, setStatus] = React.useState("")
  const dirty = JSON.stringify(saved) !== JSON.stringify(config)
  const set = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => {
    setStatus("")
    setConfig((c) => ({ ...c, [key]: value }))
  }
  const groups = [...new Set(tools.map((t) => t.group ?? ""))]
  const symbol =
    new Intl.NumberFormat(locale ?? "en-US", { style: "currency", currency })
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? currency

  return (
    <form
      data-slot="agent-config-editor"
      className={cn("@container flex min-w-0 flex-col", className)}
      onSubmit={(event) => {
        event.preventDefault()
        if (!dirty) return
        startTransition(async () => {
          await onSave?.(config)
          setSaved(config)
          setStatus(labels.saved)
        })
      }}
    >
      <Section
        id={`${id}-identity`}
        title={labels.identity}
        hint={labels.identityHint}
      >
        <div className="grid gap-4 @lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>{labels.name}</Label>
            <Input
              id={`${id}-name`}
              name="name"
              required
              value={config.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-role`}>{labels.role}</Label>
            <Input
              id={`${id}-role`}
              name="role"
              required
              value={config.role}
              onChange={(e) => set("role", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-reports`}>{labels.reportsTo}</Label>
            <NativeSelect
              id={`${id}-reports`}
              name="reportsTo"
              value={config.reportsTo ?? ""}
              onChange={(e) => set("reportsTo", e.target.value || undefined)}
              className="w-full"
            >
              <NativeSelectOption value="">{labels.nobody}</NativeSelectOption>
              {people.map((p) => (
                <NativeSelectOption key={p.id} value={p.id}>
                  {p.role ? `${p.name} · ${p.role}` : p.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
      </Section>

      <Section
        id={`${id}-instructions`}
        title={labels.instructions}
        hint={labels.instructionsHint}
      >
        <MarkdownEditor
          label={labels.instructions}
          name="instructions"
          value={config.instructions}
          onValueChange={(v) => set("instructions", v)}
          rows={12}
        />
      </Section>

      <Section id={`${id}-model`} title={labels.model} hint={labels.modelHint}>
        <RadioGroup
          name="model"
          value={config.model}
          onValueChange={(v) => set("model", String(v))}
          aria-labelledby={`${id}-model`}
          className="grid gap-2 @lg:grid-cols-2 @4xl:grid-cols-3"
        >
          {models.map((m) => (
            <Label
              key={m.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal transition-colors hover:bg-muted/50",
                config.model === m.id && "border-primary bg-primary/5"
              )}
            >
              <RadioGroupItem value={m.id} className="mt-0.5" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-sm font-medium">{m.label}</span>
                {m.note && (
                  <span className="text-xs text-muted-foreground">
                    {m.note}
                  </span>
                )}
                {m.price && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {m.price}
                  </span>
                )}
              </span>
            </Label>
          ))}
        </RadioGroup>
      </Section>

      <Section id={`${id}-tools`} title={labels.tools} hint={labels.toolsHint}>
        <p className="text-xs text-muted-foreground tabular-nums">
          {labels.toolsCount
            .replace("{n}", String(config.tools.length))
            .replace("{total}", String(tools.length))}
        </p>
        {groups.map((group) => (
          <fieldset key={group} className="flex flex-col gap-2">
            {group && (
              <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {group}
              </legend>
            )}
            <ul className="divide-y rounded-lg border">
              {tools
                .filter((t) => (t.group ?? "") === group)
                .map((t) => {
                  const on = config.tools.includes(t.id)
                  return (
                    <li
                      key={t.id}
                      className="flex items-start gap-3 px-3 py-2.5"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <Label
                          htmlFor={`${id}-tool-${t.id}`}
                          className="font-medium"
                        >
                          {t.label}
                        </Label>
                        {t.description && (
                          <p className="text-xs text-muted-foreground">
                            {t.description}
                          </p>
                        )}
                        {t.risky && (
                          <p className="inline-flex items-center gap-1 text-xs text-warning">
                            <ShieldAlertIcon aria-hidden className="size-3.5" />
                            {labels.risky}
                          </p>
                        )}
                      </div>
                      <Switch
                        id={`${id}-tool-${t.id}`}
                        name="tools"
                        value={t.id}
                        checked={on}
                        onCheckedChange={(checked) =>
                          set(
                            "tools",
                            checked
                              ? [...config.tools, t.id]
                              : config.tools.filter((x) => x !== t.id)
                          )
                        }
                        className="mt-0.5"
                      />
                    </li>
                  )
                })}
            </ul>
          </fieldset>
        ))}
      </Section>

      <Section
        id={`${id}-schedule`}
        title={labels.schedule}
        hint={labels.scheduleHint}
      >
        <div className="flex items-center gap-3">
          <Switch
            id={`${id}-heartbeat`}
            name="heartbeat"
            checked={config.heartbeat}
            onCheckedChange={(checked) => set("heartbeat", checked)}
          />
          <Label htmlFor={`${id}-heartbeat`}>{labels.heartbeat}</Label>
        </div>
        {config.heartbeat && (
          <CronEditor
            name="schedule"
            value={config.schedule}
            onValueChange={(v) => set("schedule", v)}
            now={now ? new Date(now) : undefined}
            locale={locale ?? "en-US"}
          />
        )}
      </Section>

      <Section
        id={`${id}-budget`}
        title={labels.budget}
        hint={labels.budgetHint}
      >
        <div className="flex max-w-xs flex-col gap-2">
          <Label htmlFor={`${id}-amount`}>{labels.monthlyBudget}</Label>
          <div className="relative">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
            >
              {symbol}
            </span>
            <Input
              id={`${id}-amount`}
              name="budget"
              type="number"
              inputMode="decimal"
              min={0}
              step={1}
              value={Number.isFinite(config.budget) ? config.budget : ""}
              onChange={(e) => set("budget", e.target.valueAsNumber)}
              aria-describedby={`${id}-amount-hint`}
              className="pl-8 tabular-nums"
            />
          </div>
          <p
            id={`${id}-amount-hint`}
            className="text-xs text-muted-foreground tabular-nums"
          >
            {labels.perDay.replace(
              "{amount}",
              formatCost(
                Number.isFinite(config.budget) ? config.budget / 30 : 0,
                currency,
                locale
              )
            )}
          </p>
        </div>
        <div className="flex items-start gap-3">
          <Switch
            id={`${id}-stop`}
            name="hardStop"
            checked={config.hardStop}
            onCheckedChange={(checked) => set("hardStop", checked)}
            aria-describedby={`${id}-stop-hint`}
            className="mt-0.5"
          />
          <div className="flex flex-col gap-0.5">
            <Label htmlFor={`${id}-stop`}>{labels.hardStop}</Label>
            <p id={`${id}-stop-hint`} className="text-xs text-muted-foreground">
              {labels.hardStopHint}
            </p>
          </div>
        </div>
      </Section>

      <Section
        id={`${id}-escalation`}
        title={labels.escalation}
        hint={labels.escalationHint}
      >
        <div className="flex max-w-sm flex-col gap-2">
          <Label htmlFor={`${id}-escalate`}>{labels.escalateTo}</Label>
          <NativeSelect
            id={`${id}-escalate`}
            name="escalateTo"
            value={config.escalateTo ?? ""}
            onChange={(e) => set("escalateTo", e.target.value || undefined)}
            className="w-full"
          >
            <NativeSelectOption value="">{labels.nobody}</NativeSelectOption>
            {people.map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {p.role ? `${p.name} · ${p.role}` : p.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur">
        <p
          role="status"
          className="mr-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          {dirty ? (
            <>
              <span aria-hidden className="size-1.5 rounded-full bg-warning" />
              {labels.unsaved}
            </>
          ) : status ? (
            <>
              <CheckIcon aria-hidden className="size-4 text-success" />
              {status}
            </>
          ) : null}
        </p>
        <Button
          type="button"
          variant="ghost"
          disabled={!dirty || pending}
          onClick={() => setConfig(saved)}
        >
          {labels.reset}
        </Button>
        <Button type="submit" disabled={!dirty || pending}>
          {pending ? labels.saving : labels.save}
        </Button>
      </div>
    </form>
  )
}
