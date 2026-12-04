// Site navigation, generated from the docs page list and registry.json; shared by the header,
// the sidebar, the mobile sheet and the ⌘K search. Items are grouped by their first category.
import { DOCS_PAGES } from "@/content/docs/pages"

import { getBlocks } from "./blocks"
import { getItems } from "./registry"

export interface NavLink {
  title: string
  href: string
  description?: string
}

export interface NavSection {
  title: string
  links: NavLink[]
}

/** Sidebar groups of the registry categories, in this order; others follow by name. */
export const CATEGORIES: Record<string, string> = {
  charts: "Charts",
  page: "Page",
  lists: "Lists and tables",
  forms: "Forms and flows",
  apps: "Applications",
  logs: "Logs",
  databases: "Databases",
  commerce: "Commerce",
  support: "Support",
  documents: "Documents",
  chat: "Chat",
  shell: "Shell",
}

export function getNav(): NavSection[] {
  const groups = new Map<string, NavLink[]>()
  for (const item of getItems()) {
    const category = item.categories?.[0] ?? "other"
    const links = groups.get(category) ?? []
    links.push({
      title: item.title,
      href: `/docs/components/${item.name}`,
      description: item.description,
    })
    groups.set(category, links)
  }
  const order = Object.keys(CATEGORIES)
  const categories = [...groups.keys()].sort((a, b) => {
    const ia = order.indexOf(a)
    const ib = order.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
  })
  return [
    {
      title: "Getting started",
      links: DOCS_PAGES.map((page) => ({
        title: page.title,
        href: page.slug ? `/docs/${page.slug}` : "/docs",
        description: page.description,
      })),
    },
    ...categories.map((category) => ({
      title: CATEGORIES[category] ?? category,
      links: groups.get(category)!,
    })),
    {
      title: "Blocks",
      links: getBlocks().map((block) => ({
        title: block.title,
        href: `/blocks/${block.name}`,
      })),
    },
  ]
}

/** Docs pages and components in sidebar order, for Previous / Next. */
export function getPageOrder(): NavLink[] {
  return getNav().flatMap((section) => section.links)
}
