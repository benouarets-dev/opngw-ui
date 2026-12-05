"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  FilterIcon,
  PlayIcon,
  PlusIcon,
  RepeatIcon,
  ScaleIcon,
  SparklesIcon,
  Trash2Icon,
  UserIcon,
  ZapIcon,
} from "lucide-react"
import * as React from "react"

import { makeIdFactory } from "@/components/opngw/commerce-format"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** A field a condition can test, with its operators and, for choices, its options. */
export interface ConditionField {
  key: string
  label: string
  operators: string[]
  /** Fixed choices; free text without. */
  options?: string[]
}

/** A field an action can set. */
export interface ActionField {
  key: string
  label: string
  options?: string[]
  placeholder?: string
}

/** One condition row. */
export interface RuleCondition {
  id: string
  field: string
  operator: string
  value: string
}

/** One action row. */
export interface RuleAction {
  id: string
  type: string
  value: string
}

/** A trigger or automation: when → conditions → actions. */
export interface AutomationRule {
  id: string
  name: string
  /** The event key, e.g. `ticket.created`. */
  trigger: string
  match: "all" | "any"
  conditions: RuleCondition[]
  actions: RuleAction[]
  enabled: boolean
  /** Runs in the last 7 days. */
  runs?: number
}

/** How new tickets find an agent. */
export type AssignmentMethod =
  "manual" | "roundRobin" | "loadBalanced" | "skills"

/** An agent as the assignment rules see it. */
export interface AssignableAgent {
  id: string
  name: string
  email: string
  skills: string[]
  /** Open tickets now. */
  load: number
  /** Most open tickets at once. */
  capacity: number
  available: boolean
}

/** The texts of the automation items. */
export interface SupportAutomationsLabels {
  name: string
  when: string
  if: string
  then: string
  all: string
  any: string
  matchPrefix: string
  matchSuffix: string
  addCondition: string
  addAction: string
  remove: string
  noConditions: string
  save: string
  test: string
  enabled: string
  runs: (count: number) => string
  moveUp: string
  moveDown: string
  triggers: Record<string, string>
  method: string
  methods: Record<AssignmentMethod, { title: string; description: string }>
  agents: string
  skills: string
  load: string
  available: string
  requiredSkills: string
  nextAgent: string
  simulate: string
  nobody: string
  onlyAvailable: string
  operators: Record<string, string>
}

export const SUPPORT_AUTOMATIONS_LABELS: SupportAutomationsLabels = {
  name: "Rule name",
  when: "When",
  if: "If",
  then: "Then",
  all: "all",
  any: "any",
  matchPrefix: "Match",
  matchSuffix: "of these conditions",
  addCondition: "Add condition",
  addAction: "Add action",
  remove: "Remove",
  noConditions: "Runs for every ticket.",
  save: "Save rule",
  test: "Test on last ticket",
  enabled: "Enabled",
  runs: (count) => `${count} runs in 7 days`,
  moveUp: "Move up",
  moveDown: "Move down",
  triggers: {
    "ticket.created": "A ticket is created",
    "ticket.updated": "A ticket is updated",
    "customer.replied": "The customer replies",
    "ticket.idle": "A ticket is idle for 24 h",
    "sla.breached": "An SLA target is breached",
  },
  method: "Assignment method",
  methods: {
    manual: {
      title: "Manual",
      description: "Tickets wait in the queue until an agent takes one.",
    },
    roundRobin: {
      title: "Round robin",
      description: "Agents take turns, one ticket each.",
    },
    loadBalanced: {
      title: "Load balanced",
      description: "The agent with the most free capacity gets the ticket.",
    },
    skills: {
      title: "Skills-based",
      description: "Only agents with the required skills, then by load.",
    },
  },
  agents: "Agents",
  skills: "Skills",
  load: "Load",
  available: "Available",
  requiredSkills: "Required skills of the next ticket",
  nextAgent: "Next ticket goes to",
  simulate: "Assign a test ticket",
  nobody: "Nobody — stays in the queue",
  onlyAvailable: "Only available agents under capacity are picked.",
  operators: {
    is: "is",
    is_not: "is not",
    contains: "contains",
    not_contains: "does not contain",
    greater: "greater than",
    less: "less than",
  },
}

