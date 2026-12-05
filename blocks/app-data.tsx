// Mock application for the diagram examples and the application overview block.
import {
  BoxIcon,
  CogIcon,
  CreditCardIcon,
  DatabaseIcon,
  HardDriveIcon,
  KeyRoundIcon,
  ServerCogIcon,
} from "lucide-react"

import type {
  DiagramComponent,
  DiagramResource,
} from "@/components/opngw/app-diagram"
import type { BindingGroup } from "@/components/opngw/binding-list"

export const DOMAINS = [
  "shop.acme.example",
  "api.acme.example",
  "*.preview.acme.example",
]

export const ROUTES = [
  {
    key: "web",
    path: "shop.acme.example/",
    tag: "production",
    component: "web",
  },
  {
    key: "api",
    path: "api.acme.example/v1",
    tag: "production",
    component: "api",
  },
  {
    key: "preview",
    path: "*.preview.acme.example/",
    tag: "preview",
    component: "web",
  },
]

const code = (text: string) => <code className="font-mono text-xs">{text}</code>

export const COMPONENTS: DiagramComponent[] = [
  {
    name: "web",
    icon: BoxIcon,
    state: "live",
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "Application" },
          { label: "Image", value: code("shop-web@3f9a1c2b7d4e") },
          { label: "Replicas", value: "3 of 3 up" },
          { label: "Port", value: "3000" },
          { label: "Exposure", value: "Public · 2 routes" },
        ],
      },
      { title: "Observability", rows: [{ label: "Logs", value: "View" }] },
    ],
  },
  {
    name: "api",
    icon: ServerCogIcon,
    state: "deploying",
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "API" },
          { label: "Image", value: code("shop-api@91be04aa13f0") },
          { label: "Replicas", value: "1 of 2 up" },
          { label: "Port", value: "8080" },
          { label: "Exposure", value: "Public · 1 route" },
        ],
      },
    ],
  },
  {
    name: "queue",
    icon: CogIcon,
    state: "live",
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "Worker" },
          { label: "Replicas", value: "1 of 1 up" },
          { label: "Exposure", value: "Internal" },
        ],
      },
    ],
  },
]

export const BINDINGS: BindingGroup[] = [
  {
    component: "web",
    bindings: [
      {
        name: "ASSETS",
        kind: "Bucket",
        target: { label: "shop-assets", href: "#", icon: HardDriveIcon },
      },
      {
        name: "SESSIONS",
        kind: "KV namespace",
        target: { label: "sessions", icon: KeyRoundIcon },
      },
    ],
  },
  {
    component: "api",
    bindings: [
      {
        name: "DATABASE",
        kind: "PostgreSQL 18",
        target: { label: "orders", href: "#", icon: DatabaseIcon },
      },
      { name: "PAYMENTS", kind: "OIDC" },
    ],
  },
]

// A fuller application for the architecture diagram: two routes, the gateway, three
// components, PostgreSQL, a bucket, a queue, KV and an external API.

/** Recent values of a metric, deterministic so server and client render the same. */
const series = (base: number, swing: number, seed: number) =>
  Array.from(
    { length: 24 },
    (_, i) =>
      Math.round(
        (base +
          swing * Math.sin((i + seed) / 2.6) +
          (swing / 3) * Math.cos(i * seed)) *
          10
      ) / 10
  )

export const ARCH_DOMAINS = ["shop.acme.example", "api.acme.example"]

export const ARCH_ROUTES = [
  {
    key: "web",
    path: "shop.acme.example/",
    tag: "production",
    component: "web",
  },
  {
    key: "api",
    path: "api.acme.example/v1",
    tag: "production",
    component: "api",
  },
]

