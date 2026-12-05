"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import type { NavSection } from "@/lib/nav"

/** The docs navigation as plain lists; used by the sidebar and the mobile sheet. */
export function DocsNav({
  sections,
  onNavigate,
  className,
}: {
  sections: NavSection[]
  onNavigate?: () => void
  className?: string
}) {
  const pathname = usePathname()
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {sections.map((section, index) => (
        <div
          key={`${section.group ?? ""}/${section.title}`}
          className="flex flex-col gap-1"
        >
          {section.group && section.group !== sections[index - 1]?.group ? (
            <p className="px-2 pt-2 text-[11px] font-semibold tracking-wider text-foreground uppercase">
              {section.group}
            </p>
          ) : null}
          <h2 className="px-2 pb-1 text-xs font-medium text-muted-foreground">
            {section.title}
          </h2>
          <ul className="flex flex-col gap-0.5">
            {section.links.map((link) => {
              const active = pathname === link.href
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center rounded-md px-2 text-sm text-foreground/80 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                      active && "bg-accent font-medium text-accent-foreground"
                    )}
                  >
                    {link.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
