import { cn } from "@/lib/utils"

/** A top-level area of the docs (Guides, API, CLI, …). */
export interface DocsArea {
  title: React.ReactNode
  href: string
}

/** The texts of the area navigation. */
export interface AreaNavLabels {
  label: string
}

export const AREA_NAV_LABELS: AreaNavLabels = {
  label: "Areas",
}

/** Whether `current` is the area's page or one below it. */
export function isInArea(href: string, current?: string) {
  if (!current) return false
  const base = href.replace(/\/$/, "")
  return current === href || current.startsWith(`${base}/`)
}

/**
 * The areas of a docs site as tabs in the header; the area of the current page (`current`, its
 * href) is marked. It scrolls sideways when the areas do not fit; `vertical` lists them for a
 * mobile sheet instead.
 */
export function AreaNav({
  areas,
  current,
  vertical = false,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  areas: DocsArea[]
  /** The href of the page being read. */
  current?: string
  vertical?: boolean
  labels?: Partial<AreaNavLabels>
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...AREA_NAV_LABELS, ...custom }
  return (
    <nav
      aria-label={labels.label}
      data-slot="area-nav"
      className={cn(
        "flex gap-1",
        vertical
          ? "flex-col"
          : "[scrollbar-width:none] items-center overflow-x-auto",
        className
      )}
    >
      {areas.map((area) => {
        const active = isInArea(area.href, current)
        return (
          <LinkAs
            key={area.href}
            href={area.href}
            aria-current={active ? "true" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
              vertical && "flex h-8 items-center px-2 py-0 hover:bg-accent",
              active && "bg-accent font-medium text-foreground"
            )}
          >
            {area.title}
          </LinkAs>
        )
      })}
    </nav>
  )
}
