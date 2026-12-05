"use client"

import { MenuIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { AreaNav, type DocsArea } from "@/components/opngw/area-nav"
import {
  DocsSidebar,
  type DocsNavSection,
} from "@/components/opngw/docs-sidebar"
import { cn } from "@/lib/utils"

/** The texts of the docs shell. */
export interface DocsShellLabels {
  openMenu: string
  menu: string
  menuDescription: string
  /** Accessible name of the sidebar's navigation. */
  navigation: string
  areas: string
}

export const DOCS_SHELL_LABELS: DocsShellLabels = {
  openMenu: "Open navigation",
  menu: "Navigation",
  menuDescription: "The areas and pages of the documentation.",
  navigation: "Documentation",
  areas: "Areas",
}

/**
 * The frame of a docs site: a sticky header (menu button on small screens, brand, area tabs, the
 * search and actions such as a theme toggle or a GitHub link), the sidebar of the current area on
 * the left, the page in the middle, an optional right column (`aside`, usually "On this page")
 * and a footer. On small screens the areas and the sidebar move into a sheet that closes when a
 * link is followed. Without `sections` the page spans the full width (a landing page). Data in,
 * no router: `current` is the href of the page being read.
 */
export function DocsShell({
  brand,
  brandHref = "/",
  areas = [],
  sections = [],
  current,
  search,
  actions,
  aside,
  footer,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
  children,
}: {
  /** The name or logo of the docs. */
  brand: React.ReactNode
  brandHref?: string
  areas?: DocsArea[]
  /** The sidebar of the current area. */
  sections?: DocsNavSection[]
  /** The href of the page being read. */
  current?: string
  /** E.g. `<DocsSearch index={…} />`. */
  search?: React.ReactNode
  /** Right side of the header: theme toggle, repository link, sign-in. */
  actions?: React.ReactNode
  /** The right column on wide screens, e.g. `<OnThisPage headings={…} />`. */
  aside?: React.ReactNode
  footer?: React.ReactNode
  labels?: Partial<DocsShellLabels>
  linkAs?: React.ElementType
  className?: string
  children?: React.ReactNode
}) {
  const labels = { ...DOCS_SHELL_LABELS, ...custom }
  const [open, setOpen] = useState(false)
  const hasSidebar = sections.length > 0
  const hasMenu = hasSidebar || areas.length > 0
  return (
    <div
      data-slot="docs-shell"
      className={cn("flex min-h-svh flex-col bg-background", className)}
    >
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-2 px-4 md:gap-4 md:px-6">
          {hasMenu && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="-ml-2 lg:hidden"
                    aria-label={labels.openMenu}
                  />
                }
              >
                <MenuIcon />
              </SheetTrigger>
              <SheetContent side="left" className="w-80 gap-0 p-0">
                <SheetHeader className="border-b px-4 py-3">
                  <SheetTitle>{labels.menu}</SheetTitle>
                  <SheetDescription className="sr-only">
                    {labels.menuDescription}
                  </SheetDescription>
                </SheetHeader>
                <div
                  className="flex flex-col gap-6 overflow-y-auto px-2 py-4"
                  // Following a link closes the sheet (one handler for every link).
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a"))
                      setOpen(false)
                  }}
                >
                  {areas.length > 0 && (
                    <AreaNav
                      areas={areas}
                      current={current}
                      vertical
                      labels={{ label: labels.areas }}
                      linkAs={LinkAs}
                    />
                  )}
                  {hasSidebar && (
                    <DocsSidebar
                      sections={sections}
                      current={current}
                      labels={{ label: labels.navigation }}
                      linkAs={LinkAs}
                      className={cn(areas.length > 0 && "border-t pt-4")}
                    />
                  )}
                </div>
              </SheetContent>
            </Sheet>
          )}
          <LinkAs
            href={brandHref}
            className="flex shrink-0 items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {brand}
          </LinkAs>
          {areas.length > 0 && (
            <AreaNav
              areas={areas}
              current={current}
              labels={{ label: labels.areas }}
              linkAs={LinkAs}
              className="hidden min-w-0 md:flex"
            />
          )}
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {search}
            {actions}
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1">
        {hasSidebar && (
          <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-64 shrink-0 [scrollbar-width:thin] self-start overflow-y-auto border-r px-3 py-6 lg:block">
            <DocsSidebar
              sections={sections}
              current={current}
              labels={{ label: labels.navigation }}
              linkAs={LinkAs}
            />
          </aside>
        )}
        <div className="flex min-w-0 flex-1 gap-10 px-4 py-8 md:px-8 lg:py-10 xl:gap-14">
          <main className="mx-auto flex w-full max-w-3xl min-w-0 flex-col">
            {children}
          </main>
          {aside && (
            <div className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 self-start overflow-y-auto py-2 xl:block">
              {aside}
            </div>
          )}
        </div>
      </div>
      {footer && <footer className="border-t">{footer}</footer>}
    </div>
  )
}

/**
 * The frame of one docs article inside the shell: optional eyebrow (the area or section), the
 * title as the page's `h1`, a lead paragraph, badges or actions, the body and a footer (usually
 * the docs pager).
 */
export function DocsArticle({
  eyebrow,
  title,
  description,
  meta,
  footer,
  className,
  children,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Badges, "Edit on GitHub", "Last updated". */
  meta?: React.ReactNode
  footer?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <article
      data-slot="docs-article"
      className={cn("flex min-w-0 flex-col gap-8", className)}
    >
      <header className="flex flex-col gap-3">
        {eyebrow && (
          <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        {description && (
          <p className="text-base text-pretty text-muted-foreground">
            {description}
          </p>
        )}
        {meta && (
          <div className="flex flex-wrap items-center gap-2">{meta}</div>
        )}
      </header>
      {children}
      {footer}
    </article>
  )
}
