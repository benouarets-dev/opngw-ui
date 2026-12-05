"use client"

import {
  CalendarIcon,
  FlameIcon,
  MoreHorizontalIcon,
  PlusIcon,
  ThumbsDownIcon,
  TrophyIcon,
} from "lucide-react"
import * as React from "react"

import {
  byId,
  type CrmDeal,
  type CrmPipeline,
  type CrmStage,
  type CrmUser,
  daysBetween,
  dealProbability,
  fill,
  formatDate,
  formatMoney,
  mergeLabels,
} from "@/components/opngw/crm"
import { PriorityBadge, RecordAvatar } from "@/components/opngw/crm-badges"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A move of a deal, reported to `onDealMove`. */
export interface DealMove {
  dealId: string
  fromStageId: string
  toStageId: string
  /** Won and lost: the chosen reason and an optional note. */
  reason?: string
  note?: string
}

/** The texts of the deal pipeline. */
export interface DealPipelineLabels {
  label: string
  pipeline: string
  /** The stage picker that scrolls the board on narrow widths. */
  goToStage: string
  /** `{count}` deals. */
  count: string
  /** The singular of `count` (`{count}` deal), picked by the locale's plural rules. */
  countOne?: string
  total: string
  weighted: string
  /** `{days}` in stage. */
  rotting: string
  /** `{days}` days in stage. */
  daysInStage: string
  /** `{count}` rotting. */
  rottingCount: string
  empty: string
  add: string
  /** `{name}`. */
  open: string
  /** `{name}`. */
  move: string
  moveTo: string
  markWon: string
  markLost: string
  dropWon: string
  dropLost: string
  /** `{name}` moved to `{stage}`. */
  moved: string
  unassigned: string
  close: string
  wonDialog: {
    title: string
    description: string
    reason: string
    note: string
    confirm: string
  }
  lostDialog: {
    title: string
    description: string
    reason: string
    note: string
    confirm: string
  }
  cancel: string
  other: string
}

export const DEAL_PIPELINE_LABELS: DealPipelineLabels = {
  label: "Deal pipeline",
  pipeline: "Pipeline",
  goToStage: "Go to stage",
  count: "{count} deals",
  countOne: "{count} deal",
  total: "Total",
  weighted: "Weighted",
  rotting: "Rotting · {days} d",
  daysInStage: "{days} days in stage",
  rottingCount: "{count} rotting",
  empty: "No deals",
  add: "Add deal",
  open: "Open {name}",
  move: "Move {name}",
  moveTo: "Move to stage",
  markWon: "Mark as won",
  markLost: "Mark as lost",
  dropWon: "Won",
  dropLost: "Lost",
  moved: "{name} moved to {stage}",
  unassigned: "Unassigned",
  close: "Close",
  wonDialog: {
    title: "Mark “{name}” as won",
    description: "Why did we win? The reason feeds the win/loss report.",
    reason: "Won reason",
    note: "Note (optional)",
    confirm: "Mark as won",
  },
  lostDialog: {
    title: "Mark “{name}” as lost",
    description: "Why did we lose? The reason feeds the win/loss report.",
    reason: "Lost reason",
    note: "Note (optional)",
    confirm: "Mark as lost",
  },
  cancel: "Cancel",
  other: "Other",
}

/** A record shown on the card next to the deal (its company). */
export interface DealCompany {
  id: string
  name: string
  domain?: string
}

type Pending = { deal: CrmDeal; stage: CrmStage }

/**
 * A deal pipeline as a Kanban board (Pipedrive / HubSpot deals board): one column per open stage
 * with the count, the sum and the weighted sum (by stage probability), cards with amount, company,
 * owner, close date and a rotting marker when a deal sits longer than the stage's `rotDays`.
 *
 * Cards are dragged between stages; while dragging, a "Won" and a "Lost" drop zone appear, and
 * closing a deal asks for the reason in a dialog. Every card also has a menu with all stages and
 * won/lost, so the board works with the keyboard. Moves go to `onDealMove`; `deals` is the source
 * of truth. Several pipelines switch with tabs.
 *
 * Variants: `cardVariant` compact or detailed; `swimlanes` none or by owner; `showClosed` shows
 * won and lost as columns.
 */
