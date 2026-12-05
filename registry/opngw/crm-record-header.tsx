"use client"

import {
  BellIcon,
  BellOffIcon,
  CalendarIcon,
  CheckIcon,
  CheckSquareIcon,
  MailIcon,
  MoreHorizontalIcon,
  PhoneIcon,
  StarIcon,
} from "lucide-react"
import * as React from "react"

import {
  LifecycleBadge,
  OwnerPicker,
  RecordAvatar,
  StageBadge,
} from "@/components/opngw/crm-badges"
import {
  type CrmPipeline,
  type CrmUser,
  fill,
  LIFECYCLE_LABELS,
  type LifecycleStage,
} from "@/components/opngw/crm"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** The texts of the record header. */
export interface CrmRecordHeaderLabels {
  lifecycle: Record<LifecycleStage, string>
  email: string
  call: string
  meeting: string
  task: string
  more: string
  follow: string
  following: string
  star: string
  starred: string
  owner: string
  /** Accessible name of the stage stepper. */
  stages: string
  /** `{stage}`: move the deal to this stage. */
  moveTo: string
  /** `{stage}` is the current stage. */
  current: string
  ownerPicker: { trigger: string; heading: string; unassigned: string }
}

export const CRM_RECORD_HEADER_LABELS: CrmRecordHeaderLabels = {
  lifecycle: LIFECYCLE_LABELS,
  email: "Email",
  call: "Call",
  meeting: "Meeting",
  task: "Task",
  more: "More actions",
  follow: "Follow",
  following: "Following",
  star: "Add to favorites",
  starred: "In favorites",
  owner: "Owner",
  stages: "Deal stage",
  moveTo: "Move to {stage}",
  current: "{stage} (current)",
  ownerPicker: {
    trigger: "Owner: {name}",
    heading: "Assign owner",
    unassigned: "Unassigned",
  },
}

/** An entry of the "more" menu. */
export interface RecordAction {
  label: string
  onSelect: () => void
  icon?: React.ElementType
  destructive?: boolean
  /** Draws a separator above. */
  separated?: boolean
}

/** A key property shown under the name. */
export interface RecordKeyProperty {
  label: string
  value: React.ReactNode
  icon?: React.ElementType
}

/**
 * The header of a CRM record page (HubSpot / Attio style): picture or logo, name and subtitle, the
 * lifecycle stage (people and companies) or the deal stage stepper (deals), the owner with a
 * reassign menu, key properties, follow and star toggles, and the quick actions email, call,
 * meeting, task and more. Actions show only when their callback is given.
 *
 * Variants: `type` person, company or deal; `size` default or compact (one line, for sticky
 * headers and side panels); `actionsStyle` buttons (labelled) or icons.
 */
