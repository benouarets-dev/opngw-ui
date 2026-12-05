// Example data of the console building blocks (environment, roles, activity, billing):
// deterministic, so screenshots are stable.
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  GitBranchIcon,
  RocketIcon,
  ShieldIcon,
  UserPlusIcon,
} from "lucide-react"

import type { ActivityDay } from "@/components/opngw/activity-feed"
import type { EnvVariable } from "@/components/opngw/env-editor"
import type { NotificationItem } from "@/components/opngw/notification-center"
import type {
  PermissionGroup,
  PermissionRole,
} from "@/components/opngw/permission-matrix"
import type { Plan } from "@/components/opngw/plan-picker"
import type { TreeNode } from "@/components/opngw/tree-view"
import type { UsageItem } from "@/components/opngw/usage-meter"

const ada = { name: "Ada Byron", email: "ada@example.com" }
const grace = { name: "Grace Hopper", email: "grace@example.com" }
const system = { name: "opngw", email: "system@opngw.com" }

export const envVariables: EnvVariable[] = [
  { key: "NODE_ENV", value: "production" },
  { key: "API_URL", value: "https://api.example.com" },
  { key: "DATABASE_URL", value: "", secret: true },
  { key: "LOG_LEVEL", value: "info" },
]

export const roles: PermissionRole[] = [
  { id: "owner", name: "Owner", locked: true },
  { id: "admin", name: "Admin" },
  { id: "developer", name: "Developer" },
  { id: "viewer", name: "Viewer" },
]

export const permissionGroups: PermissionGroup[] = [
  {
    id: "apps",
    name: "Applications",
    permissions: [
      { id: "apps.read", name: "View applications" },
      {
        id: "apps.deploy",
        name: "Deploy",
        description: "Create deployments and roll back",
      },
      { id: "apps.delete", name: "Delete applications" },
    ],
  },
  {
    id: "db",
    name: "Databases",
    permissions: [
      { id: "db.read", name: "Query data" },
      { id: "db.write", name: "Change data and schema" },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    permissions: [
      { id: "billing.read", name: "View invoices" },
      { id: "billing.manage", name: "Change plan and payment method" },
    ],
  },
]

const all = permissionGroups.flatMap((g) => g.permissions.map((p) => p.id))

export const grants = {
  owner: all,
  admin: all.filter((p) => p !== "billing.manage"),
  developer: ["apps.read", "apps.deploy", "db.read", "db.write"],
  viewer: ["apps.read", "db.read"],
}

export const activity: ActivityDay[] = [
  {
    label: "Today",
    events: [
      {
        id: "a1",
        actor: ada,
        action: "deployed",
        target: { label: "shop-web", href: "#" },
        time: "10:42",
        timestamp: "2026-12-05T10:42:00Z",
        detail: "main @ 4f2c9e1 · Pay with a saved card in one step",
      },
      {
        id: "a2",
        actor: system,
        icon: CheckCircle2Icon,
        tone: "success",
        action: "renewed the certificate for",
        target: { label: "shop.example.com" },
        time: "09:15",
      },
      {
        id: "a3",
        actor: grace,
        action: "changed DATABASE_URL in",
        target: { label: "shop-api", href: "#" },
        time: "08:03",
      },
    ],
  },
  {
    label: "Dec 4",
    events: [
      {
        id: "a4",
        actor: ada,
        icon: UserPlusIcon,
        action: "invited",
        target: { label: "katherine@example.com" },
        time: "16:20",
      },
      {
        id: "a5",
        actor: system,
        icon: AlertTriangleIcon,
        tone: "warning",
        action: "reached 85 % of the build minutes of",
        target: { label: "Acme" },
        time: "07:00",
      },
    ],
  },
]

export const notifications: NotificationItem[] = [
  {
    id: "n1",
    title: "Deployment succeeded",
    body: "shop-web is live on main @ 4f2c9e1.",
    time: "2 min ago",
    href: "#",
    icon: RocketIcon,
    tone: "success",
  },
  {
    id: "n2",
    title: "Build minutes at 85 %",
    body: "Upgrade or wait for the reset on Jan 1.",
    time: "3 h ago",
    href: "#",
    icon: AlertTriangleIcon,
    tone: "warning",
  },
  {
    id: "n3",
    title: "New sign-in from Berlin",
    body: "Chrome on macOS. Not you? Revoke the session.",
    time: "Yesterday",
    href: "#",
    icon: ShieldIcon,
    read: true,
  },
  {
    id: "n4",
    title: "Grace Hopper opened a pull request",
    body: "feature/search-typos → main",
    time: "Dec 3",
    href: "#",
    icon: GitBranchIcon,
    read: true,
  },
]

export const manifestBefore = `name: shop-web
runtime: node22
build:
  command: pnpm build
  output: .next
env:
  LOG_LEVEL: info
  API_URL: https://api.example.com
scale:
  min: 1
  max: 3
routes:
  - path: /
  - path: /api/*
    service: shop-api
health: /healthz`

export const manifestAfter = `name: shop-web
runtime: node24
build:
  command: pnpm build
  output: .next
env:
  LOG_LEVEL: warn
  API_URL: https://api.example.com
scale:
  min: 2
  max: 6
routes:
  - path: /
  - path: /api/*
    service: shop-api
health: /healthz`

export const fileTree: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "src/app",
        label: "app",
        children: [
          { id: "src/app/page.tsx", label: "page.tsx", meta: "2.1 kB" },
          { id: "src/app/layout.tsx", label: "layout.tsx", meta: "1.4 kB" },
        ],
      },
      {
        id: "src/lib",
        label: "lib",
        children: [{ id: "src/lib/db.ts", label: "db.ts", meta: "880 B" }],
      },
    ],
  },
  {
    id: "public",
    label: "public",
    children: [{ id: "public/logo.svg", label: "logo.svg", meta: "3.2 kB" }],
  },
  { id: "opngw.yaml", label: "opngw.yaml", meta: "412 B" },
  { id: "package.json", label: "package.json", meta: "1.1 kB" },
]

export const usage: UsageItem[] = [
  {
    id: "requests",
    label: "Requests",
    used: 3_200_000,
    limit: 5_000_000,
    display: "3.2 M of 5 M",
  },
  {
    id: "storage",
    label: "Storage",
    used: 12.4,
    limit: 50,
    display: "12.4 GB of 50 GB",
  },
  {
    id: "build",
    label: "Build minutes",
    used: 1_710,
    limit: 2_000,
    display: "1,710 of 2,000 min",
    note: "Resets Jan 1",
  },
  {
    id: "egress",
    label: "Egress",
    used: 118,
    limit: 100,
    display: "118 GB of 100 GB",
    note: "18 GB above the plan at €0.02 per GB",
  },
]

export const plans: Plan[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "For side projects.",
    price: { monthly: "€0" },
    unit: "forever",
    features: ["1 project", "100 GB egress", "Community support"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For teams shipping to production.",
    price: { monthly: "€20", yearly: "€200" },
    unit: "per seat",
    badge: "Popular",
    features: [
      "Unlimited projects",
      "1 TB egress",
      "Preview deployments",
      "E-mail support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For organizations with compliance needs.",
    price: { monthly: "Custom" },
    features: [
      "SSO and SCIM",
      "Audit log export",
      "99.99 % SLA",
      "Dedicated support",
    ],
    contactHref: "#",
  },
]