/** Default condition fields of a help desk. */
export const DEFAULT_CONDITION_FIELDS: ConditionField[] = [
  {
    key: "status",
    label: "Status",
    operators: ["is", "is_not"],
    options: ["Open", "Pending", "Solved", "Closed"],
  },
  {
    key: "priority",
    label: "Priority",
    operators: ["is", "is_not"],
    options: ["Low", "Normal", "High", "Urgent"],
  },
  {
    key: "channel",
    label: "Channel",
    operators: ["is", "is_not"],
    options: ["Email", "Chat", "Web form", "Phone", "API"],
  },
  { key: "subject", label: "Subject", operators: ["contains", "not_contains"] },
  { key: "tags", label: "Tags", operators: ["contains", "not_contains"] },
  {
    key: "requester.plan",
    label: "Customer plan",
    operators: ["is", "is_not"],
    options: ["Free", "Pro", "Enterprise"],
  },
  {
    key: "hours.since",
    label: "Hours since update",
    operators: ["greater", "less"],
  },
]

/** Default actions of a help desk. */
export const DEFAULT_ACTION_FIELDS: ActionField[] = [
  {
    key: "status",
    label: "Set status",
    options: ["Open", "Pending", "Solved", "Closed"],
  },
  {
    key: "priority",
    label: "Set priority",
    options: ["Low", "Normal", "High", "Urgent"],
  },
  {
    key: "group",
    label: "Assign to group",
    options: ["Tier 1", "Tier 2", "Billing"],
  },
  { key: "assignee", label: "Assign to agent", placeholder: "Agent name" },
  { key: "tags.add", label: "Add tags", placeholder: "vip, refund" },
  { key: "email", label: "Email the requester", placeholder: "Template name" },
  { key: "webhook", label: "Notify webhook", placeholder: "https://…" },
]

const nextId = makeIdFactory("rule-row")

function ValueInput({
  options,
  value,
  onChange,
  label,
  placeholder,
}: {
  options?: string[]
  value: string
  onChange: (v: string) => void
  label: string
  placeholder?: string
}) {
  return options ? (
    <NativeSelect
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o) => (
        <NativeSelectOption key={o} value={o}>
          {o}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  ) : (
    <Input
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-32 flex-1"
    />
  )
}

