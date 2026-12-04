// Mock application for the diagram examples and the application overview block.
import {
  BoxIcon,
  CogIcon,
  DatabaseIcon,
  HardDriveIcon,
  KeyRoundIcon,
  ServerCogIcon,
} from "lucide-react"

import type { DiagramComponent } from "@/components/opngw/app-diagram"
import type { BindingGroup } from "@/components/opngw/binding-list"

export const DOMAINS = [
  "shop.acme.example",
  "api.acme.example",
  "*.preview.acme.example",
]

export const ROUTES = [
  { key: "web", path: "shop.acme.example/", tag: "production" },
  { key: "api", path: "api.acme.example/v1", tag: "production" },
  { key: "preview", path: "*.preview.acme.example/", tag: "preview" },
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
