// Deterministic mock data of the work of "Fernhill Labs" (see examples/agents.tsx): the goal
// tree from the mission down to tasks, the heartbeats of the last day and the task board.
// Everything is invented.
import type {
  AgentTask,
  AgentTaskColumn,
} from "@/components/opngw/agent-task-board"
import type { GoalNode } from "@/components/opngw/goal-tree"
import type {
  HeartbeatAgent,
  HeartbeatOutcome,
  HeartbeatRun,
} from "@/components/opngw/heartbeat-timeline"
import { COMPANY, NOW, who } from "@/examples/agents"

const task = (
  id: string,
  title: string,
  owner: string,
  status: GoalNode["status"],
  due?: string
): GoalNode => ({
  id,
  kind: "task",
  title,
  owner: who(owner),
  status,
  due,
  href: `/tasks/${id}`,
})

/** Mission → goals → projects → tasks. */
export const GOALS: GoalNode[] = [
  {
    id: "mission",
    kind: "mission",
    title: COMPANY.mission,
    owner: who("mira"),
    status: "on_track",
    due: "2027-12-31",
    children: [
      {
        id: "g-activation",
        kind: "goal",
        title: "Reach 20,000 weekly active households",
        owner: who("atlas"),
        status: "on_track",
        due: "2027-03-31",
        href: "/goals/g-activation",
        children: [
          {
            id: "p-sync",
            kind: "project",
            title: "Shopping-list sync across devices",
            owner: who("forge"),
            status: "at_risk",
            due: "2026-12-20",
            href: "/projects/p-sync",
            children: [
              task(
                "FRN-40",
                "Plan the shopping-list sync",
                "forge",
                "done",
                "2026-12-02"
              ),
              task(
                "FRN-46",
                "Shopping-list sync endpoint",
                "rivet",
                "off_track",
                "2026-12-08"
              ),
              task(
                "FRN-48",
                "Offline queue in the app",
                "pixel",
                "on_track",
                "2026-12-12"
              ),
              task(
                "FRN-47",
                "Regression run on the meal planner",
                "sentinel",
                "on_track",
                "2026-12-06"
              ),
            ],
          },
          {
            id: "p-swap",
            kind: "project",
            title: "One-tap meal swap",
            owner: who("pixel"),
            status: "on_track",
            due: "2026-12-15",
            href: "/projects/p-swap",
            children: [
              task(
                "FRN-44",
                "Recipe card: swipe to swap a meal",
                "pixel",
                "on_track",
                "2026-12-09"
              ),
              task(
                "FRN-45",
                "Suggest swaps by pantry contents",
                "rivet",
                "not_started",
                "2026-12-14"
              ),
              task(
                "FRN-43",
                "Design review of the swap gesture",
                "atlas",
                "done",
                "2026-12-01"
              ),
            ],
          },
        ],
      },
      {
        id: "g-growth",
        kind: "goal",
        title: "Grow organic sign-ups by 40 %",
        owner: who("beacon"),
        status: "at_risk",
        due: "2027-02-28",
        href: "/goals/g-growth",
        children: [
          {
            id: "p-content",
            kind: "project",
            title: "Weekly recipe content",
            owner: who("quill"),
            status: "on_track",
            href: "/projects/p-content",
            children: [
              task(
                "FRN-52",
                "Blog: ten freezer-friendly dinners",
                "quill",
                "on_track",
                "2026-12-07"
              ),
              task(
                "FRN-51",
                "Blog: a week of meals for 30 dollars",
                "quill",
                "done",
                "2026-11-30"
              ),
              task(
                "FRN-53",
                "Newsletter for December",
                "quill",
                "not_started",
                "2026-12-15"
              ),
            ],
          },
          {
            id: "p-social",
            kind: "project",
            title: "Social channels",
            owner: who("echo"),
            status: "off_track",
            href: "/projects/p-social",
            children: [
              task(
                "FRN-55",
                "Schedule the holiday posts",
                "echo",
                "off_track",
                "2026-12-04"
              ),
              task(
                "FRN-56",
                "Answer comments within a day",
                "echo",
                "not_started"
              ),
            ],
          },
        ],
      },
      {
        id: "g-runway",
        kind: "goal",
        title: "Keep monthly spend under €2,000",
        owner: who("ledger"),
        status: "on_track",
        due: "2026-12-31",
        href: "/goals/g-runway",
        children: [
          {
            id: "p-books",
            kind: "project",
            title: "Close the November books",
            owner: who("tally"),
            status: "done",
            href: "/projects/p-books",
            children: [
              task(
                "FRN-60",
                "Reconcile model invoices",
                "tally",
                "done",
                "2026-12-02"
              ),
              task(
                "FRN-61",
                "Spend report per agent",
                "tally",
                "done",
                "2026-12-03"
              ),
            ],
          },
          {
            id: "p-budget",
            kind: "project",
            title: "Budget review for Q1",
            owner: who("ledger"),
            status: "not_started",
            due: "2026-12-28",
            href: "/projects/p-budget",
          },
        ],
      },
    ],
  },
]

