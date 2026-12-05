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
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { NavSection } from "@/lib/nav"
import { type NavArea, navArea } from "@/lib/nav-area"

/**
 * The left sidebar on wide screens. Each area of the site has its own: components (grouped by
 * headings such as Foundations or Business), blocks (grouped by product) and React Native.
 */
export function DocsSidebar({
  areas,
}: {
  areas: Record<NavArea, NavSection[]>
}) {
  const pathname = usePathname()
  const sections = areas[navArea(pathname)]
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
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      isActive={pathname === link.href}
                      render={
                        <Link
                          href={link.href}
                          aria-current={
                            pathname === link.href ? "page" : undefined
                          }
                        />
                      }
                    >
                      {link.title}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
