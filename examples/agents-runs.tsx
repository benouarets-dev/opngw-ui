// Mock runs, tool calls, chats and approvals of "Fernhill Labs" (see examples/agents.tsx).
// Deterministic and fictional; all times are fixed around NOW.
import type { AgentChatMessage } from "@/components/opngw/agent-chat"
import type { ApprovalRequest } from "@/components/opngw/approval-queue"
import type { AgentRun } from "@/components/opngw/run-transcript"
import type { ToolCall } from "@/components/opngw/tool-call-card"
import { who } from "@/examples/agents"

/** A successful tool call: the frontend engineer reads a component. */
export const TOOL_READ: ToolCall = {
  id: "t-read",
  tool: "repo.read_file",
  status: "success",
  args: { path: "app/planner/recipe-card.tsx", ref: "main" },
  result: {
    path: "app/planner/recipe-card.tsx",
    lines: 184,
    sha: "4f2c9e1",
    excerpt:
      "export function RecipeCard({ recipe, onSwap }: RecipeCardProps) {",
  },
  durationMs: 412,
}

/** A test run that failed once and passed on the second attempt. */
export const TOOL_TESTS: ToolCall = {
  id: "t-tests",
  tool: "tests.run",
  status: "success",
  args: { suite: "planner", filter: "recipe-card", coverage: true },
  result: { passed: 38, failed: 0, skipped: 2, coverage: 0.87 },
  durationMs: 22_500,
  attempts: 2,
}

/** A failed call, stopped by the budget guard. */
export const TOOL_FAILED: ToolCall = {
  id: "t-migrate",
  tool: "db.apply_migration",
  status: "error",
  args: {
    database: "planner-staging",
    migration: "0042_shopping_list_sync.sql",
    dryRun: false,
  },
  error:
    "Stopped before the call: the agent's budget of $200.00 is used up ($201.50 spent). Ask for a raise to continue.",
  durationMs: 35,
}

/** A call still in flight. */
export const TOOL_RUNNING: ToolCall = {
  id: "t-pr",
  tool: "github.open_pull_request",
  status: "running",
  args: {
    base: "main",
    head: "pixel/frn-44-swipe-to-swap",
    title: "Recipe card: swipe to swap a meal",
    draft: false,
  },
}