export function DealPipeline({
  pipelines,
  pipelineId: pipelineProp,
  defaultPipelineId,
  onPipelineChange,
  deals,
  onDealMove,
  onOpen,
  onAdd,
  users = [],
  companies = [],
  now,
  wonReasons = [],
  lostReasons = [],
  cardVariant = "detailed",
  swimlanes = "none",
  showClosed = false,
  locale = "en-US",
  currency = "USD",
  labels: custom,
  className,
}: {
  pipelines: CrmPipeline[]
  pipelineId?: string
  defaultPipelineId?: string
  onPipelineChange?: (id: string) => void
  deals: CrmDeal[]
  onDealMove?: (move: DealMove) => void
  onOpen?: (dealId: string) => void
  /** Shows "Add deal" under each column. */
  onAdd?: (stageId: string) => void
  users?: CrmUser[]
  companies?: DealCompany[]
  /** ISO date of today, for the days in stage. */
  now: string
  wonReasons?: string[]
  lostReasons?: string[]
  cardVariant?: "compact" | "detailed"
  swimlanes?: "none" | "owner"
  showClosed?: boolean
  locale?: string
  currency?: string
  labels?: Partial<DealPipelineLabels>
  className?: string
}) {
  const labels = mergeLabels(DEAL_PIPELINE_LABELS, custom)
  // A custom plural without its singular keeps the custom text for every count.
  if (custom?.count && !custom.countOne) labels.countOne = undefined
  const [ownPipeline, setOwnPipeline] = React.useState(
    defaultPipelineId ?? pipelines[0]?.id
  )
  const pipelineId = pipelineProp ?? ownPipeline
  const pipeline = pipelines.find((p) => p.id === pipelineId) ?? pipelines[0]!
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<Pending | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const boardRef = React.useRef<HTMLDivElement>(null)

  const inPipeline = deals.filter((d) => d.pipelineId === pipeline.id)
  const columns = pipeline.stages.filter((s) => showClosed || s.kind === "open")
  const won = pipeline.stages.find((s) => s.kind === "won")
  const lost = pipeline.stages.find((s) => s.kind === "lost")
  const money = (n: number, compact = false) =>
    formatMoney(n, { locale, currency, compact })

  function choosePipeline(id: string) {
    setOwnPipeline(id)
    onPipelineChange?.(id)
  }

  function request(dealId: string, stageId: string) {
    const deal = deals.find((d) => d.id === dealId)
    const stage = pipeline.stages.find((s) => s.id === stageId)
    if (!deal || !stage || deal.stageId === stageId) return
    if (stage.kind !== "open") {
      setPending({ deal, stage })
      return
    }
    commit(
      { dealId, fromStageId: deal.stageId, toStageId: stageId },
      deal,
      stage
    )
  }

  function commit(move: DealMove, deal: CrmDeal, stage: CrmStage) {
    onDealMove?.(move)
    setAnnouncement(fill(labels.moved, { name: deal.name, stage: stage.name }))
  }

  function drop(event: React.DragEvent, stageId: string) {
    event.preventDefault()
    const id = dragged ?? event.dataTransfer.getData("application/x-deal")
    if (id) request(id, stageId)
    setDragged(null)
    setOver(null)
  }

  const lanes =
    swimlanes === "owner"
      ? [
          ...users
            .filter((u) => inPipeline.some((d) => d.ownerId === u.id))
            .map((u) => ({ id: u.id, user: u as CrmUser | undefined })),
          ...(inPipeline.some((d) => !byId(users, d.ownerId))
            ? [{ id: "_none", user: undefined }]
            : []),
        ]
      : [{ id: "_all", user: undefined }]

  const card = (deal: CrmDeal) => {
    const stage = pipeline.stages.find((s) => s.id === deal.stageId)!
    const days = Math.max(0, daysBetween(deal.stageEnteredAt, now))
    const rotting =
      stage.kind === "open" && !!stage.rotDays && days > stage.rotDays
    return (
      <li
        key={deal.id}
        draggable={!!onDealMove}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move"
          e.dataTransfer.setData("application/x-deal", deal.id)
          e.dataTransfer.setData("text/plain", deal.name)
          setDragged(deal.id)
        }}
        onDragEnd={() => {
          setDragged(null)
          setOver(null)
        }}
        className={cn(
          "group/deal relative",
          onDealMove && "cursor-grab active:cursor-grabbing"
        )}
      >
        <DealCard
          deal={deal}
          variant={cardVariant}
          days={days}
          rotting={rotting}
          owner={byId(users, deal.ownerId)}
          company={companies.find((c) => c.id === deal.companyId)}
          probability={dealProbability(deal, pipeline)}
          dragging={dragged === deal.id}
          onOpen={onOpen}
          money={money}
          locale={locale}
          labels={labels}
        />
        {onDealMove && (
          <MoveMenu
            deal={deal}
            pipeline={pipeline}
            onMove={(stageId) => request(deal.id, stageId)}
            labels={labels}
          />
        )}
      </li>
    )
  }

  return (
    <div
      data-slot="deal-pipeline"
      // min-w-0: as a grid or flex child the board would otherwise widen the pipeline tabs to
      // its full width instead of scrolling inside the region below.
      className={cn(
        "@container flex min-h-0 min-w-0 flex-col gap-3",
        className
      )}
    >
      {pipelines.length > 1 && (
        <UnderlineTabs value={pipeline.id} onValueChange={choosePipeline}>
          <UnderlineTabsList aria-label={labels.pipeline}>
            {pipelines.map((p) => (
              <UnderlineTabsTrigger
                key={p.id}
                value={p.id}
                count={
                  deals.filter(
                    (d) =>
                      d.pipelineId === p.id &&
                      p.stages.find((s) => s.id === d.stageId)?.kind === "open"
                  ).length
                }
              >
                {p.name}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
      )}
      {/* On narrow widths a stage picker jumps the board to a column. */}
      <NativeSelect
        size="sm"
        aria-label={labels.goToStage}
        defaultValue={columns[0]?.id}
        onChange={(e) => {
          const id = e.currentTarget.value
          boardRef.current
            ?.querySelector<HTMLElement>(`[data-stage-id="${CSS.escape(id)}"]`)
            ?.scrollIntoView({
              behavior: "smooth",
              block: "nearest",
              inline: "start",
            })
        }}
        className="w-full @2xl:hidden"
      >
        {columns.map((stage) => (
          <NativeSelectOption key={stage.id} value={stage.id}>
            {`${stage.name} (${inPipeline.filter((d) => d.stageId === stage.id).length})`}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <div
        ref={boardRef}
        role="region"
        aria-label={labels.label}
        // relative: keeps the absolutely positioned sr-only totals inside the scroller, so they
        // cannot widen the page.
        className={cn(
          "relative flex min-h-0 snap-x snap-mandatory [scrollbar-width:thin] flex-col gap-4 overflow-x-auto pb-2 @2xl:snap-none",
          swimlanes === "owner" && "scroll-ps-39"
        )}
      >
        {/* Stage headers with totals. */}
        <div className="flex gap-3">
          {swimlanes === "owner" && <div className="w-36 shrink-0" />}
          {columns.map((stage) => {
            const list = inPipeline.filter((d) => d.stageId === stage.id)
            const sum = list.reduce((s, d) => s + d.amount, 0)
            const weighted = list.reduce(
              (s, d) => s + d.amount * dealProbability(d, pipeline),
              0
            )
            const rotting = list.filter(
              (d) =>
                stage.kind === "open" &&
                stage.rotDays &&
                daysBetween(d.stageEnteredAt, now) > stage.rotDays
            ).length
            return (
              <header
                key={stage.id}
                data-stage-id={stage.id}
                className="group/stage flex w-[min(18rem,85cqw)] shrink-0 snap-start flex-col gap-0.5 rounded-lg bg-muted/50 px-3 py-2"
                data-kind={stage.kind}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full bg-primary/60 group-data-[kind=lost]/stage:bg-destructive group-data-[kind=won]/stage:bg-success"
                  />
                  <h3 className="truncate text-sm font-semibold">
                    {stage.name}
                  </h3>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {fill(
                      labels.countOne &&
                        new Intl.PluralRules(locale ?? "en-US").select(
                          list.length
                        ) === "one"
                        ? labels.countOne
                        : labels.count,
                      { count: list.length }
                    )}
                  </span>
                  {stage.kind === "open" && (
                    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                      {Math.round(stage.probability * 100)}%
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs tabular-nums">
                  <span title={labels.total}>
                    <span className="sr-only">{labels.total}: </span>
                    <span className="font-medium">{money(sum)}</span>
                  </span>
                  {stage.kind === "open" && (
                    <span
                      className="text-muted-foreground"
                      title={labels.weighted}
                    >
                      {labels.weighted} {money(weighted, true)}
                    </span>
                  )}
                  {rotting > 0 && (
                    <span className="ml-auto inline-flex items-center gap-0.5 text-destructive">
                      <FlameIcon className="size-3" />
                      {fill(labels.rottingCount, { count: rotting })}
                    </span>
                  )}
                </div>
              </header>
            )
          })}
        </div>
        {lanes.map((lane) => (
          <div key={lane.id} className="flex gap-3">
            {swimlanes === "owner" && (
              <div className="sticky left-0 z-10 flex w-36 shrink-0 items-start gap-2 bg-background pt-2">
                {lane.user ? (
                  <UserAvatar
                    name={lane.user.name}
                    email={lane.user.email}
                    className="size-6 rounded-full *:rounded-full *:text-[0.6rem]"
                  />
                ) : null}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {lane.user?.name ?? labels.unassigned}
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {money(
                      inPipeline
                        .filter(
                          (d) =>
                            (lane.user
                              ? d.ownerId === lane.user.id
                              : !byId(users, d.ownerId)) &&
                            pipeline.stages.find((s) => s.id === d.stageId)
                              ?.kind === "open"
                        )
                        .reduce((s, d) => s + d.amount, 0),
                      true
                    )}
                  </p>
                </div>
              </div>
            )}
            {columns.map((stage) => {
              const list = inPipeline
                .filter(
                  (d) =>
                    d.stageId === stage.id &&
                    (lane.id === "_all" ||
                      (lane.user
                        ? d.ownerId === lane.user.id
                        : !byId(users, d.ownerId)))
                )
                .sort((a, b) => a.closeDate.localeCompare(b.closeDate))
              const target = `${lane.id}:${stage.id}`
              return (
                <section
                  key={stage.id}
                  aria-label={stage.name}
                  onDragOver={(e) => {
                    if (!dragged) return
                    e.preventDefault()
                    e.dataTransfer.dropEffect = "move"
                    if (over !== target) setOver(target)
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node))
                      setOver(null)
                  }}
                  onDrop={(e) => drop(e, stage.id)}
                  className={cn(
                    "flex w-[min(18rem,85cqw)] shrink-0 flex-col rounded-lg bg-muted/30 p-1.5 transition-colors",
                    over === target && "bg-primary/10 ring-2 ring-primary/40"
                  )}
                >
                  <ol className="flex min-h-16 flex-col gap-1.5">
                    {list.map(card)}
                    {list.length === 0 && (
                      <li className="flex h-16 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                        {labels.empty}
                      </li>
                    )}
                  </ol>
                  {onAdd &&
                    stage.kind === "open" &&
                    lane.id === lanes.at(-1)!.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-1 w-full justify-start text-muted-foreground"
                        onClick={() => onAdd(stage.id)}
                      >
                        <PlusIcon />
                        {labels.add}
                      </Button>
                    )}
                </section>
              )
            })}
          </div>
        ))}
      </div>
      {/* The won and lost drop zones while dragging. */}
      {dragged && !showClosed && (won || lost) && (
        <div className="sticky bottom-2 z-20 flex justify-center gap-3">
          {[won, lost].map(
            (stage) =>
              stage && (
                <div
                  key={stage.id}
                  onDragOver={(e) => {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = "move"
                    if (over !== stage.id) setOver(stage.id)
                  }}
                  onDragLeave={() => setOver(null)}
                  onDrop={(e) => drop(e, stage.id)}
                  className={cn(
                    "flex h-14 w-56 items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-background text-sm font-semibold shadow-lg transition-colors",
                    stage.kind === "won"
                      ? "border-success/60 text-success"
                      : "border-destructive/60 text-destructive",
                    over === stage.id &&
                      (stage.kind === "won"
                        ? "bg-success/15"
                        : "bg-destructive/15")
                  )}
                >
                  {stage.kind === "won" ? (
                    <TrophyIcon className="size-4" />
                  ) : (
                    <ThumbsDownIcon className="size-4" />
                  )}
                  {stage.kind === "won" ? labels.dropWon : labels.dropLost}
                </div>
              )
          )}
        </div>
      )}
      <ReasonDialog
        pending={pending}
        reasons={pending?.stage.kind === "won" ? wonReasons : lostReasons}
        labels={labels}
        onCancel={() => setPending(null)}
        onConfirm={(reason, note) => {
          if (!pending) return
          commit(
            {
              dealId: pending.deal.id,
              fromStageId: pending.deal.stageId,
              toStageId: pending.stage.id,
              reason,
              note: note || undefined,
            },
            pending.deal,
            pending.stage
          )
          setPending(null)
        }}
      />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

/** A deal as a board card; `compact` shows name, amount and owner on two lines. */
export function DealCard({
  deal,
  variant = "detailed",
  days,
  rotting,
  owner,
  company,
  probability,
  dragging,
  onOpen,
  money,
  locale = "en-US",
  labels = DEAL_PIPELINE_LABELS,
}: {
  deal: CrmDeal
  variant?: "compact" | "detailed"
  days: number
  rotting: boolean
  owner?: CrmUser
  company?: DealCompany
  probability?: number
  dragging?: boolean
  onOpen?: (dealId: string) => void
  money: (n: number, compact?: boolean) => string
  locale?: string
  labels?: DealPipelineLabels
}) {
  const name = onOpen ? (
    <button
      type="button"
      onClick={() => onOpen(deal.id)}
      aria-label={fill(labels.open, { name: deal.name })}
      className="truncate text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-lg hover:underline focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
    >
      {deal.name}
    </button>
  ) : (
    <span className="truncate text-sm font-medium">{deal.name}</span>
  )
  return (
    <article
      data-rotting={rotting || undefined}
      className={cn(
        "relative flex flex-col gap-1.5 rounded-lg border bg-card p-2.5 pr-8 shadow-xs transition-opacity",
        rotting && "border-destructive/50",
        dragging && "opacity-40"
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5">{name}</div>
      {variant === "detailed" && company && (
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <RecordAvatar type="company" name={company.name} size="xs" />
          <span className="truncate">{company.name}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold tabular-nums">
          {money(deal.amount)}
        </span>
        {variant === "detailed" && probability !== undefined && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {Math.round(probability * 100)}%
          </span>
        )}
        {owner && (
          <UserAvatar
            name={owner.name}
            email={owner.email}
            className="ml-auto size-5 rounded-full *:rounded-full *:text-[0.55rem]"
          />
        )}
      </div>
      {variant === "detailed" && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="size-3" />
            {formatDate(deal.closeDate, locale, {
              day: "numeric",
              month: "short",
            })}
          </span>
          {deal.priority === "high" && <PriorityBadge priority="high" />}
          <span
            className={cn(
              "ml-auto tabular-nums",
              rotting && "font-medium text-destructive"
            )}
            title={fill(labels.daysInStage, { days })}
          >
            {rotting ? (
              <span className="inline-flex items-center gap-0.5">
                <FlameIcon className="size-3" />
                {fill(labels.rotting, { days })}
              </span>
            ) : (
              `${days} d`
            )}
          </span>
        </div>
      )}
      {variant === "compact" && rotting && (
        <span className="sr-only">{fill(labels.rotting, { days })}</span>
      )}
    </article>
  )
}

function MoveMenu({
  deal,
  pipeline,
  onMove,
  labels,
}: {
  deal: CrmDeal
  pipeline: CrmPipeline
  onMove: (stageId: string) => void
  labels: DealPipelineLabels
}) {
  const open = pipeline.stages.filter(
    (s) => s.kind === "open" && s.id !== deal.stageId
  )
  const won = pipeline.stages.find((s) => s.kind === "won")
  const lost = pipeline.stages.find((s) => s.kind === "lost")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={fill(labels.move, { name: deal.name })}
            className="absolute top-2 right-1.5 z-10 opacity-0 group-hover/deal:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
          {open.map((s) => (
            <DropdownMenuItem key={s.id} onClick={() => onMove(s.id)}>
              {s.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {won && won.id !== deal.stageId && (
          <DropdownMenuItem onClick={() => onMove(won.id)}>
            <TrophyIcon className="text-success" />
            {labels.markWon}
          </DropdownMenuItem>
        )}
        {lost && lost.id !== deal.stageId && (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onMove(lost.id)}
          >
            <ThumbsDownIcon />
            {labels.markLost}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ReasonDialog({
  pending,
  reasons,
  labels,
  onCancel,
  onConfirm,
}: {
  pending: Pending | null
  reasons: string[]
  labels: DealPipelineLabels
  onCancel: () => void
  onConfirm: (reason: string, note: string) => void
}) {
  const won = pending?.stage.kind === "won"
  const text = won ? labels.wonDialog : labels.lostDialog
  return (
    <Dialog open={!!pending} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-md">
        {pending && (
          <ReasonForm
            key={pending.deal.id + pending.stage.id}
            title={fill(text.title, { name: pending.deal.name })}
            description={text.description}
            reasonLabel={text.reason}
            noteLabel={text.note}
            confirm={text.confirm}
            won={won}
            reasons={reasons}
            labels={labels}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ReasonForm({
  title,
  description,
  reasonLabel,
  noteLabel,
  confirm,
  won,
  reasons,
  labels,
  onCancel,
  onConfirm,
}: {
  title: string
  description: string
  reasonLabel: string
  noteLabel: string
  confirm: string
  won: boolean
  reasons: string[]
  labels: DealPipelineLabels
  onCancel: () => void
  onConfirm: (reason: string, note: string) => void
}) {
  const options = [...reasons, labels.other]
  const [reason, setReason] = React.useState(options[0]!)
  const [note, setNote] = React.useState("")
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onConfirm(reason, note.trim())
      }}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">{reasonLabel}</legend>
        {options.map((r) => (
          <label
            key={r}
            className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
          >
            <input
              type="radio"
              name="deal-reason"
              value={r}
              checked={reason === r}
              onChange={() => setReason(r)}
              className="accent-primary"
            />
            {r}
          </label>
        ))}
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {noteLabel}
        <Textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {labels.cancel}
        </Button>
        <Button type="submit" variant={won ? "default" : "destructive"}>
          {won ? <TrophyIcon /> : <ThumbsDownIcon />}
          {confirm}
        </Button>
      </DialogFooter>
    </form>
  )
}
