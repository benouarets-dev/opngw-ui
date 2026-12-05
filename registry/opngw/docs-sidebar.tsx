import { ChevronRightIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

/** A page in the docs navigation; `links` nests pages under it as a collapsible group. */
export interface DocsNavLink {
  title: React.ReactNode
  href: string
  /** E.g. "New" or "Beta". */
  badge?: React.ReactNode
  links?: DocsNavLink[]
}

/** A titled group of pages in the docs navigation. */
export interface DocsNavSection {
  title: React.ReactNode
  links: DocsNavLink[]
  /** The section folds under its title. */
  collapsible?: boolean
  /** Open at first; a section or group with the current page is always open at first. */
  defaultOpen?: boolean
}

/** The texts of the docs sidebar. */
export interface DocsSidebarLabels {
  label: string
  /** Name of the button that folds a page's subpages; `{title}` is replaced. */
  toggle: string
}

export const DOCS_SIDEBAR_LABELS: DocsSidebarLabels = {
  label: "Documentation",
  toggle: "Pages under {title}",
}

function contains(links: DocsNavLink[], current?: string): boolean {
  return links.some(
    (l) => l.href === current || (l.links ? contains(l.links, current) : false)
  )
}

const item =
  "flex min-h-8 w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm text-foreground/80 outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50"

function Links({
  links,
  current,
  linkAs: LinkAs,
  labels,
  nested = false,
}: {
  links: DocsNavLink[]
  current?: string
  linkAs: React.ElementType
  labels: DocsSidebarLabels
  nested?: boolean
}) {
  return (
    <ul
      className={cn(
        "flex flex-col gap-0.5",
        nested && "ml-3.5 border-l pl-2.5"
      )}
    >
      {links.map((link) => {
        const active = link.href === current
        const anchor = (
          <LinkAs
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              item,
              active && "bg-accent font-medium text-accent-foreground"
            )}
          >
            <span className="min-w-0 flex-1 truncate">{link.title}</span>
            {link.badge && (
              <span className="shrink-0 rounded-full border px-1.5 text-[0.65rem] leading-4 font-medium text-muted-foreground">
                {link.badge}
              </span>
            )}
          </LinkAs>
        )
        if (!link.links?.length) return <li key={link.href}>{anchor}</li>
        return (
          <li key={link.href}>
            <Collapsible
              defaultOpen={active || contains(link.links, current)}
              className="group/item"
            >
              <div className="flex items-center gap-0.5">
                <div className="min-w-0 flex-1">{anchor}</div>
                <CollapsibleTrigger
                  className={cn(item, "size-8 shrink-0 justify-center p-0")}
                  aria-label={labels.toggle.replace(
                    "{title}",
                    typeof link.title === "string" ? link.title : ""
                  )}
                >
                  <ChevronRightIcon
                    aria-hidden
                    className="size-4 text-muted-foreground transition-transform group-data-[open]/item:rotate-90"
                  />
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="pt-0.5">
                <Links
                  links={link.links}
                  current={current}
                  linkAs={LinkAs}
                  labels={labels}
                  nested
                />
              </CollapsibleContent>
            </Collapsible>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The page navigation of a docs area: titled sections of links, the current page marked (by
 * `current`, the page's href, so it renders on the server without a router hook), badges, nested
 * pages as collapsible groups and sections that fold under their title (`collapsible`). It only
 * lays out the list; place it in a sticky column or a sheet (the docs shell does both).
 */
export function DocsSidebar({
  sections,
  current,
  labels: custom,
  linkAs = "a",
  className,
}: {
  sections: DocsNavSection[]
  /** The href of the page being read. */
  current?: string
  labels?: Partial<DocsSidebarLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...DOCS_SIDEBAR_LABELS, ...custom }
  return (
    <nav
      aria-label={labels.label}
      data-slot="docs-sidebar"
      className={cn("flex flex-col gap-5", className)}
    >
      {sections.map((section, i) => {
        const heading = "px-2 text-xs font-medium text-muted-foreground"
        if (!section.collapsible) {
          return (
            <div key={i} className="flex flex-col gap-1">
              <h2 className={cn(heading, "pb-1")}>{section.title}</h2>
              <Links
                links={section.links}
                current={current}
                linkAs={linkAs}
                labels={labels}
              />
            </div>
          )
        }
        return (
          <Collapsible
            key={i}
            defaultOpen={
              (section.defaultOpen ?? true) || contains(section.links, current)
            }
            className="group/section flex flex-col gap-1"
          >
            <h2>
              <CollapsibleTrigger
                className={cn(
                  heading,
                  "flex h-7 w-full items-center justify-between rounded-md outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                )}
              >
                {section.title}
                <ChevronRightIcon
                  aria-hidden
                  className="size-3.5 transition-transform group-data-[open]/section:rotate-90"
                />
              </CollapsibleTrigger>
            </h2>
            <CollapsibleContent>
              <Links
                links={section.links}
                current={current}
                linkAs={linkAs}
                labels={labels}
              />
            </CollapsibleContent>
          </Collapsible>
        )
      })}
    </nav>
  )
}