/** A frontend run on a heartbeat: plan, files, tests, pull request and a handoff to QA. */
export const RUN_PIXEL: AgentRun = {
  id: "run-8f21",
  agent: who("pixel"),
  trigger: "heartbeat",
  status: "success",
  startedAt: "2026-12-05T10:20:00Z",
  durationMs: 94_200,
  tokensIn: 61_240,
  tokensOut: 5_380,
  cost: 0.124,
  model: "terra-coder",
  task: {
    key: "FRN-44",
    title: "Recipe card: swipe to swap a meal",
    href: "/tasks/FRN-44",
  },
  steps: [
    {
      id: "s1",
      type: "message",
      role: "system",
      content:
        "You are Pixel, frontend engineer at Fernhill Labs. Work on your assigned task. Ask Forge before you change shared components. Hand finished work to Sentinel for QA.",
    },
    {
      id: "s2",
      type: "message",
      role: "user",
      author: "Forge",
      content:
        "Pick up **FRN-44**. Swiping a recipe card to the left should offer three swaps with a similar prep time. Keep the card accessible without swiping.",
    },
    {
      id: "s3",
      type: "thinking",
      durationMs: 5_900,
      content:
        "The card already has an `onSwap` prop but no gesture. A swipe alone would exclude keyboard users, so the swap menu also needs a button. Prep time is on `recipe.minutes`; I can filter the suggestions within ±10 minutes.",
    },
    {
      id: "s4",
      type: "plan",
      items: [
        { label: "Read the recipe card and its tests", done: true },
        { label: "Add the swipe gesture and a Swap button", done: true },
        { label: "Suggest three recipes within ±10 minutes", done: true },
        { label: "Run the planner tests", done: true },
        { label: "Open a pull request and hand over to QA", done: true },
      ],
    },
    { id: "s5", type: "tool", call: TOOL_READ },
    {
      id: "s6",
      type: "tool",
      call: {
        id: "t-search",
        tool: "repo.search",
        status: "success",
        args: { query: "suggestSwaps", path: "lib/" },
        result: { matches: [{ path: "lib/swaps.ts", line: 12 }] },
        durationMs: 1_080,
      },
    },
    {
      id: "s7",
      type: "message",
      role: "assistant",
      content:
        "`suggestSwaps` already exists in `lib/swaps.ts`. I'll reuse it and add:\n\n- a pointer swipe on the card (left reveals the swaps)\n- a **Swap** button with the same menu for keyboard and screen readers",
    },
    {
      id: "s8",
      type: "tool",
      call: {
        id: "t-write",
        tool: "repo.write_file",
        status: "success",
        args: {
          path: "app/planner/recipe-card.tsx",
          changes: { added: 46, removed: 7 },
        },
        result: { sha: "a91d0b3" },
        durationMs: 310,
      },
    },
    { id: "s9", type: "tool", call: TOOL_TESTS },
    {
      id: "s10",
      type: "tool",
      call: {
        id: "t-pr-done",
        tool: "github.open_pull_request",
        status: "success",
        args: {
          base: "main",
          head: "pixel/frn-44-swipe-to-swap",
          title: "Recipe card: swipe to swap a meal",
        },
        result: {
          number: 318,
          url: "https://git.fernhill.example/app/pull/318",
        },
        durationMs: 2_400,
      },
    },
    {
      id: "s11",
      type: "handoff",
      to: who("sentinel"),
      reason: "Pull request #318 is ready for the regression run.",
    },
    {
      id: "s12",
      type: "message",
      role: "assistant",
      content:
        "Done. Pull request **#318** adds the swipe and a Swap button; 38 tests pass (coverage 87 %). Sentinel has the regression run.",
    },
  ],
  spans: [
    {
      id: "root",
      name: "heartbeat run",
      kind: "run",
      startMs: 0,
      durationMs: 94_200,
      status: "success",
    },
    {
      id: "g1",
      parentId: "root",
      name: "generation 1",
      kind: "llm",
      startMs: 200,
      durationMs: 6_200,
      tokens: { in: 8_420, out: 640 },
      cost: 0.0165,
      detail: "terra-coder · temperature 0.2",
    },
    {
      id: "c1",
      parentId: "g1",
      name: "repo.read_file",
      kind: "tool",
      startMs: 6_450,
      durationMs: 412,
      status: "success",
    },
    {
      id: "c2",
      parentId: "g1",
      name: "repo.search",
      kind: "tool",
      startMs: 6_900,
      durationMs: 1_080,
      status: "success",
    },
    {
      id: "g2",
      parentId: "root",
      name: "generation 2",
      kind: "llm",
      startMs: 8_200,
      durationMs: 12_800,
      tokens: { in: 14_900, out: 1_820 },
      cost: 0.0333,
      detail: "terra-coder · temperature 0.2",
    },
    {
      id: "c3",
      parentId: "g2",
      name: "repo.write_file",
      kind: "tool",
      startMs: 21_100,
      durationMs: 310,
      status: "success",
    },
    {
      id: "c4",
      parentId: "g2",
      name: "tests.run (attempt 1)",
      kind: "tool",
      startMs: 21_500,
      durationMs: 18_400,
      status: "error",
      detail: "Timed out waiting for the browser runner",
    },
    {
      id: "c5",
      parentId: "g2",
      name: "tests.run (attempt 2)",
      kind: "tool",
      startMs: 40_400,
      durationMs: 22_500,
      status: "success",
    },
    {
      id: "g3",
      parentId: "root",
      name: "generation 3",
      kind: "llm",
      startMs: 63_200,
      durationMs: 16_900,
      tokens: { in: 21_300, out: 1_510 },
      cost: 0.041,
      detail: "terra-coder · temperature 0.2",
    },
    {
      id: "c6",
      parentId: "g3",
      name: "github.open_pull_request",
      kind: "tool",
      startMs: 80_200,
      durationMs: 2_400,
      status: "success",
    },
    {
      id: "gr",
      parentId: "root",
      name: "secrets guard",
      kind: "guardrail",
      startMs: 82_700,
      durationMs: 600,
      status: "success",
      detail: "No secrets in the diff",
    },
    {
      id: "h1",
      parentId: "root",
      name: "handoff to Sentinel",
      kind: "handoff",
      startMs: 83_400,
      durationMs: 200,
    },
    {
      id: "g4",
      parentId: "root",
      name: "generation 4",
      kind: "llm",
      startMs: 83_700,
      durationMs: 10_300,
      tokens: { in: 16_620, out: 1_410 },
      cost: 0.0333,
      detail: "terra-coder · temperature 0.2",
    },
  ],
}

