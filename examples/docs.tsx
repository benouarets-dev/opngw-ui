// Example data of the docs items and blocks: a small documentation site for a deployment
// platform, with areas, a sidebar, headings, a search index, code and a diagram. Deterministic,
// so screenshots are stable.
import {
  BookOpenIcon,
  BracesIcon,
  RocketIcon,
  ServerIcon,
  SquareTerminalIcon,
  WorkflowIcon,
} from "lucide-react"

import type { DocsArea } from "@/components/opngw/area-nav"
import type { DocsAreaCard } from "@/components/opngw/docs-area-cards"
import type { DocsSearchEntry } from "@/components/opngw/docs-search"
import type { DocsNavSection } from "@/components/opngw/docs-sidebar"
import type { PageHeading } from "@/components/opngw/on-this-page"

export const docsAreas: DocsArea[] = [
  { title: "Guides", href: "/guides" },
  { title: "Platform", href: "/platform" },
  { title: "CLI", href: "/cli" },
  { title: "API", href: "/api" },
  { title: "SDKs", href: "/sdks" },
]

/** The page the examples are "on". */
export const docsCurrent = "/guides/deploy/docker"

export const docsSections: DocsNavSection[] = [
  {
    title: "Get started",
    links: [
      { title: "Introduction", href: "/guides" },
      { title: "Quickstart", href: "/guides/quickstart" },
      { title: "Concepts", href: "/guides/concepts" },
    ],
  },
  {
    title: "Deploy",
    links: [
      {
        title: "Deploy an application",
        href: "/guides/deploy",
        links: [
          { title: "From a repository", href: "/guides/deploy/git" },
          { title: "With Docker", href: "/guides/deploy/docker" },
          { title: "Workers", href: "/guides/deploy/workers", badge: "Beta" },
        ],
      },
      { title: "Domains and TLS", href: "/guides/domains" },
      { title: "Environment variables", href: "/guides/env" },
    ],
  },
  {
    title: "Operate",
    collapsible: true,
    defaultOpen: false,
    links: [
      { title: "Logs", href: "/guides/logs" },
      { title: "Metrics and alerts", href: "/guides/metrics" },
      { title: "Rollbacks", href: "/guides/rollbacks", badge: "New" },
    ],
  },
]

export const docsHeadings: PageHeading[] = [
  { id: "before-you-start", title: "Before you start", depth: 2 },
  { id: "build-the-image", title: "Build the image", depth: 2 },
  { id: "push-and-deploy", title: "Push and deploy", depth: 2 },
  { id: "configuration", title: "Configuration", depth: 2 },
  { id: "health-checks", title: "Health checks", depth: 3 },
  { id: "how-a-deployment-flows", title: "How a deployment flows", depth: 2 },
  { id: "next-steps", title: "Next steps", depth: 2 },
]

export const docsSearchIndex: DocsSearchEntry[] = [
  {
    title: "Quickstart",
    href: "/guides/quickstart",
    section: "Guides",
    description: "Deploy your first application in five minutes.",
  },
  {
    title: "Deploy with Docker",
    href: "/guides/deploy/docker",
    section: "Guides",
    description: "Build an image, push it to the registry and deploy it.",
    keywords: ["container", "image", "Dockerfile"],
  },
  {
    title: "Deploy with Docker",
    heading: "Health checks",
    href: "/guides/deploy/docker#health-checks",
    section: "Guides",
  },
  {
    title: "Domains and TLS",
    href: "/guides/domains",
    section: "Guides",
    description: "Custom domains with automatic certificates.",
  },
  {
    title: "Environment variables",
    href: "/guides/env",
    section: "Guides",
    description: "Configuration and secrets per environment.",
    keywords: ["secrets", "config"],
  },
  {
    title: "Rollbacks",
    href: "/guides/rollbacks",
    section: "Guides",
    description: "Return to an earlier deployment in one step.",
  },
  {
    title: "opngw deploy",
    href: "/cli/deploy",
    section: "CLI",
    description: "Deploys the application in the current directory.",
  },
  {
    title: "opngw logs",
    href: "/cli/logs",
    section: "CLI",
    description: "Streams the logs of an application.",
  },
  {
    title: "Deployments",
    href: "/api/deployments",
    section: "API",
    description: "Create, list and roll back deployments.",
  },
  {
    title: "TypeScript SDK",
    href: "/sdks/typescript",
    section: "SDKs",
    description: "Bindings, queues and storage from TypeScript.",
  },
]

