import { cn } from "@/lib/utils"

/** A link of the site header's navigation. */
export interface SiteNavLink {
  href: string
  label: React.ReactNode
  /** The page the visitor is on. */
  current?: boolean
}

export interface SiteHeaderLabels {
  /** Accessible name of the navigation. */
  nav: string
  /** Accessible name of the brand link when the brand is only a logo. */
  home: string
}

export const SITE_HEADER_LABELS: SiteHeaderLabels = {
  nav: "Main",
  home: "Home",
}

/**
 * The header of an application's public pages (a shop, a help desk, a document library): the
 * brand on the left, the navigation in the middle and actions (cart, live state, a menu) on the
 * right. It sticks to the top with a blurred background; on small screens the navigation scrolls
 * sideways. `linkAs` takes a framework link (e.g. Next.js `Link`).
 */
export function SiteHeader({
  brand,
  brandHref = "/",
  nav = [],
  navLabel,
  actions,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** The name or logo of the application. */
  brand: React.ReactNode
  /** Where the brand links to. */
  brandHref?: string
  /** The navigation links; mark the current one with `current`. */
  nav?: SiteNavLink[]
  /** @deprecated Use `labels.nav`. */
  navLabel?: string
  /** Right side: a cart button, a live indicator, a user menu. */
  actions?: React.ReactNode
  /** The link component, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
  /** Texts; see `SITE_HEADER_LABELS`. */
  labels?: Partial<SiteHeaderLabels>
  className?: string
}) {
  const labels = {
    ...SITE_HEADER_LABELS,
    ...(navLabel ? { nav: navLabel } : null),
    ...custom,
  }
  return (
    <header
      data-slot="site-header"
      className={cn(
        "sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:gap-4">
        <LinkAs
          href={brandHref}
          aria-label={typeof brand === "string" ? undefined : labels.home}
          className="flex shrink-0 items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {brand}
        </LinkAs>
        {nav.length > 0 && (
          <nav
            aria-label={labels.nav}
            className="-mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
          >
            {nav.map((link) => (
              <LinkAs
                key={link.href}
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
                  link.current && "bg-muted font-medium text-foreground"
                )}
              >
                {link.label}
              </LinkAs>
            ))}
          </nav>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </div>
      </div>
    </header>
  )
}