/** A backend run that the budget guard stopped. */
export const RUN_RIVET: AgentRun = {
  id: "run-8e07",
  agent: who("rivet"),
  trigger: "task",
  status: "error",
  startedAt: "2026-12-05T09:38:12Z",
  durationMs: 7_850,
  tokensIn: 9_120,
  tokensOut: 410,
  cost: 0.016,
  model: "terra-coder",
  task: {
    key: "FRN-46",
    title: "Shopping-list sync endpoint",
    href: "/tasks/FRN-46",
  },
  steps: [
    {
      id: "r1",
      type: "message",
      role: "user",
      author: "Forge",
      content: "Apply the sync migration on staging, then run the API tests.",
    },
    {
      id: "r2",
      type: "plan",
      items: [
        { label: "Apply 0042_shopping_list_sync.sql on staging" },
        { label: "Run the API tests" },
      ],
    },
    { id: "r3", type: "tool", call: TOOL_FAILED },
    {
      id: "r4",
      type: "handoff",
      to: who("ledger"),
      reason: "Asked for a budget raise from $200 to $260.",
    },
  ],
  spans: [
    {
      id: "root",
      name: "task run",
      kind: "run",
      startMs: 0,
      durationMs: 7_850,
      status: "error",
    },
    {
      id: "g1",
      parentId: "root",
      name: "generation 1",
      kind: "llm",
      startMs: 150,
      durationMs: 6_900,
      tokens: { in: 9_120, out: 410 },
      cost: 0.016,
    },
    {
      id: "gb",
      parentId: "g1",
      name: "budget guard",
      kind: "guardrail",
      startMs: 7_100,
      durationMs: 35,
      status: "error",
      detail: "$201.50 of $200.00",
    },
    {
      id: "h1",
      parentId: "root",
      name: "handoff to Ledger",
      kind: "handoff",
      startMs: 7_600,
      durationMs: 120,
    },
  ],
}

/** A chat between the founder and the chief executive agent. */
export const CHAT: AgentChatMessage[] = [
  {
    id: "m1",
    role: "user",
    author: "Mira",
    content: "How are we doing on the Q1 plan?",
    at: "2026-12-05T10:12:00Z",
  },
  {
    id: "m2",
    role: "assistant",
    at: "2026-12-05T10:12:20Z",
    tools: [
      { id: "c1", tool: "goals.list", status: "success" },
      { id: "c2", tool: "budget.summary", status: "success" },
    ],
    content:
      "We are **on track** for two of three goals:\n\n- Weekly active households: 41,200 of 60,000 (69 %)\n- Shopping-list sync: in development, Rivet is blocked by his budget\n- Recipe library: 1,180 of 1,500 recipes\n\nSpend this month is **$1,068** of $1,555.",
  },
  {
    id: "m3",
    role: "user",
    author: "Mira",
    content: "Pause Echo until the campaign brief is approved.",
    at: "2026-12-05T10:14:00Z",
  },
  {
    id: "m4",
    role: "assistant",
    at: "2026-12-05T10:14:08Z",
    tools: [{ id: "c3", tool: "agents.pause", status: "success" }],
    content:
      "Echo is paused. I'll resume it once Beacon's brief is approved in the approvals inbox.",
  },
]

/** The words of a streamed answer, sent one by one in the chat example. */
export const STREAM_REPLY =
  "Rivet stopped at **$201.50** of a $200 budget while applying the sync migration. Ledger has a request to raise it to $260; approve it in the inbox and Rivet picks the task up on its next heartbeat."

