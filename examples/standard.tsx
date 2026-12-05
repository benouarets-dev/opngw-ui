// Example data of the standard forms items (select box, multi-select, cards, breadcrumbs, …).
import {
  BoxIcon,
  CloudIcon,
  CpuIcon,
  DatabaseIcon,
  FolderIcon,
  GlobeIcon,
  HardDriveIcon,
  LayoutGridIcon,
  ListIcon,
  MailIcon,
  MessageSquareIcon,
  ServerIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  ZapIcon,
} from "lucide-react"

import type { Crumb } from "@/components/opngw/breadcrumbs"
import type { CardChoice } from "@/components/opngw/radio-cards"
import type { Segment } from "@/components/opngw/segmented-control"
import type { SelectOption } from "@/components/opngw/select-box"

/** Regions grouped by continent, one of them not available. */
export const regions: SelectOption[] = [
  {
    value: "eu-central",
    label: "Frankfurt",
    description: "eu-central",
    group: "Europe",
  },
  {
    value: "eu-west",
    label: "Dublin",
    description: "eu-west",
    group: "Europe",
  },
  {
    value: "eu-north",
    label: "Stockholm",
    description: "eu-north",
    group: "Europe",
  },
  {
    value: "us-east",
    label: "Virginia",
    description: "us-east",
    group: "North America",
  },
  {
    value: "us-west",
    label: "Oregon",
    description: "us-west",
    group: "North America",
  },
  {
    value: "ca-central",
    label: "Montréal",
    description: "ca-central",
    group: "North America",
    disabled: true,
  },
  {
    value: "ap-south",
    label: "Mumbai",
    description: "ap-south",
    group: "Asia Pacific",
  },
  {
    value: "ap-southeast",
    label: "Singapore",
    description: "ap-southeast",
    group: "Asia Pacific",
  },
  {
    value: "ap-northeast",
    label: "Tokyo",
    description: "ap-northeast",
    group: "Asia Pacific",
  },
  {
    value: "sa-east",
    label: "São Paulo",
    description: "sa-east",
    group: "South America",
  },
]

/** Resource kinds with Lucide icons and descriptions. */
export const resourceKinds: SelectOption[] = [
  {
    value: "app",
    label: "Application",
    description: "A container or a Worker behind the gateway",
    icon: BoxIcon,
  },
  {
    value: "database",
    label: "Database",
    description: "PostgreSQL or SQLite",
    icon: DatabaseIcon,
  },
  {
    value: "bucket",
    label: "Bucket",
    description: "S3-compatible object storage",
    icon: HardDriveIcon,
  },
  {
    value: "queue",
    label: "Queue",
    description: "At-least-once delivery",
    icon: ZapIcon,
  },
  {
    value: "mail",
    label: "Mail domain",
    description: "Sending and inbound routing",
    icon: MailIcon,
  },
  {
    value: "cdn",
    label: "Edge cache",
    description: "Not available on this plan",
    icon: GlobeIcon,
    disabled: true,
  },
]

/** Labels for a creatable multi-select. */
export const labelOptions: SelectOption[] = [
  { value: "production", label: "production" },
  { value: "staging", label: "staging" },
  { value: "internal", label: "internal" },
  { value: "billing", label: "billing" },
  { value: "frontend", label: "frontend" },
  { value: "backend", label: "backend" },
]

/** Permissions with groups and icons for the multi-select. */
export const scopes: SelectOption[] = [
  {
    value: "apps:read",
    label: "Read applications",
    group: "Applications",
    icon: BoxIcon,
  },
  {
    value: "apps:deploy",
    label: "Deploy applications",
    group: "Applications",
    icon: CloudIcon,
  },
  {
    value: "db:read",
    label: "Read databases",
    group: "Databases",
    icon: DatabaseIcon,
  },
  {
    value: "db:write",
    label: "Write databases",
    group: "Databases",
    icon: DatabaseIcon,
  },
  {
    value: "storage:read",
    label: "Read buckets",
    group: "Storage",
    icon: HardDriveIcon,
  },
  {
    value: "storage:write",
    label: "Write buckets",
    group: "Storage",
    icon: HardDriveIcon,
  },
  {
    value: "logs:read",
    label: "Read logs",
    group: "Observability",
    icon: ListIcon,
  },
  {
    value: "members:manage",
    label: "Manage members",
    group: "Organization",
    icon: ShieldCheckIcon,
  },
]

