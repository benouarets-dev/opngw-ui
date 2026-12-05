import type {
  DealPriority,
  LifecycleStage,
  TaskType,
} from "@/components/opngw/crm"
import {
  LifecycleBadge,
  PriorityBadge,
  RecordAvatar,
  ScoreBadge,
  TaskTypeIcon,
} from "@/components/opngw/crm-badges"

const LIFECYCLE: Record<LifecycleStage, string> = {
  subscriber: "Abonnent",
  lead: "Lead",
  mql: "MQL",
  sql: "SQL",
  opportunity: "Verkaufschance",
  customer: "Kunde",
  evangelist: "Fürsprecher",
  churned: "Abgewandert",
}

const PRIORITY: Record<DealPriority, string> = {
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch",
}

const TASKS: Record<TaskType, string> = {
  call: "Anruf",
  email: "E-Mail",
  linkedin: "LinkedIn",
  meeting: "Termin",
  todo: "Aufgabe",
}

const leads: {
  name: string
  company: string
  stage: LifecycleStage
  score: number
  priority: DealPriority
  next: TaskType
}[] = [
  {
    name: "Friederike von Hohenstein-Albrecht",
    company: "Albrecht & Söhne Feinmechanik GmbH",
    stage: "opportunity",
    score: 91,
    priority: "high",
    next: "meeting",
  },
  {
    name: "Tobias Wennemann",
    company: "Brunnenhof Logistik",
    stage: "sql",
    score: 64,
    priority: "medium",
    next: "call",
  },
  {
    name: "Leyla Aydın",
    company: "Kaffeerösterei Nordlicht",
    stage: "lead",
    score: 27,
    priority: "low",
    next: "email",
  },
]

/**
 * The badges in a German lead list, as a CRM table uses them: German lifecycle, priority and task
 * labels, a localized score label and long names that truncate.
 */
export default function CrmBadgesGerman() {
  return (
    <ul className="grid w-full max-w-2xl divide-y rounded-lg border">
      {leads.map((lead) => (
        <li
          key={lead.name}
          className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3"
        >
          <RecordAvatar type="person" name={lead.name} />
          <div className="min-w-0 flex-1 basis-48">
            <p className="truncate text-sm font-medium">{lead.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {lead.company}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <LifecycleBadge stage={lead.stage} labels={LIFECYCLE} />
            <PriorityBadge priority={lead.priority} labels={PRIORITY} />
            <ScoreBadge
              score={lead.score}
              size="sm"
              label="Lead-Score {score}, {tone}"
              tones={{ hot: "heiß", warm: "warm", cold: "kalt" }}
            />
            <TaskTypeIcon type={lead.next} labels={TASKS} />
          </div>
        </li>
      ))}
    </ul>
  )
}