export const ARCH_COMPONENTS: DiagramComponent[] = [
  {
    name: "web",
    icon: BoxIcon,
    state: "live",
    fact: "3 of 3 up",
    environment: "production",
    version: "v3.4.1",
    replicas: "3 replicas",
    href: "#",
    metrics: [
      { label: "rps", value: "412", values: series(400, 60, 1) },
      { label: "p95", value: "84 ms", values: series(80, 12, 2) },
      {
        label: "errors",
        value: "0.1%",
        values: series(0.2, 0.1, 3),
        tone: "success",
      },
    ],
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "Application" },
          { label: "Image", value: code("shop-web@3f9a1c2b7d4e") },
          { label: "Port", value: "3000" },
        ],
      },
    ],
  },
  {
    name: "api",
    icon: ServerCogIcon,
    state: "deploying",
    fact: "1 of 2 up",
    environment: "production",
    version: "v2.9.0",
    replicas: "2 replicas",
    href: "#",
    metrics: [
      { label: "rps", value: "128", values: series(120, 30, 4) },
      {
        label: "p95",
        value: "212 ms",
        values: series(190, 40, 5),
        tone: "warning",
      },
      {
        label: "errors",
        value: "1.8%",
        values: series(1.5, 0.8, 6),
        tone: "danger",
      },
    ],
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "API" },
          { label: "Image", value: code("shop-api@91be04aa13f0") },
          { label: "Port", value: "8080" },
        ],
      },
    ],
  },
  {
    name: "fulfilment",
    icon: CogIcon,
    state: "degraded",
    fact: "Worker",
    environment: "production",
    version: "v1.12.3",
    replicas: "1 replica",
    href: "#",
    metrics: [
      { label: "jobs/s", value: "34", values: series(30, 10, 7) },
      {
        label: "backlog",
        value: "1.2k",
        values: series(900, 300, 8),
        tone: "warning",
      },
    ],
    sections: [
      {
        title: "Runtime",
        rows: [
          { label: "Kind", value: "Worker" },
          { label: "Exposure", value: "Internal" },
        ],
      },
    ],
  },
]

export const ARCH_RESOURCES: DiagramResource[] = [
  {
    id: "orders",
    name: "orders",
    kind: "database",
    type: "PostgreSQL 18",
    icon: DatabaseIcon,
    state: "live",
    fact: "PostgreSQL 18",
    version: "18.1",
    replicas: "1 primary · 1 replica",
    href: "#",
    metrics: [
      { label: "qps", value: "860", values: series(820, 120, 9) },
      { label: "p95", value: "6 ms", values: series(6, 2, 10) },
    ],
  },
  {
    id: "shop-assets",
    name: "shop-assets",
    kind: "bucket",
    type: "Bucket",
    icon: HardDriveIcon,
    state: "live",
    fact: "18.4 GB",
    href: "#",
  },
  {
    id: "order-events",
    name: "order-events",
    kind: "queue",
    type: "Queue",
    state: "degraded",
    fact: "1.2k waiting",
    href: "#",
  },
  {
    id: "sessions",
    name: "sessions",
    kind: "kv",
    type: "KV namespace",
    icon: KeyRoundIcon,
    state: "live",
    fact: "52k keys",
  },
  {
    id: "stripe",
    name: "api.stripe.com",
    kind: "external",
    type: "External API",
    icon: CreditCardIcon,
    fact: "HTTPS",
  },
]

export const ARCH_BINDINGS: BindingGroup[] = [
  {
    component: "web",
    bindings: [
      { name: "ASSETS", kind: "Bucket", resource: "shop-assets" },
      { name: "SESSIONS", kind: "KV namespace", resource: "sessions" },
    ],
  },
  {
    component: "api",
    bindings: [
      { name: "DATABASE", kind: "PostgreSQL 18", resource: "orders" },
      { name: "SESSIONS", kind: "KV namespace", resource: "sessions" },
      { name: "ORDER_EVENTS", kind: "Queue", resource: "order-events" },
      { name: "STRIPE", kind: "External API", resource: "stripe" },
    ],
  },
  {
    component: "fulfilment",
    bindings: [
      { name: "DATABASE", kind: "PostgreSQL 18", resource: "orders" },
      {
        name: "ORDER_EVENTS",
        kind: "Queue consumer",
        resource: "order-events",
      },
    ],
  },
]