function Step({
  icon: Icon,
  title,
  children,
  last,
}: {
  icon: React.ElementType
  title: React.ReactNode
  children: React.ReactNode
  last?: boolean
}) {
  return (
    <section className="relative flex gap-3">
      <div className="flex flex-col items-center">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
        {!last && <span aria-hidden className="w-px flex-1 bg-border" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 pb-6">
        <h3 className="pt-1 text-sm font-semibold">{title}</h3>
        {children}
      </div>
    </section>
  )
}

/**
 * Builds a trigger or automation as three steps: When (the event), If (all or any of the
 * condition rows: field, operator, value) and Then (action rows). Fields, operators and actions
 * come from props. `onSave` gets the rule; `onTest` runs it against a sample ticket.
 */
export function AutomationRuleBuilder({
  defaultValue,
  conditionFields = DEFAULT_CONDITION_FIELDS,
  actionFields = DEFAULT_ACTION_FIELDS,
  onSave,
  onTest,
  labels: custom,
  className,
}: {
  defaultValue: AutomationRule
  conditionFields?: ConditionField[]
  actionFields?: ActionField[]
  onSave?: (rule: AutomationRule) => void
  onTest?: (rule: AutomationRule) => void
  labels?: Partial<SupportAutomationsLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_AUTOMATIONS_LABELS, ...custom }
  const id = React.useId()
  const [rule, setRule] = React.useState(defaultValue)
  const set = (patch: Partial<AutomationRule>) =>
    setRule((r) => ({ ...r, ...patch }))
  const field = (key: string) =>
    conditionFields.find((f) => f.key === key) ?? conditionFields[0]
  const actionField = (key: string) =>
    actionFields.find((f) => f.key === key) ?? actionFields[0]
  const newCondition = (key = conditionFields[0].key): RuleCondition => {
    const f = field(key)
    return {
      id: nextId(),
      field: f.key,
      operator: f.operators[0],
      value: f.options?.[0] ?? "",
    }
  }
  const newAction = (key = actionFields[0].key): RuleAction => {
    const f = actionField(key)
    return { id: nextId(), type: f.key, value: f.options?.[0] ?? "" }
  }
  return (
    <form
      data-slot="automation-rule-builder"
      onSubmit={(e) => {
        e.preventDefault()
        onSave?.(rule)
      }}
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-48 flex-1 flex-col gap-1.5">
          <Label htmlFor={`${id}-name`}>{labels.name}</Label>
          <Input
            id={`${id}-name`}
            required
            value={rule.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </div>
        <label className="flex h-9 items-center gap-2 text-sm">
          <Switch
            checked={rule.enabled}
            onCheckedChange={(enabled) => set({ enabled })}
          />
          {labels.enabled}
        </label>
      </div>
      <div>
        <Step icon={ZapIcon} title={labels.when}>
          <NativeSelect
            aria-label={labels.when}
            value={rule.trigger}
            onChange={(e) => set({ trigger: e.target.value })}
            className="w-full sm:w-80"
          >
            {Object.entries(labels.triggers).map(([k, v]) => (
              <NativeSelectOption key={k} value={k}>
                {v}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Step>
        <Step
          icon={FilterIcon}
          title={
            <span className="flex flex-wrap items-center gap-1.5 font-normal">
              <span className="font-semibold">{labels.if}</span>
              <span className="text-muted-foreground">
                {labels.matchPrefix}
              </span>
              <NativeSelect
                size="sm"
                aria-label={`${labels.matchPrefix} ${labels.matchSuffix}`}
                value={rule.match}
                onChange={(e) =>
                  set({ match: e.target.value as "all" | "any" })
                }
              >
                <NativeSelectOption value="all">
                  {labels.all}
                </NativeSelectOption>
                <NativeSelectOption value="any">
                  {labels.any}
                </NativeSelectOption>
              </NativeSelect>
              <span className="text-muted-foreground">
                {labels.matchSuffix}
              </span>
            </span>
          }
        >
          {rule.conditions.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {labels.noConditions}
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {rule.conditions.map((c, i) => {
              const f = field(c.field)
              const patch = (p: Partial<RuleCondition>) =>
                set({
                  conditions: rule.conditions.map((x) =>
                    x.id === c.id ? { ...x, ...p } : x
                  ),
                })
              return (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 p-2"
                >
                  {i > 0 && (
                    <Badge variant="secondary" className="uppercase">
                      {rule.match === "all" ? "and" : "or"}
                    </Badge>
                  )}
                  <NativeSelect
                    aria-label={`${labels.if} ${i + 1}`}
                    value={c.field}
                    onChange={(e) => {
                      const n = newCondition(e.target.value)
                      patch({
                        field: n.field,
                        operator: n.operator,
                        value: n.value,
                      })
                    }}
                  >
                    {conditionFields.map((cf) => (
                      <NativeSelectOption key={cf.key} value={cf.key}>
                        {cf.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <NativeSelect
                    aria-label={`${f.label} operator`}
                    value={c.operator}
                    onChange={(e) => patch({ operator: e.target.value })}
                  >
                    {f.operators.map((o) => (
                      <NativeSelectOption key={o} value={o}>
                        {labels.operators[o] ?? o}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <ValueInput
                    options={f.options}
                    value={c.value}
                    label={`${f.label} value`}
                    onChange={(value) => patch({ value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="ml-auto"
                    onClick={() =>
                      set({
                        conditions: rule.conditions.filter(
                          (x) => x.id !== c.id
                        ),
                      })
                    }
                  >
                    <Trash2Icon />
                    <span className="sr-only">{labels.remove}</span>
                  </Button>
                </li>
              )
            })}
          </ul>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() =>
              set({ conditions: [...rule.conditions, newCondition()] })
            }
          >
            <PlusIcon /> {labels.addCondition}
          </Button>
        </Step>
        <Step icon={SparklesIcon} title={labels.then} last>
          <ul className="flex flex-col gap-2">
            {rule.actions.map((a, i) => {
              const f = actionField(a.type)
              const patch = (p: Partial<RuleAction>) =>
                set({
                  actions: rule.actions.map((x) =>
                    x.id === a.id ? { ...x, ...p } : x
                  ),
                })
              return (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 p-2"
                >
                  <NativeSelect
                    aria-label={`${labels.then} ${i + 1}`}
                    value={a.type}
                    onChange={(e) => {
                      const n = newAction(e.target.value)
                      patch({ type: n.type, value: n.value })
                    }}
                  >
                    {actionFields.map((af) => (
                      <NativeSelectOption key={af.key} value={af.key}>
                        {af.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <ValueInput
                    options={f.options}
                    value={a.value}
                    placeholder={f.placeholder}
                    label={`${f.label} value`}
                    onChange={(value) => patch({ value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="ml-auto"
                    disabled={rule.actions.length === 1}
                    onClick={() =>
                      set({
                        actions: rule.actions.filter((x) => x.id !== a.id),
                      })
                    }
                  >
                    <Trash2Icon />
                    <span className="sr-only">{labels.remove}</span>
                  </Button>
                </li>
              )
            })}
          </ul>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => set({ actions: [...rule.actions, newAction()] })}
          >
            <PlusIcon /> {labels.addAction}
          </Button>
        </Step>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {onTest && (
          <Button type="button" variant="outline" onClick={() => onTest(rule)}>
            <PlayIcon /> {labels.test}
          </Button>
        )}
        <Button type="submit">{labels.save}</Button>
      </div>
    </form>
  )
}

/**
 * The ordered list of triggers: name, the event, run count, up/down (they run in order) and an
 * enabled switch. `onSelect` opens one in the builder.
 */
export function AutomationRuleList({
  defaultRules,
  selected,
  onSelect,
  onChange,
  labels: custom,
  className,
}: {
  defaultRules: AutomationRule[]
  selected?: string
  onSelect?: (id: string) => void
  onChange?: (rules: AutomationRule[]) => void
  labels?: Partial<SupportAutomationsLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_AUTOMATIONS_LABELS, ...custom }
  const [rules, setRules] = React.useState(defaultRules)
  const commit = (next: AutomationRule[]) => {
    setRules(next)
    onChange?.(next)
  }
  const move = (i: number, d: number) => {
    const next = [...rules]
    const [r] = next.splice(i, 1)
    next.splice(i + d, 0, r)
    commit(next)
  }
  return (
    <ol
      data-slot="automation-rule-list"
      className={cn("flex flex-col divide-y rounded-xl border", className)}
    >
      {rules.map((r, i) => (
        <li
          key={r.id}
          className={cn(
            "flex items-center gap-3 p-3",
            selected === r.id && "bg-muted/50"
          )}
        >
          <button
            type="button"
            onClick={() => onSelect?.(r.id)}
            aria-current={selected === r.id || undefined}
            className={cn(
              "flex min-w-0 flex-1 flex-col text-left",
              !r.enabled && "opacity-60"
            )}
          >
            <span className="truncate font-medium">{r.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {labels.triggers[r.trigger] ?? r.trigger}
              {r.runs !== undefined && ` · ${labels.runs(r.runs)}`}
            </span>
          </button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={i === 0}
            onClick={() => move(i, -1)}
          >
            <ArrowUpIcon />
            <span className="sr-only">
              {labels.moveUp} {r.name}
            </span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={i === rules.length - 1}
            onClick={() => move(i, 1)}
          >
            <ArrowDownIcon />
            <span className="sr-only">
              {labels.moveDown} {r.name}
            </span>
          </Button>
          <Switch
            aria-label={`${labels.enabled}: ${r.name}`}
            checked={r.enabled}
            onCheckedChange={(enabled) =>
              commit(rules.map((x) => (x.id === r.id ? { ...x, enabled } : x)))
            }
          />
        </li>
      ))}
    </ol>
  )
}

/**
 * Picks the agent a ticket would go to: available agents under capacity, those with all
 * `skills` for skills-based routing, then the most free capacity (load balanced, skills) or the
 * next one after `lastId` (round robin). `null` for manual or nobody.
 */
export function pickAgent(
  agents: AssignableAgent[],
  method: AssignmentMethod,
  skills: string[] = [],
  lastId?: string
): AssignableAgent | null {
  if (method === "manual") return null
  let pool = agents.filter((a) => a.available && a.load < a.capacity)
  if (method === "skills")
    pool = pool.filter((a) => skills.every((s) => a.skills.includes(s)))
  if (pool.length === 0) return null
  if (method === "roundRobin") {
    const order = agents.filter((a) => pool.includes(a))
    const last = agents.findIndex((a) => a.id === lastId)
    return order.find((a) => agents.indexOf(a) > last) ?? order[0]
  }
  return [...pool].sort((a, b) => a.load / a.capacity - b.load / b.capacity)[0]
}

const METHOD_ICON: Record<AssignmentMethod, React.ElementType> = {
  manual: UserIcon,
  roundRobin: RepeatIcon,
  loadBalanced: ScaleIcon,
  skills: SparklesIcon,
}

/**
 * Assignment rules: the method (manual, round robin, load balanced, skills-based) as cards, the
 * agents with skills, load against capacity and availability, and a simulator that shows and
 * assigns the next ticket by the chosen rule. `onChange` gets the method and agents.
 */
export function AssignmentRules({
  defaultMethod = "roundRobin",
  defaultAgents,
  allSkills = [],
  onChange,
  labels: custom,
  className,
}: {
  defaultMethod?: AssignmentMethod
  defaultAgents: AssignableAgent[]
  allSkills?: string[]
  onChange?: (value: {
    method: AssignmentMethod
    agents: AssignableAgent[]
  }) => void
  labels?: Partial<SupportAutomationsLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_AUTOMATIONS_LABELS, ...custom }
  const [method, setMethod] = React.useState(defaultMethod)
  const [agents, setAgents] = React.useState(defaultAgents)
  const [skills, setSkills] = React.useState<string[]>(allSkills.slice(0, 1))
  const [lastId, setLastId] = React.useState<string>()
  const next = pickAgent(agents, method, skills, lastId)
  const commit = (m: AssignmentMethod, a: AssignableAgent[]) => {
    setMethod(m)
    setAgents(a)
    onChange?.({ method: m, agents: a })
  }
  return (
    <div
      data-slot="assignment-rules"
      className={cn("flex flex-col gap-6", className)}
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{labels.method}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(labels.methods) as AssignmentMethod[]).map((m) => {
            const Icon = METHOD_ICON[m]
            return (
              <label
                key={m}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-muted/40 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
                  method === m && "border-primary bg-primary/5"
                )}
              >
                <input
                  type="radio"
                  name="assignment-method"
                  value={m}
                  checked={method === m}
                  onChange={() => commit(m, agents)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Icon aria-hidden className="size-4 text-primary" />
                  {labels.methods[m].title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {labels.methods[m].description}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">{labels.agents}</h3>
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">{labels.agents}</th>
                <th className="px-3 py-2 font-medium">{labels.skills}</th>
                <th className="px-3 py-2 font-medium">{labels.load}</th>
                <th className="px-3 py-2 font-medium">{labels.available}</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => {
                const share = Math.min(1, a.load / a.capacity)
                return (
                  <tr
                    key={a.id}
                    className={cn(
                      "border-t",
                      next?.id === a.id && "bg-primary/5"
                    )}
                  >
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <UserAvatar
                          name={a.name}
                          email={a.email}
                          className="size-7"
                        />
                        <span className="font-medium whitespace-nowrap">
                          {a.name}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="flex flex-wrap gap-1">
                        {a.skills.map((s) => (
                          <Badge
                            key={s}
                            variant={skills.includes(s) ? "default" : "outline"}
                            className="font-normal"
                          >
                            {s}
                          </Badge>
                        ))}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <span
                          role="meter"
                          aria-valuemin={0}
                          aria-valuemax={a.capacity}
                          aria-valuenow={a.load}
                          aria-label={`${labels.load} ${a.name}`}
                          className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
                        >
                          <span
                            className={cn(
                              "block h-full rounded-full",
                              share >= 1
                                ? "bg-destructive"
                                : share >= 0.8
                                  ? "bg-warning"
                                  : "bg-success"
                            )}
                            style={{ width: `${share * 100}%` }}
                          />
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {a.load}/{a.capacity}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <Switch
                        aria-label={`${labels.available}: ${a.name}`}
                        checked={a.available}
                        onCheckedChange={(available) =>
                          commit(
                            method,
                            agents.map((x) =>
                              x.id === a.id ? { ...x, available } : x
                            )
                          )
                        }
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">{labels.onlyAvailable}</p>
      </section>
      <section className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-4">
        {method === "skills" && allSkills.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">
              {labels.requiredSkills}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {allSkills.map((s) => {
                const on = skills.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setSkills(
                        on ? skills.filter((x) => x !== s) : [...skills, s]
                      )
                    }
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    )}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm" aria-live="polite">
            <span className="text-muted-foreground">{labels.nextAgent}: </span>
            <span className="font-medium">{next?.name ?? labels.nobody}</span>
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={!next}
            onClick={() => {
              if (!next) return
              setLastId(next.id)
              commit(
                method,
                agents.map((a) =>
                  a.id === next.id ? { ...a, load: a.load + 1 } : a
                )
              )
            }}
          >
            <PlayIcon /> {labels.simulate}
          </Button>
        </div>
      </section>
    </div>
  )
}