/** The goal tree without tasks: mission, goals and projects. */
export const GOALS_ONLY: GoalNode[] = (function strip(nodes: GoalNode[]) {
  return nodes
    .filter((n) => n.kind !== "task")
    .map((n): GoalNode => ({
      ...n,
      children: n.children ? strip(n.children) : undefined,
    }))
})(GOALS)

/** The window of the heartbeat examples: the 24 hours up to 12:00 UTC today. */
export const HEARTBEAT_FROM = "2026-12-04T12:00:00Z"
export const HEARTBEAT_TO = "2026-12-05T12:00:00Z"

const SUMMARIES: Record<string, string[]> = {
  atlas: [
    "Reviewed goal progress and re-ranked 3 projects",
    "Delegated FRN-48 to Pixel",
    "Wrote the daily brief for the board",
    "Checked spend against the plan",
  ],
  forge: [
    "Reviewed 2 pull requests from Pixel",
    "Split FRN-46 into two tasks",
    "Updated the sync design notes",
  ],
  pixel: [
    "Opened a pull request for FRN-44",
    "Fixed 3 failing component tests",
    "Answered review comments",
  ],
  rivet: [
    "Implemented the list merge function",
    "Ran the API test suite",
    "Profiled the sync endpoint",
  ],
  sentinel: [
    "Ran 214 regression tests, 2 failed",
    "Filed FRN-58 for a flaky test",
    "Verified the fix of FRN-42",
  ],
  compass: [
    "Answered 6 support tickets",
    "Escalated a refund request to Tobin",
    "Updated 2 help articles",
  ],
  quill: [
    "Drafted 1,200 words of the freezer post",
    "Edited the draft after Beacon's notes",
  ],
  tally: ["Booked 18 model invoices"],
}

const PATTERN: HeartbeatOutcome[] = [
  "success",
  "success",
  "success",
  "skipped",
  "success",
  "failed",
  "success",
  "success",
]

function runs(
  agent: string,
  first: string,
  everyMinutes: number,
  options: { until?: string; last?: HeartbeatOutcome; costPer?: number } = {}
): HeartbeatRun[] {
  const list: HeartbeatRun[] = []
  const end = new Date(options.until ?? NOW).getTime()
  const texts = SUMMARIES[agent] ?? ["Checked in"]
  let i = 0
  for (
    let t = new Date(first).getTime();
    t <= end;
    t += everyMinutes * 60_000, i++
  ) {
    const outcome = PATTERN[(i + agent.length) % PATTERN.length]
    const durationMs =
      outcome === "skipped"
        ? 2_000
        : 60_000 + ((i * 37 + agent.length * 11) % 7) * 45_000
    list.push({
      id: `${agent}-${i}`,
      startedAt: new Date(t).toISOString(),
      durationMs,
      outcome,
      summary:
        outcome === "skipped"
          ? "Nothing new: went back to sleep"
          : outcome === "failed"
            ? "Tool call timed out, will retry"
            : texts[i % texts.length],
      trigger: i % 5 === 4 ? "event" : "schedule",
      cost:
        outcome === "skipped"
          ? 0.004
          : Math.round((options.costPer ?? 0.4) * (1 + (i % 3) * 0.35) * 100) /
            100,
      href: `/runs/${agent}-${i}`,
    })
  }
  if (options.last && list.length) {
    const last = list[list.length - 1]
    last.outcome = options.last
    if (options.last === "running") last.durationMs = undefined
    if (options.last === "waiting")
      last.summary = "Asked the board to approve a request"
    if (options.last === "failed") last.summary = "Stopped: budget reached"
  }
  return list
}