export const docsAreaCards: DocsAreaCard[] = [
  {
    title: "Guides",
    href: "/guides",
    icon: <BookOpenIcon />,
    description: "Step by step from the first deployment to production.",
    links: [
      { title: "Quickstart", href: "/guides/quickstart" },
      { title: "Deploy with Docker", href: "/guides/deploy/docker" },
    ],
  },
  {
    title: "Platform",
    href: "/platform",
    icon: <ServerIcon />,
    description: "Install and run the platform on your own servers.",
    links: [{ title: "Requirements", href: "/platform/requirements" }],
  },
  {
    title: "CLI",
    href: "/cli",
    icon: <SquareTerminalIcon />,
    description: "Every command of the command line, with examples.",
    links: [{ title: "opngw deploy", href: "/cli/deploy" }],
  },
  {
    title: "API",
    href: "/api",
    icon: <BracesIcon />,
    description: "The HTTP API: authentication, resources and errors.",
  },
  {
    title: "SDKs",
    href: "/sdks",
    icon: <WorkflowIcon />,
    description: "TypeScript, Go, Python and Rust, feature for feature.",
  },
  {
    title: "Changelog",
    href: "/changelog",
    icon: <RocketIcon />,
    description: "What changed in every release.",
  },
]

export const docsDockerfile = `FROM node:22-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.output ./
EXPOSE 3000
CMD ["node", "server/index.mjs"]`

export const docsConfig = `name: shop
build:
  dockerfile: Dockerfile # [!code highlight]
port: 3000
health:
  path: /healthz # [!code ++]
  interval: 10s # [!code ++]
  timeout: 2s
replicas: 1 # [!code --]
replicas: 2 # [!code ++]`

export const docsTypeScript = `import { opngw } from "@opngw/sdk"

const deployment = await opngw.deployments.create({
  application: "shop",
  image: "registry.example.com/shop:1.4.0",
})
console.log(deployment.url)`

export const docsGo = `client := opngw.New()
deployment, err := client.Deployments.Create(ctx, opngw.DeploymentInput{
	Application: "shop",
	Image:       "registry.example.com/shop:1.4.0",
})
if err != nil {
	log.Fatal(err)
}
fmt.Println(deployment.URL)`

export const docsPython = `from opngw import Client

client = Client()
deployment = client.deployments.create(
    application="shop",
    image="registry.example.com/shop:1.4.0",
)
print(deployment.url)`

/** One command per package manager, for synced code tabs. */
export const docsInstall: Record<string, string> = {
  pnpm: "pnpm add @opngw/sdk",
  npm: "npm install @opngw/sdk",
  yarn: "yarn add @opngw/sdk",
  bun: "bun add @opngw/sdk",
}

const box = (x: number, label: string, sub: string) => `
  <g>
    <rect x="${x}" y="40" width="150" height="64" rx="10" style="fill:color-mix(in srgb, var(--foreground) 4%, var(--background));stroke:color-mix(in srgb, var(--foreground) 24%, var(--background))" />
    <text x="${x + 75}" y="68" text-anchor="middle" style="fill:var(--foreground);font:600 14px var(--font-sans, system-ui)">${label}</text>
    <text x="${x + 75}" y="88" text-anchor="middle" style="fill:var(--muted-foreground);font:12px var(--font-sans, system-ui)">${sub}</text>
  </g>`

const arrow = (x: number) =>
  `<line x1="${x + 154}" y1="72" x2="${x + 214}" y2="72" marker-end="url(#docs-arrow)" style="stroke:color-mix(in srgb, var(--foreground) 45%, var(--background));stroke-width:1.5" />`

/**
 * A pre-rendered diagram (as a Mermaid render at build time would produce): colors from the
 * theme's CSS variables, so one SVG serves light and dark.
 */
export const docsDiagramSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 144" role="img" aria-labelledby="docs-flow-title"><title id="docs-flow-title">Deployment flow</title><defs><marker id="docs-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:color-mix(in srgb, var(--foreground) 45%, var(--background))" /></marker></defs>${box(10, "opngw deploy", "CLI or CI")}${arrow(10)}${box(230, "Registry", "image pushed")}${arrow(230)}${box(450, "Scheduler", "health checked")}${arrow(450)}${box(670, "Gateway", "traffic switched")}</svg>`

/** A light or dark "screenshot" as a data URI, so the figure example needs no files. */
export function docsScreenshot(theme: "light" | "dark") {
  const [bg, panel, line, text] =
    theme === "light"
      ? ["#ffffff", "#f4f4f5", "#e4e4e7", "#18181b"]
      : ["#09090b", "#18181b", "#27272a", "#fafafa"]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><rect width="800" height="400" fill="${bg}"/><rect width="800" height="44" fill="${panel}"/><circle cx="24" cy="22" r="6" fill="${line}"/><circle cx="44" cy="22" r="6" fill="${line}"/><circle cx="64" cy="22" r="6" fill="${line}"/><rect x="0" y="44" width="200" height="356" fill="${panel}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="20" y="${72 + i * 32}" width="${120 - i * 8}" height="10" rx="5" fill="${line}"/>`).join("")}<text x="232" y="96" font-family="system-ui" font-size="22" font-weight="600" fill="${text}">shop · production</text>${[0, 1, 2].map((i) => `<rect x="${232 + i * 180}" y="124" width="164" height="88" rx="10" fill="${panel}" stroke="${line}"/>`).join("")}<rect x="232" y="232" width="524" height="136" rx="10" fill="${panel}" stroke="${line}"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
