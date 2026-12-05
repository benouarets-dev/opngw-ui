// Example data of the project-management items (boards, backlog, roadmap): deterministic, so
// screenshots are stable.
import type { BacklogSection } from "@/components/opngw/backlog-list"
import type { BurndownPoint } from "@/components/opngw/burndown-chart"
import type {
  IssueDetailData,
  IssueStatusOption,
} from "@/components/opngw/issue-detail"
import type { IssueSummary } from "@/components/opngw/issue-card"
import type { KanbanColumn } from "@/components/opngw/kanban-board"
import type { RoadmapItem } from "@/components/opngw/roadmap-timeline"
import type { ThreadEntry } from "@/components/opngw/ticket-thread"

export const people = {
  ada: { name: "Ada Byron", email: "ada@example.com" },
  grace: { name: "Grace Hopper", email: "grace@example.com" },
  alan: { name: "Alan Turing", email: "alan@example.com" },
  katherine: { name: "Katherine Johnson", email: "katherine@example.com" },
}

export const epics = {
  checkout: { name: "New checkout", color: "bg-violet-500" },
  search: { name: "Search", color: "bg-amber-500" },
  accounts: { name: "Accounts", color: "bg-teal-500" },
}

function issue(
  n: number,
  title: string,
  rest: Partial<IssueSummary> = {}
): IssueSummary {
  return {
    id: `i${n}`,
    key: `WEB-${n}`,
    title,
    href: "#",
    type: "story",
    priority: "medium",
    status: "To do",
    statusCategory: "todo",
    ...rest,
  }
}

const inProgress = {
  status: "In progress",
  statusCategory: "in_progress",
} as const
const inReview = { status: "In review", statusCategory: "in_progress" } as const
const done = { status: "Done", statusCategory: "done" } as const

export const sprintIssues: IssueSummary[] = [
  issue(142, "Pay with a saved card in one step", {
    epic: epics.checkout,
    estimate: 5,
    priority: "high",
    assignee: people.ada,
    labels: ["frontend"],
    subtasks: { done: 2, total: 4 },
    ...inProgress,
  }),
  issue(147, "Address form loses the postcode on back navigation", {
    type: "bug",
    epic: epics.checkout,
    estimate: 2,
    priority: "highest",
    assignee: people.grace,
    due: "Dec 6",
    overdue: true,
    ...inProgress,
  }),
  issue(151, "Typo-tolerant product search", {
    epic: epics.search,
    estimate: 8,
    assignee: people.alan,
    labels: ["backend", "search"],
    ...inReview,
  }),
  issue(138, "Order confirmation e-mail with invoice PDF", {
    type: "task",
    epic: epics.checkout,
    estimate: 3,
    assignee: people.katherine,
    ...done,
  }),
  issue(139, "Sign in with a passkey", {
    epic: epics.accounts,
    estimate: 5,
    priority: "high",
    assignee: people.ada,
    subtasks: { done: 3, total: 3 },
    ...done,
  }),
  issue(153, "Search suggestions while typing", {
    epic: epics.search,
    estimate: 3,
    priority: "low",
    labels: ["frontend"],
  }),
  issue(155, "Rate limit the coupon endpoint", {
    type: "task",
    epic: epics.checkout,
    estimate: 2,
    priority: "high",
    assignee: people.grace,
    due: "Dec 11",
  }),
  issue(156, "Empty cart shows a spinner forever", {
    type: "bug",
    estimate: 1,
    labels: ["frontend"],
  }),
]

const byKey = (key: string) => sprintIssues.find((i) => i.key === key)!

export const boardColumns: KanbanColumn[] = [
  {
    id: "todo",
    title: "To do",
    category: "todo",
    issues: [byKey("WEB-153"), byKey("WEB-155"), byKey("WEB-156")],
  },
  {
    id: "progress",
    title: "In progress",
    category: "in_progress",
    limit: 2,
    issues: [byKey("WEB-142"), byKey("WEB-147")],
  },
  {
    id: "review",
    title: "In review",
    category: "in_progress",
    limit: 2,
    issues: [byKey("WEB-151")],
  },
  {
    id: "done",
    title: "Done",
    category: "done",
    issues: [byKey("WEB-138"), byKey("WEB-139")],
  },
]

export const backlogSections: BacklogSection[] = [
  {
    id: "s14",
    name: "WEB Sprint 14",
    meta: "Dec 2 – Dec 13",
    active: true,
    issues: sprintIssues,
  },
  {
    id: "s15",
    name: "WEB Sprint 15",
    meta: "Dec 16 – Jan 3",
    issues: [
      issue(158, "Gift cards at checkout", {
        epic: epics.checkout,
        estimate: 8,
        priority: "high",
      }),
      issue(160, "Filter search results by price", {
        epic: epics.search,
        estimate: 5,
        assignee: people.alan,
      }),
    ],
  },
  {
    id: "backlog",
    name: "Backlog",
    issues: [
      issue(161, "Delete my account", {
        epic: epics.accounts,
        estimate: 5,
        labels: ["gdpr"],
      }),
      issue(162, "Search analytics dashboard", {
        type: "task",
        epic: epics.search,
        priority: "low",
      }),
      issue(164, "Checkout fails for postcodes with a space", {
        type: "bug",
        epic: epics.checkout,
        estimate: 1,
        priority: "high",
      }),
      issue(165, "Two-factor recovery codes", {
        epic: epics.accounts,
        estimate: 3,
        priority: "lowest",
      }),
    ],
  },
]

