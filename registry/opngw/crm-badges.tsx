"use client"

import {
  BriefcaseIcon,
  Building2Icon,
  CalendarIcon,
  CheckIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  ClipboardListIcon,
  FileInputIcon,
  HandshakeIcon,
  NetworkIcon,
  MailIcon,
  MoveRightIcon,
  PhoneIcon,
  StickyNoteIcon,
  TicketIcon,
  UserIcon,
} from "lucide-react"
import * as React from "react"

import {
  ACTIVITY_LABELS,
  type ActivityType,
  type CrmObjectType,
  type CrmStage,
  type CrmUser,
  type DealPriority,
  fill,
  LIFECYCLE_LABELS,
  LIFECYCLE_TONES,
  type LifecycleStage,
  PRIORITY_LABELS,
  PRIORITY_TONES,
  TASK_TYPE_LABELS,
  type TaskType,
} from "@/components/opngw/crm"
import { initials, UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

const PILL =
  "inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-medium whitespace-nowrap"

/** A lifecycle stage as a pill in its status tone. */
export function LifecycleBadge({
  stage,
  labels = LIFECYCLE_LABELS,
  className,
}: {
  stage: LifecycleStage
  labels?: Record<LifecycleStage, string>
  className?: string
}) {
  return (
    <span
      data-stage={stage}
      className={cn(PILL, LIFECYCLE_TONES[stage], className)}
    >
      {labels[stage]}
    </span>
  )
}

const STAGE_TONES: Record<CrmStage["kind"], string> = {
  open: "bg-info/10 text-info",
  won: "bg-success/10 text-success",
  lost: "bg-destructive/10 text-destructive",
}

/** A deal stage as a pill: open stages in the info tone, won and lost in success and destructive. */
export function StageBadge({
  stage,
  className,
}: {
  stage: Pick<CrmStage, "name" | "kind">
  className?: string
}) {
  return (
    <span className={cn(PILL, STAGE_TONES[stage.kind], className)}>
      {stage.name}
    </span>
  )
}

/** The priority of a deal or task as a pill. */
export function PriorityBadge({
  priority,
  labels = PRIORITY_LABELS,
  className,
}: {
  priority: DealPriority
  labels?: Record<DealPriority, string>
  className?: string
}) {
  return (
    <span className={cn(PILL, PRIORITY_TONES[priority], className)}>
      {labels[priority]}
    </span>
  )
}

/** The tone of a lead score: hot from `hot`, warm from `warm`, else cold. */
export function scoreTone(score: number, warm = 40, hot = 70) {
  if (score >= hot) return "hot" as const
  if (score >= warm) return "warm" as const
  return "cold" as const
}

const SCORE_TONES = {
  hot: "bg-success/15 text-success ring-success/30",
  warm: "bg-warning/15 text-warning ring-warning/30",
  cold: "bg-muted text-muted-foreground ring-border",
}

/** A lead score 0–100 as a round badge; the tone's name is read out with the number. */
export function ScoreBadge({
  score,
  warm = 40,
  hot = 70,
  label = "Score {score}, {tone}",
  tones = { hot: "hot", warm: "warm", cold: "cold" },
  size = "default",
  className,
}: {
  score: number
  warm?: number
  hot?: number
  /** Accessible text, `{score}` and `{tone}`. */
  label?: string
  tones?: Record<"hot" | "warm" | "cold", string>
  size?: "sm" | "default" | "lg"
  className?: string
}) {
  const tone = scoreTone(score, warm, hot)
  return (
    <span
      role="img"
      aria-label={fill(label, { score, tone: tones[tone] })}
      title={fill(label, { score, tone: tones[tone] })}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tabular-nums ring-1 ring-inset",
        size === "sm" && "size-6 text-[0.65rem]",
        size === "default" && "size-8 text-xs",
        size === "lg" && "size-11 text-sm",
        SCORE_TONES[tone],
        className
      )}
    >
      {score}
    </span>
  )
}

const RECORD_ICONS: Record<CrmObjectType, React.ElementType> = {
  person: UserIcon,
  company: Building2Icon,
  deal: HandshakeIcon,
  ticket: TicketIcon,
}

/**
 * The picture of a record: a person's initials in a circle, a company's logo (or its initials) in
 * a rounded square, a deal or ticket as an icon tile.
 */
