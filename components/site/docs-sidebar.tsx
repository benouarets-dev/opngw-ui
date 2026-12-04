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

/** The left docs sidebar on wide screens: all docs pages and every registry item. */
export function DocsSidebar({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname()
  return (
    <Sidebar
      collapsible="none"
      aria-label="Documentation"
      className="sticky top-14 hidden h-[calc(100svh-3.5rem)] shrink-0 self-start border-r bg-transparent lg:flex"
    >
      <SidebarContent className="no-scrollbar px-2 py-6">
        {sections.map((section) => (
          <SidebarGroup key={section.title}>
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