export const workflow: IssueStatusOption[] = [
  { value: "To do", label: "To do", category: "todo" },
  { value: "In progress", label: "In progress", category: "in_progress" },
  { value: "In review", label: "In review", category: "in_progress" },
  { value: "Done", label: "Done", category: "done" },
]

export const issueDetail: IssueDetailData = {
  key: "WEB-142",
  title: "Pay with a saved card in one step",
  type: "story",
  priority: "high",
  status: "In progress",
  statusCategory: "in_progress",
  assignee: people.ada,
  reporter: people.katherine,
  estimate: 5,
  sprint: "WEB Sprint 14",
  labels: ["frontend", "payments"],
  due: "Dec 12, 2026",
  description: (
    <>
      <p>
        Returning customers pay with their saved card without re-entering it:
        one tap on the cart page confirms the order.
      </p>
      <ul>
        <li>Only cards saved with the customer&apos;s consent.</li>
        <li>3-D Secure runs in a dialog when the bank asks for it.</li>
        <li>The order confirmation names the card (brand and last four).</li>
      </ul>
    </>
  ),
  created: "Nov 28, 2026",
  updated: "2 hours ago",
  project: { name: "Web shop", href: "#" },
  epic: { key: "WEB-120", name: "New checkout", href: "#" },
  subtasks: [
    {
      id: "s1",
      key: "WEB-143",
      title: "Store the card token with the customer",
      href: "#",
      done: true,
    },
    {
      id: "s2",
      key: "WEB-144",
      title: "One-step confirmation screen",
      href: "#",
      done: true,
    },
    {
      id: "s3",
      key: "WEB-145",
      title: "3-D Secure challenge in a dialog",
      href: "#",
    },
    {
      id: "s4",
      key: "WEB-146",
      title: "Remove a saved card in the account",
      href: "#",
    },
  ],
  links: [
    {
      id: "l1",
      key: "WEB-147",
      title: "Address form loses the postcode on back navigation",
      href: "#",
      type: "bug",
      relation: "is blocked by",
    },
    {
      id: "l2",
      key: "WEB-139",
      title: "Sign in with a passkey",
      href: "#",
      type: "story",
      relation: "relates to",
      done: true,
    },
  ],
}

export const issueActivity: ThreadEntry[] = [
  {
    id: "a1",
    kind: "event",
    author: "Katherine Johnson",
    time: "Nov 28",
    body: "Katherine Johnson created the issue",
  },
  {
    id: "a2",
    kind: "message",
    author: "Ada Byron",
    role: "agent",
    time: "Dec 3, 10:12",
    body: "The token is stored per customer now. Next: the confirmation screen.",
  },
  {
    id: "a3",
    kind: "event",
    author: "Ada Byron",
    time: "Dec 4",
    body: "Ada Byron moved the issue from To do to In progress",
  },
  {
    id: "a4",
    kind: "message",
    author: "Grace Hopper",
    role: "agent",
    time: "2 hours ago",
    body: "WEB-147 blocks the end-to-end test; I'll have a fix today.",
  },
]

export const burndown: BurndownPoint[] = [
  { day: "Dec 2", remaining: 29, scope: 29 },
  { day: "Dec 3", remaining: 29, scope: 29 },
  { day: "Dec 4", remaining: 26, scope: 29 },
  { day: "Dec 5", remaining: 24, scope: 32 },
  { day: "Dec 6", remaining: 21, scope: 32 },
  { day: "Dec 9", scope: 32 },
  { day: "Dec 10" },
  { day: "Dec 11" },
  { day: "Dec 12" },
  { day: "Dec 13" },
]

export const roadmap: RoadmapItem[] = [
  {
    id: "e1",
    name: "New checkout",
    meta: "WEB-120",
    href: "#",
    start: "2026-11-02",
    end: "2027-01-22",
    progress: 0.55,
    color: "bg-violet-500",
    children: [
      {
        id: "e1a",
        name: "Saved cards",
        start: "2026-11-16",
        end: "2026-12-13",
        progress: 0.6,
      },
      {
        id: "e1b",
        name: "Gift cards",
        start: "2026-12-16",
        end: "2027-01-22",
        progress: 0,
      },
    ],
  },
  {
    id: "e2",
    name: "Search",
    meta: "WEB-121",
    href: "#",
    start: "2026-11-23",
    end: "2027-02-12",
    progress: 0.3,
    color: "bg-amber-500",
  },
  {
    id: "e3",
    name: "Accounts",
    meta: "WEB-122",
    href: "#",
    start: "2026-10-05",
    end: "2026-12-06",
    progress: 0.9,
    color: "bg-teal-500",
  },
  {
    id: "e4",
    name: "Mobile app",
    meta: "WEB-130",
    href: "#",
    start: "2027-01-11",
    end: "2027-03-31",
    progress: 0,
    color: "bg-sky-500",
  },
]