/** Eight agents with their schedules and the runs of the last day. */
export const HEARTBEATS: HeartbeatAgent[] = [
  {
    agent: who("atlas"),
    schedule: "0 */2 * * *",
    scheduleLabel: "Every 2 hours",
    nextRunAt: "2026-12-05T12:00:00Z",
    runs: runs("atlas", "2026-12-04T12:00:00Z", 120, {
      last: "running",
      costPer: 1.9,
    }),
  },
  {
    agent: who("forge"),
    schedule: "15 */2 * * *",
    scheduleLabel: "Every 2 hours at :15",
    nextRunAt: "2026-12-05T12:15:00Z",
    runs: runs("forge", "2026-12-04T12:15:00Z", 120, {
      last: "running",
      costPer: 2.2,
    }),
  },
  {
    agent: who("pixel"),
    schedule: "20 */3 * * *",
    scheduleLabel: "Every 3 hours",
    nextRunAt: "2026-12-05T11:20:00Z",
    runs: runs("pixel", "2026-12-04T14:20:00Z", 180, {
      last: "running",
      costPer: 1.4,
    }),
  },
  {
    agent: who("rivet"),
    schedule: "40 */2 * * *",
    scheduleLabel: "Every 2 hours at :40",
    runs: runs("rivet", "2026-12-04T13:40:00Z", 120, {
      until: "2026-12-05T09:40:00Z",
      last: "failed",
      costPer: 2.6,
    }),
  },
  {
    agent: who("sentinel"),
    schedule: "25 */3 * * *",
    scheduleLabel: "Every 3 hours",
    nextRunAt: "2026-12-05T11:25:00Z",
    runs: runs("sentinel", "2026-12-04T13:25:00Z", 180, { costPer: 0.3 }),
  },
  {
    agent: who("harbor"),
    schedule: "5 */4 * * *",
    scheduleLabel: "Every 4 hours",
    nextRunAt: "2026-12-05T14:05:00Z",
    runs: runs("harbor", "2026-12-04T14:05:00Z", 240, {
      last: "waiting",
      costPer: 0.2,
    }),
  },
  {
    agent: who("compass"),
    schedule: "30 */2 * * *",
    scheduleLabel: "Every 2 hours and on new tickets",
    nextRunAt: "2026-12-05T10:35:00Z",
    runs: runs("compass", "2026-12-04T12:30:00Z", 120, { costPer: 0.15 }),
  },
  {
    agent: who("tally"),
    schedule: "0 6 * * *",
    scheduleLabel: "Daily at 06:00",
    nextRunAt: "2026-12-06T06:00:00Z",
    runs: runs("tally", "2026-12-05T06:00:00Z", 1440, { costPer: 0.1 }),
  },
]

/** The columns of the task board. */
export const TASK_COLUMNS: AgentTaskColumn[] = [
  { id: "backlog", title: "Backlog", category: "todo" },
  { id: "todo", title: "To do", category: "todo" },
  { id: "doing", title: "In progress", category: "in_progress", limit: 5 },
  { id: "review", title: "In review", category: "in_progress" },
  { id: "done", title: "Done", category: "done" },
]

const t = (
  key: string,
  title: string,
  columnId: string,
  assignee: string,
  more: Partial<AgentTask> = {}
): AgentTask => ({
  id: key,
  key,
  title,
  href: `/tasks/${key}`,
  columnId,
  priority: "medium",
  assignee: who(assignee),
  ...more,
})

/** The tickets of the company, in board order. */
export const AGENT_TASKS: AgentTask[] = [
  t("FRN-45", "Suggest swaps by pantry contents", "backlog", "rivet", {
    goal: "Meal swap",
    priority: "low",
    estimate: 5,
  }),
  t("FRN-53", "Newsletter for December", "backlog", "quill", {
    goal: "Recipe content",
    due: "Dec 15",
  }),
  t("FRN-56", "Answer comments within a day", "backlog", "echo", {
    goal: "Social channels",
    priority: "low",
  }),
  t("FRN-59", "Budget review for Q1", "backlog", "ledger", {
    goal: "Spend",
    due: "Dec 28",
  }),
  t("FRN-48", "Offline queue in the app", "todo", "pixel", {
    goal: "Sync",
    priority: "high",
    estimate: 8,
    due: "Dec 12",
  }),
  t("FRN-55", "Schedule the holiday posts", "todo", "echo", {
    goal: "Social channels",
    priority: "high",
    due: "Dec 4",
    overdue: true,
  }),
  t("FRN-31", "Raise the marketing budget to €400", "todo", "ledger", {
    goal: "Spend",
    blocked: true,
    priority: "high",
  }),
  t("FRN-12", "Q1 plan: weekly active households", "doing", "atlas", {
    goal: "Activation",
    priority: "highest",
    subtasks: { done: 2, total: 5 },
  }),
  t("FRN-44", "Recipe card: swipe to swap a meal", "doing", "pixel", {
    goal: "Meal swap",
    priority: "high",
    estimate: 5,
    due: "Dec 9",
  }),
  t("FRN-46", "Shopping-list sync endpoint", "doing", "rivet", {
    goal: "Sync",
    priority: "highest",
    type: "story",
    estimate: 8,
    due: "Dec 8",
    labels: ["Budget stop"],
  }),
  t("FRN-47", "Regression run on the meal planner", "doing", "sentinel", {
    goal: "Sync",
    due: "Dec 6",
  }),
  t("FRN-49", "Rotate the database credentials", "doing", "harbor", {
    blocked: true,
    priority: "high",
    labels: ["Security"],
  }),
  t("FRN-52", "Blog: ten freezer-friendly dinners", "review", "quill", {
    goal: "Recipe content",
    due: "Dec 7",
  }),
  t("FRN-58", "Flaky test in the planner grid", "review", "sentinel", {
    type: "bug",
    priority: "low",
  }),
  t("FRN-40", "Plan the shopping-list sync", "done", "forge", {
    goal: "Sync",
    estimate: 3,
  }),
  t("FRN-61", "Spend report per agent", "done", "tally", { goal: "Spend" }),
]
