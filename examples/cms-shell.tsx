"use client"

// The frame of the CMS blocks: a sidebar with the collections and the admin areas, and a header.
// Sample chrome only; the blocks put the real items into it.
import {
  CalendarDaysIcon,
  DatabaseIcon,
  FileTextIcon,
  ImageIcon,
  LayoutTemplateIcon,
  type LucideIcon,
  MenuIcon,
  NetworkIcon,
  ShieldIcon,
} from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export interface CmsNavLink {
  id: string
  label: string
  icon: LucideIcon
  href?: string
  count?: number
}

export const CMS_AREAS: CmsNavLink[] = [
  {
    id: "entries",
    label: "Entries",
    icon: FileTextIcon,
    href: "/blocks/cms-collections",
  },
  { id: "media", label: "Media", icon: ImageIcon, href: "/blocks/cms-media" },
  {
    id: "pages",
    label: "Page builder",
    icon: LayoutTemplateIcon,
    href: "/blocks/cms-page-builder",
  },
  {
    id: "navigation",
    label: "Navigation",
    icon: MenuIcon,
    href: "/blocks/cms-navigation",
  },
  {
    id: "model",
    label: "Content model",
    icon: DatabaseIcon,
    href: "/blocks/cms-schema",
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDaysIcon,
    href: "/blocks/cms-collections",
  },
  { id: "roles", label: "Roles", icon: ShieldIcon, href: "/blocks/cms-schema" },
  {
    id: "webhooks",
    label: "Webhooks",
    icon: NetworkIcon,
    href: "/blocks/cms-schema",
  },
]

/** The CMS frame: brand, areas and optional collections in a sidebar, the page beside it. */
export function CmsShell({
  active,
  collections,
  activeCollection,
  onCollection,
  children,
}: {
  active: string
  collections?: { id: string; label: string; count?: number }[]
  activeCollection?: string
  onCollection?: (id: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background md:flex-row">
      <aside className="flex min-w-0 shrink-0 flex-col gap-3 border-b bg-sidebar p-3 text-sidebar-foreground md:w-56 md:gap-4 md:border-r md:border-b-0">
        <div className="flex items-center gap-2 px-2 pt-1">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            N
          </span>
          <span className="font-semibold">Northwind CMS</span>
        </div>
        {collections ? (
          <nav
            aria-label="Collections"
            className="flex [scrollbar-width:none] gap-0.5 overflow-x-auto md:flex-col md:overflow-visible"
          >
            <p className="hidden px-2 text-xs font-medium text-muted-foreground md:block">
              Collections
            </p>
            {collections.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-current={c.id === activeCollection ? "page" : undefined}
                onClick={() => onCollection?.(c.id)}
                className="flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium"
              >
                <span className="flex-1 truncate">{c.label}</span>
                {c.count !== undefined ? (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {c.count}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        ) : null}
        {/* Phones: one scrolling row instead of a wrapped block of links. */}
        <nav
          aria-label="Admin"
          className="flex [scrollbar-width:none] gap-0.5 overflow-x-auto md:flex-col md:overflow-visible"
        >
          {CMS_AREAS.map((a) => (
            <a
              key={a.id}
              href={a.href}
              aria-current={a.id === active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-ring",
                "aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-foreground"
              )}
            >
              <a.icon className="size-4" />
              {a.label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
        {children}
      </main>
    </div>
  )
}