export function CrmRecordHeader({
  type,
  name,
  subtitle,
  email,
  logoUrl,
  lifecycle,
  pipeline,
  stageId,
  onStageChange,
  ownerId,
  users = [],
  onOwnerChange,
  properties = [],
  tags,
  followed,
  onFollowChange,
  starred,
  onStarChange,
  onEmail,
  onCall,
  onMeeting,
  onTask,
  actions = [],
  size = "default",
  actionsStyle = "buttons",
  back,
  labels: custom,
  className,
}: {
  type: "person" | "company" | "deal"
  name: string
  /** Job title at company, domain, or the deal amount and close date. */
  subtitle?: React.ReactNode
  /** E-mail (person) or domain (company), for the avatar colour. */
  email?: string
  logoUrl?: string
  /** People and companies. */
  lifecycle?: LifecycleStage
  /** Deals: the pipeline, shown as a stepper with the current stage. */
  pipeline?: CrmPipeline
  stageId?: string
  /** Makes the stepper clickable. */
  onStageChange?: (stageId: string) => void
  ownerId?: string
  users?: CrmUser[]
  onOwnerChange?: (userId: string) => void
  /** Key properties under the name (up to five read well). */
  properties?: RecordKeyProperty[]
  tags?: string[]
  followed?: boolean
  onFollowChange?: (followed: boolean) => void
  starred?: boolean
  onStarChange?: (starred: boolean) => void
  onEmail?: () => void
  onCall?: () => void
  onMeeting?: () => void
  onTask?: () => void
  /** The "more" menu. */
  actions?: RecordAction[]
  size?: "default" | "compact"
  actionsStyle?: "buttons" | "icons"
  /** A back link or breadcrumb above the header. */
  back?: React.ReactNode
  labels?: Partial<CrmRecordHeaderLabels>
  className?: string
}) {
  const labels: CrmRecordHeaderLabels = {
    ...CRM_RECORD_HEADER_LABELS,
    ...custom,
    lifecycle: { ...CRM_RECORD_HEADER_LABELS.lifecycle, ...custom?.lifecycle },
  }
  const compact = size === "compact"
  const stage = pipeline?.stages.find((s) => s.id === stageId)

  const quick = [
    { key: "email", label: labels.email, icon: MailIcon, run: onEmail },
    { key: "call", label: labels.call, icon: PhoneIcon, run: onCall },
    {
      key: "meeting",
      label: labels.meeting,
      icon: CalendarIcon,
      run: onMeeting,
    },
    { key: "task", label: labels.task, icon: CheckSquareIcon, run: onTask },
  ].filter((a) => a.run)

  const toggles = (
    <>
      {onFollowChange && (
        <Button
          variant="ghost"
          size={compact ? "icon-sm" : "sm"}
          aria-pressed={!!followed}
          aria-label={compact ? labels.follow : undefined}
          onClick={() => onFollowChange(!followed)}
        >
          {followed ? <BellIcon className="fill-current" /> : <BellOffIcon />}
          {!compact && (followed ? labels.following : labels.follow)}
        </Button>
      )}
      {onStarChange && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-pressed={!!starred}
          aria-label={starred ? labels.starred : labels.star}
          title={starred ? labels.starred : labels.star}
          onClick={() => onStarChange(!starred)}
        >
          <StarIcon className={cn(starred && "fill-warning text-warning")} />
        </Button>
      )}
    </>
  )

  const actionBar = (
    <div className="flex flex-wrap items-center gap-1.5">
      {quick.map((a) => (
        <Button
          key={a.key}
          variant="outline"
          size={actionsStyle === "icons" || compact ? "icon-sm" : "sm"}
          aria-label={actionsStyle === "icons" || compact ? a.label : undefined}
          title={a.label}
          onClick={a.run}
        >
          <a.icon />
          {/* Below @md the labels hide (still read out), so the row stays on one line. */}
          {actionsStyle === "buttons" && !compact && (
            <span className="sr-only @md:not-sr-only">{a.label}</span>
          )}
        </Button>
      ))}
      {actions.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={labels.more}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {actions.map((a, i) => (
              <React.Fragment key={i}>
                {a.separated && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  variant={a.destructive ? "destructive" : undefined}
                  onClick={a.onSelect}
                >
                  {a.icon && <a.icon />}
                  {a.label}
                </DropdownMenuItem>
              </React.Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )

  const pill =
    type === "deal" && stage ? (
      <StageBadge stage={stage} />
    ) : lifecycle ? (
      <LifecycleBadge stage={lifecycle} labels={labels.lifecycle} />
    ) : null

  if (compact) {
    return (
      <header
        data-slot="crm-record-header"
        data-size="compact"
        className={cn("flex min-w-0 items-center gap-3", className)}
      >
        <RecordAvatar type={type} name={name} email={email} logoUrl={logoUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-base font-semibold">{name}</h1>
            {pill}
          </div>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {toggles}
        {actionBar}
      </header>
    )
  }

  return (
    <header
      data-slot="crm-record-header"
      className={cn("@container flex flex-col gap-4", className)}
    >
      {back}
      <div className="flex flex-wrap items-start gap-4">
        <RecordAvatar
          type={type}
          name={name}
          email={email}
          logoUrl={logoUrl}
          size="xl"
        />
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">{name}</h1>
            {pill}
            {tags?.map((t) => (
              <span
                key={t}
                className="inline-flex h-5 items-center rounded-md border px-1.5 text-xs text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
          {subtitle && (
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted-foreground">{labels.owner}</span>
              <OwnerPicker
                users={users}
                value={ownerId}
                onChange={onOwnerChange}
                labels={labels.ownerPicker}
              />
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {toggles}
          {actionBar}
        </div>
      </div>
      {properties.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-y py-3 sm:grid-cols-3 lg:grid-cols-5">
          {properties.map((p, i) => (
            <div key={i} className="min-w-0">
              <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                {p.icon && <p.icon className="size-3.5" />}
                {p.label}
              </dt>
              <dd className="truncate text-sm font-medium">{p.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {type === "deal" && pipeline && (
        <StageStepper
          pipeline={pipeline}
          stageId={stageId}
          onStageChange={onStageChange}
          labels={labels}
        />
      )}
    </header>
  )
}

/** The Pipedrive-style stage bar of a deal: done, current and upcoming open stages. */
function StageStepper({
  pipeline,
  stageId,
  onStageChange,
  labels,
}: {
  pipeline: CrmPipeline
  stageId?: string
  onStageChange?: (stageId: string) => void
  labels: CrmRecordHeaderLabels
}) {
  const open = pipeline.stages.filter((s) => s.kind === "open")
  const current = pipeline.stages.find((s) => s.id === stageId)
  const index = open.findIndex((s) => s.id === stageId)
  const closed = current && current.kind !== "open"
  return (
    <ol aria-label={labels.stages} className="flex gap-1">
      {open.map((s, i) => {
        const done = closed ? current.kind === "won" : i < index
        const isCurrent = s.id === stageId
        const content = (
          <>
            {done && <CheckIcon className="size-3.5" />}
            <span className="truncate">{s.name}</span>
          </>
        )
        const tone = cn(
          "flex h-8 w-full min-w-0 items-center justify-center gap-1 rounded-md px-2 text-xs font-medium",
          done && "bg-success/15 text-success",
          isCurrent && "bg-primary text-primary-foreground",
          !done && !isCurrent && "bg-muted text-muted-foreground"
        )
        return (
          <li key={s.id} className="min-w-0 flex-1">
            {onStageChange ? (
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                aria-label={
                  isCurrent
                    ? fill(labels.current, { stage: s.name })
                    : fill(labels.moveTo, { stage: s.name })
                }
                onClick={() => !isCurrent && onStageChange(s.id)}
                className={cn(
                  tone,
                  "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  !isCurrent && "hover:bg-primary/15 hover:text-primary"
                )}
              >
                {content}
              </button>
            ) : (
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={tone}
              >
                {content}
              </span>
            )}
          </li>
        )
      })}
      {closed && (
        <li className="shrink-0">
          <StageBadge stage={current} className="h-8 rounded-md px-3" />
        </li>
      )}
    </ol>
  )
}