export function RecordAvatar({
  type,
  name,
  email,
  logoUrl,
  size = "default",
  className,
}: {
  type: CrmObjectType
  name: string
  /** E-mail (person) or domain (company), to pick the colour. */
  email?: string
  logoUrl?: string
  size?: "xs" | "sm" | "default" | "lg" | "xl"
  className?: string
}) {
  const box = {
    xs: "size-5 text-[0.55rem]",
    sm: "size-6 text-[0.6rem]",
    default: "size-8 text-xs",
    lg: "size-10 text-sm",
    xl: "size-14 text-lg",
  }[size]
  if (type === "person") {
    return (
      <UserAvatar
        name={name}
        email={email ?? name}
        className={cn(box, "rounded-full *:rounded-full", className)}
      />
    )
  }
  if (type === "company" && logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt=""
        className={cn(
          box,
          "rounded-lg border bg-background object-contain",
          className
        )}
      />
    )
  }
  if (type === "company") {
    return (
      <span
        aria-hidden
        className={cn(
          box,
          "inline-flex shrink-0 items-center justify-center rounded-lg border bg-muted font-semibold text-foreground",
          className
        )}
      >
        {initials(name)}
      </span>
    )
  }
  const Icon = RECORD_ICONS[type]
  return (
    <span
      aria-hidden
      className={cn(
        box,
        "inline-flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-[55%]",
        className
      )}
    >
      <Icon />
    </span>
  )
}

const ACTIVITY_ICONS: Record<ActivityType, React.ElementType> = {
  email: MailIcon,
  call: PhoneIcon,
  meeting: CalendarIcon,
  note: StickyNoteIcon,
  task: CheckSquareIcon,
  stage: MoveRightIcon,
  form: FileInputIcon,
  deal: BriefcaseIcon,
}

const ACTIVITY_TONES: Record<ActivityType, string> = {
  email: "bg-info/10 text-info",
  call: "bg-success/10 text-success",
  meeting: "bg-primary/10 text-primary",
  note: "bg-warning/10 text-warning",
  task: "bg-muted text-foreground",
  stage: "bg-muted text-muted-foreground",
  form: "bg-info/10 text-info",
  deal: "bg-primary/10 text-primary",
}

/** The icon of an activity type in a tinted circle; `label` adds the type's name for readers. */
export function ActivityIcon({
  type,
  label,
  className,
}: {
  type: ActivityType
  /** Accessible name; defaults to hidden (decorative). */
  label?: string
  className?: string
}) {
  const Icon = ACTIVITY_ICONS[type]
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
        ACTIVITY_TONES[type],
        className
      )}
    >
      <Icon />
    </span>
  )
}

/** The icon of an activity type (for menus and filters). */
export function activityIcon(type: ActivityType) {
  return ACTIVITY_ICONS[type]
}

/** The name of an activity type; exported so consumers can override per locale. */
export const ACTIVITY_TYPE_NAMES = ACTIVITY_LABELS

const TASK_ICONS: Record<TaskType, React.ElementType> = {
  call: PhoneIcon,
  email: MailIcon,
  todo: ClipboardListIcon,
  linkedin: NetworkIcon,
  meeting: CalendarIcon,
}

/** The icon of a task type. */
export function TaskTypeIcon({
  type,
  labels = TASK_TYPE_LABELS,
  className,
}: {
  type: TaskType
  labels?: Record<TaskType, string>
  className?: string
}) {
  const Icon = TASK_ICONS[type]
  return (
    <span
      role="img"
      aria-label={labels[type]}
      title={labels[type]}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5",
        className
      )}
    >
      <Icon />
    </span>
  )
}

/** The texts of the owner picker. */
export interface OwnerPickerLabels {
  /** `{name}` of the current owner. */
  trigger: string
  heading: string
  unassigned: string
}

export const OWNER_PICKER_LABELS: OwnerPickerLabels = {
  trigger: "Owner: {name}",
  heading: "Assign owner",
  unassigned: "Unassigned",
}

/** The owner of a record with a menu to reassign it; read-only without `onChange`. */
export function OwnerPicker({
  users,
  value,
  onChange,
  showName = true,
  labels: custom,
  className,
}: {
  users: CrmUser[]
  value?: string
  onChange?: (userId: string) => void
  showName?: boolean
  labels?: Partial<OwnerPickerLabels>
  className?: string
}) {
  const labels = { ...OWNER_PICKER_LABELS, ...custom }
  const owner = users.find((u) => u.id === value)
  const face = owner ? (
    <UserAvatar
      name={owner.name}
      email={owner.email}
      className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
    />
  ) : (
    <span className="inline-flex size-5 items-center justify-center rounded-full border border-dashed" />
  )
  const name = owner?.name ?? labels.unassigned
  if (!onChange) {
    return (
      <span
        className={cn("inline-flex items-center gap-1.5 text-sm", className)}
      >
        {face}
        {showName && <span className="truncate">{name}</span>}
      </span>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={fill(labels.trigger, { name })}
            className={cn("-mx-1.5 gap-1.5 px-1.5 font-normal", className)}
          />
        }
      >
        {face}
        {showName && <span className="truncate">{name}</span>}
        <ChevronDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.heading}</DropdownMenuLabel>
          {users.map((u) => (
            <DropdownMenuItem key={u.id} onClick={() => onChange(u.id)}>
              <UserAvatar
                name={u.name}
                email={u.email}
                className="size-5 rounded-full *:rounded-full *:text-[0.55rem]"
              />
              <span className="flex-1 truncate">{u.name}</span>
              {u.id === value && <CheckIcon className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
