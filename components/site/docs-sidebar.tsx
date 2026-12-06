"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar"
import { getAreaNav, type NavArea, type NavSection } from "@/lib/nav"
import { navArea } from "@/lib/nav-area"

// Built here from the bundled registry (lib/nav), not passed from the layout, so the navigation
// ships once in a cached chunk instead of in the payload of every page.
const AREAS: Record<NavArea, NavSection[]> = {
  components: getAreaNav("components"),
  blocks: getAreaNav("blocks"),
  native: getAreaNav("native"),
}

/**
 * The left sidebar on wide screens. Each area of the site has its own: components (grouped by
 * headings such as Foundations or Business), blocks (grouped by product) and React Native.
 */
export function DocsSidebar() {
  const pathname = usePathname()
  const sections = AREAS[navArea(pathname)]
  return (
    <Sidebar
      collapsible="none"
      aria-label="Documentation"
      className="sticky top-14 hidden h-[calc(100svh-3.5rem)] shrink-0 self-start border-r bg-transparent lg:flex"
    >
      <SidebarContent className="no-scrollbar px-2 py-6">
        {sections.map((section, index) => (
          <SidebarGroup key={`${section.group ?? ""}/${section.title}`}>
            {section.group && section.group !== sections[index - 1]?.group ? (
              <h2 className="mt-4 mb-1 px-2 text-[11px] font-semibold tracking-wider text-foreground uppercase first:mt-0">
                {section.group}
              </h2>
            ) : null}
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.links.map((link) => (
                  <li key={link.href}>
                    {/* A plain link with one class (app/globals.css) instead of
                        SidebarMenuButton: its long class list on every link made up
                        most of each page's HTML. */}
                    <Link
                      href={link.href}
                      className="docs-sidebar-link"
                      data-active={pathname === link.href ? "" : undefined}
                      aria-current={pathname === link.href ? "page" : undefined}
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
