// Site navigation, generated from the docs page list and registry.json; shared by the header,
// the sidebar, the mobile sheet and the ⌘K search. Items are grouped by their first category.
// Client-safe (no file system): the client components build it from the bundled registry.json,
// so the navigation is not serialised into the payload of every page.
import { DOCS_PAGES } from "@/content/docs/pages"

import registry from "@/registry.json"

import { listBlocks } from "./block-titles"
import { NATIVE_COMPONENTS } from "./native"
import type { NavArea } from "./nav-area"

export interface NavLink {
  title: string
  href: string
  description?: string
}

export interface NavSection {
  title: string
  links: NavLink[]
  /** A heading above a run of sections (e.g. "Business" above Commerce, CRM, Support). */
  group?: string
}

export { type NavArea, navArea } from "./nav-area"

/** Sidebar groups of the registry categories, in this order; others follow by name. */
export const CATEGORIES: Record<string, string> = {
  charts: "Charts",
  dashboards: "Dashboards",
  analytics: "Analytics",
  page: "Page",
  lists: "Lists and tables",
  forms: "Forms and flows",
  apps: "Applications",
  agents: "Agents",
  logs: "Logs",
  security: "Security",
  databases: "Databases",
  commerce: "Commerce",
  storefront: "Storefront",
  crm: "CRM",
  support: "Support",
  documents: "Documents",
  signing: "Signing",
  chat: "Chat",
  mail: "Mail",
  newsletter: "Newsletter",
  groupware: "Calendar and contacts",
  projects: "Projects",
  activity: "Activity",
  developer: "Developer tools",
  trades: "Trades",
  billing: "Billing",
  docs: "Docs",
  cms: "CMS",
  sections: "Sections",
  shell: "Shell",
}

/**
 * Headings that bundle the categories in the components sidebar, in this order. A category not
 * listed here lands under "More".
 */
export const CATEGORY_GROUPS: { title: string; categories: string[] }[] = [
  { title: "Foundations", categories: ["page", "forms", "lists", "shell"] },
  {
    title: "Data and charts",
    categories: ["charts", "dashboards", "analytics", "logs", "databases"],
  },
  {
    title: "Platform",
    categories: [
      "apps",
      "agents",
      "developer",
      "activity",
      "billing",
      "security",
    ],
  },
  {
    title: "Business",
    categories: [
      "commerce",
      "storefront",
      "crm",
      "support",
      "projects",
      "trades",
    ],
  },
  {
    title: "Content",
    categories: ["documents", "signing", "cms", "sections", "docs"],
  },
  {
    title: "Communication",
    categories: ["mail", "newsletter", "groupware", "chat"],
  },
]

function itemSections(): NavSection[] {
  const groups = new Map<string, NavLink[]>()
  for (const item of registry.items as {
    name: string
    title: string
    description: string
    categories?: string[]
  }[]) {
    const category = item.categories?.[0] ?? "other"
    const links = groups.get(category) ?? []
    links.push({
      title: item.title,
      href: `/docs/components/${item.name}`,
      description: item.description,
    })
    groups.set(category, links)
  }
  const sections: NavSection[] = []
  const placed = new Set<string>()
  for (const group of CATEGORY_GROUPS) {
    for (const category of group.categories) {
      const links = groups.get(category)
      if (!links) continue
      placed.add(category)
      sections.push({
        title: CATEGORIES[category] ?? category,
        links,
        group: group.title,
      })
    }
  }
  const order = Object.keys(CATEGORIES)
  const rest = [...groups.keys()]
    .filter((c) => !placed.has(c))
    .sort((a, b) => {
      const ia = order.indexOf(a)
      const ib = order.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
    })
  for (const category of rest) {
    sections.push({
      title: CATEGORIES[category] ?? category,
      links: groups.get(category)!,
      group: "More",
    })
  }
  return sections
}

function gettingStarted(): NavSection {
  return {
    title: "Getting started",
    links: DOCS_PAGES.map((page) => ({
      title: page.title,
      href: page.slug ? `/docs/${page.slug}` : "/docs",
      description: page.description,
    })),
  }
}

/**
 * Blocks grouped by the prefix of their title ("Shop: storefront" → Shop), in the order of
 * lib/blocks; titles without a prefix are the console's own pages.
 */
function blockSections(): NavSection[] {
  const groups = new Map<string, NavLink[]>()
  for (const block of listBlocks()) {
    const match = /^([^:]+):\s*(.+)$/.exec(block.title)
    const group = match ? match[1] : "Console"
    const links = groups.get(group) ?? []
    links.push({
      title: match ? match[2] : block.title,
      href: `/blocks/${block.name}`,
    })
    groups.set(group, links)
  }
  return [
    { title: "Blocks", links: [{ title: "All blocks", href: "/blocks" }] },
    ...[...groups].map(([title, links]) => ({ title, links })),
  ]
}

/** The native kit's components by purpose. */
const NATIVE_GROUPS: { title: string; names: string[] }[] = [
  { title: "Layout", names: ["list", "glass-card", "disclosure", "carousel"] },
  {
    title: "Controls",
    names: [
      "button",
      "menu-button",
      "share-button",
      "icon-button",
      "info-button",
      "fab",
      "segmented-control",
      "search-bar",
      "toolbar",
      "form",
      "date-row",
      "radio-group",
      "chip-group",
    ],
  },
  {
    title: "Feedback",
    names: [
      "status-badge",
      "progress-bar",
      "step-indicator",
      "gauge",
      "loading-state",
      "skeleton",
      "toast",
      "banner",
      "confirm-dialog",
      "empty-state",
      "bottom-sheet",
    ],
  },
  {
    title: "Data",
    names: [
      "status-hero",
      "detail-list",
      "metric-tile",
      "metric-row",
      "sparkline",
      "legend",
      "timeline",
      "code-block",
      "log-view",
      "avatar",
    ],
  },
]

function nativeSections(): NavSection[] {
  const link = (name: string): NavLink[] => {
    const c = NATIVE_COMPONENTS.find((n) => n.name === name)
    return c
      ? [
          {
            title: c.title,
            href: `/docs/native/${c.name}`,
            description: c.description,
          },
        ]
      : []
  }
  const grouped = new Set(NATIVE_GROUPS.flatMap((g) => g.names))
  const rest = NATIVE_COMPONENTS.filter((c) => !grouped.has(c.name))
  return [
    {
      title: "React Native",
      links: [{ title: "Overview and setup", href: "/docs/native" }],
    },
    ...NATIVE_GROUPS.map((g) => ({
      title: g.title,
      links: g.names.flatMap(link),
    })),
    ...(rest.length
      ? [{ title: "More", links: rest.flatMap((c) => link(c.name)) }]
      : []),
  ]
}

/** The sidebar of one area. */
export function getAreaNav(area: NavArea): NavSection[] {
  if (area === "blocks") return blockSections()
  if (area === "native") return nativeSections()
  return [gettingStarted(), ...itemSections()]
}

/** Every page of the site, for the search and the mobile menu. */
export function getNav(): NavSection[] {
  return [
    ...getAreaNav("components"),
    ...getAreaNav("blocks").map((s) => ({ ...s, group: "Blocks" })),
    ...getAreaNav("native").map((s) => ({ ...s, group: "React Native" })),
  ]
}

/** Docs pages and components in sidebar order, for Previous / Next. */
export function getPageOrder(): NavLink[] {
  return (["components", "native"] as const).flatMap((area) =>
    getAreaNav(area).flatMap((section) => section.links)
  )
}