/** Requests waiting for, or decided by, the humans. */
export const APPROVALS: ApprovalRequest[] = [
  {
    id: "ap-6",
    kind: "budget",
    title: "Raise Rivet's budget to $260",
    status: "pending",
    requester: who("rivet"),
    requestedAt: "2026-12-05T09:38:20Z",
    risk: "medium",
    reason:
      "The budget guard stopped me before the staging migration of the shopping-list sync. About $45 of work remains: the migration, the API tests and one review round.",
    budget: { scope: "Rivet · December", from: 200, to: 260, spent: 201.5 },
    task: {
      key: "FRN-46",
      title: "Shopping-list sync endpoint",
      href: "/tasks/FRN-46",
    },
    trail: [
      {
        id: "ap-6-1",
        actor: who("rivet"),
        action: "requested",
        at: "2026-12-05T09:38:20Z",
      },
      {
        id: "ap-6-2",
        actor: who("forge"),
        action: "commented",
        at: "2026-12-05T09:52:00Z",
        comment: "Supported: the sync is the main Q1 feature.",
      },
    ],
  },
  {
    id: "ap-5",
    kind: "action",
    title: "Rotate the production database credentials",
    status: "pending",
    requester: who("harbor"),
    requestedAt: "2026-12-05T10:05:40Z",
    risk: "high",
    reason:
      "The credentials are 90 days old. Rotating them restarts the API pods; I plan it for tonight's quiet hour with about 30 seconds of failed requests.",
    payload: {
      command: "db.rotate_credentials",
      database: "planner-prod",
      window: "2026-12-05T22:00:00Z",
      expectedDowntimeSeconds: 30,
      rollback: "keep the old credentials valid for 15 minutes",
    },
    task: {
      key: "FRN-49",
      title: "Rotate the database credentials",
      href: "/tasks/FRN-49",
    },
    trail: [
      {
        id: "ap-5-1",
        actor: who("harbor"),
        action: "requested",
        at: "2026-12-05T10:05:40Z",
      },
    ],
  },
  {
    id: "ap-4",
    kind: "hire",
    title: "Hire a mobile engineer",
    status: "pending",
    requester: who("forge"),
    requestedAt: "2026-12-05T08:41:00Z",
    risk: "medium",
    reason:
      "The iOS and Android shells lag two releases behind the web app. A dedicated agent would keep them in step and free Pixel for the planner.",
    hire: {
      name: "Mosaic",
      role: "Mobile engineer",
      model: "terra-coder",
      reportsTo: "Forge",
      budget: 180,
    },
    trail: [
      {
        id: "ap-4-1",
        actor: who("forge"),
        action: "requested",
        at: "2026-12-05T08:41:00Z",
      },
      {
        id: "ap-4-2",
        actor: who("ledger"),
        action: "commented",
        at: "2026-12-05T09:03:00Z",
        comment: "Fits the plan if Echo stays paused this month.",
      },
    ],
  },
  {
    id: "ap-3",
    kind: "budget",
    title: "Raise the marketing budget to $400",
    status: "pending",
    requester: who("ledger"),
    requestedAt: "2026-12-05T09:12:00Z",
    risk: "low",
    reason:
      "Beacon's team (Quill and Echo) will spend its $275 before the holiday campaign starts. The campaign is forecast to bring 3,000 sign-ups.",
    budget: { scope: "Marketing · December", from: 275, to: 400, spent: 170.6 },
    trail: [
      {
        id: "ap-3-1",
        actor: who("ledger"),
        action: "requested",
        at: "2026-12-05T09:12:00Z",
      },
    ],
  },
  {
    id: "ap-2",
    kind: "strategy",
    title: "Focus Q1 on households with children",
    status: "approved",
    requester: who("atlas"),
    requestedAt: "2026-12-03T15:20:00Z",
    reason:
      "Households with children plan more meals per week and convert twice as often. I propose to aim the Q1 goals and the campaign at them.",
    trail: [
      {
        id: "ap-2-1",
        actor: who("atlas"),
        action: "requested",
        at: "2026-12-03T15:20:00Z",
      },
      {
        id: "ap-2-2",
        actor: who("mira"),
        action: "commented",
        at: "2026-12-04T08:10:00Z",
        comment: "Keep single households in the onboarding, though.",
      },
      {
        id: "ap-2-3",
        actor: who("mira"),
        action: "approved",
        at: "2026-12-04T08:11:00Z",
      },
    ],
  },
  {
    id: "ap-1",
    kind: "action",
    title: "Publish posts without review",
    status: "rejected",
    requester: who("echo"),
    requestedAt: "2026-12-02T11:00:00Z",
    risk: "high",
    reason:
      "Reviews delay posts by about four hours. I would like to publish directly and have them reviewed afterwards.",
    payload: { permission: "social.publish", review: "after" },
    trail: [
      {
        id: "ap-1-1",
        actor: who("echo"),
        action: "requested",
        at: "2026-12-02T11:00:00Z",
      },
      {
        id: "ap-1-2",
        actor: who("tobin"),
        action: "rejected",
        at: "2026-12-02T13:30:00Z",
        comment: "Posts stay reviewed before they go out. Batch them instead.",
      },
    ],
  },
]