const REPOSITORIES = [
  "acme/shop-web",
  "acme/shop-api",
  "acme/checkout",
  "acme/payments",
  "acme/search",
  "acme/recommendations",
  "acme/mailer",
  "acme/auth",
  "acme/admin",
  "acme/docs",
  "acme/status-page",
  "acme/edge-proxy",
  "acme/image-resizer",
  "acme/analytics",
  "acme/billing",
  "acme/ledger",
  "acme/inventory",
  "acme/warehouse",
  "acme/notifications",
  "acme/feature-flags",
]

/** A fake server search over repositories: 400 ms latency, at most 8 results. */
export async function searchRepositories(
  query: string
): Promise<SelectOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  const q = query.trim().toLowerCase()
  return REPOSITORIES.filter((r) => r.includes(q))
    .slice(0, 8)
    .map((r) => ({ value: r, label: r, icon: FolderIcon }))
}

/** Plans as radio cards. */
export const planChoices: CardChoice[] = [
  {
    value: "hobby",
    title: "Hobby",
    description: "1 vCPU, 512 MB, sleeps when idle",
    icon: ZapIcon,
    badge: "Free",
  },
  {
    value: "pro",
    title: "Pro",
    description: "2 vCPU, 4 GB, always on",
    icon: ServerIcon,
    badge: "€20/mo",
  },
  {
    value: "scale",
    title: "Scale",
    description: "8 vCPU, 16 GB, autoscaling",
    icon: CpuIcon,
    badge: "€90/mo",
  },
]

/** Notification channels as checkbox cards. */
export const channelChoices: CardChoice[] = [
  {
    value: "email",
    title: "E-mail",
    description: "To every member of the organization",
    icon: MailIcon,
  },
  {
    value: "chat",
    title: "Chat",
    description: "Posted into a room of your choice",
    icon: MessageSquareIcon,
  },
  {
    value: "push",
    title: "Push",
    description: "On phones with the opngw app",
    icon: SmartphoneIcon,
    badge: "Beta",
  },
  {
    value: "webhook",
    title: "Webhook",
    description: "Signed POST to your endpoint",
    icon: GlobeIcon,
    disabled: true,
  },
]

/** View modes with icons. */
export const viewSegments: Segment[] = [
  { value: "grid", label: "Grid", icon: LayoutGridIcon },
  { value: "list", label: "List", icon: ListIcon },
]

/** Periods as plain labels. */
export const periodSegments: Segment[] = [
  { value: "1h", label: "1h" },
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
]

/** A deep trail for the breadcrumbs. */
export const trail: Crumb[] = [
  { label: "acme", href: "#", icon: GlobeIcon },
  { label: "production", href: "#" },
  { label: "Applications", href: "#" },
  { label: "shop-web", href: "#" },
  { label: "Deployments", href: "#" },
  { label: "d-7f3a9c2", href: "#" },
]

/** Team members for the avatar group. */
export const team = [
  { name: "Ada Lovelace", email: "ada@acme.example" },
  { name: "Grace Hopper", email: "grace@acme.example" },
  { name: "Alan Turing", email: "alan@acme.example" },
  { name: "Katherine Johnson", email: "katherine@acme.example" },
  { name: "Linus Torvalds", email: "linus@acme.example" },
  { name: "Margaret Hamilton", email: "margaret@acme.example" },
  { name: "Dennis Ritchie", email: "dennis@acme.example" },
]
