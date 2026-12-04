import { cn } from "@/lib/utils"

/** A link of the site header's navigation. */
export interface SiteNavLink {
  href: string
  label: React.ReactNode
  /** The page the visitor is on. */
  current?: boolean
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
  navLabel = "Main",
  actions,
  linkAs: LinkAs = "a",
  className,
}: {
  /** The name or logo of the application. */
  brand: React.ReactNode
  brandHref?: string
  nav?: SiteNavLink[]
  /** Accessible name of the navigation. */
  navLabel?: string
  /** Right side: a cart button, a live indicator, a user menu. */
  actions?: React.ReactNode
  linkAs?: React.ElementType
  className?: string
}) {
  return (
    <header
      data-slot="site-header"
      className={cn(
        "sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4">
        <LinkAs
          href={brandHref}
          className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
        >
          {brand}
        </LinkAs>
        {nav.length > 0 && (
          <nav
            aria-label={navLabel}
            className="-mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
          >
            {nav.map((link) => (
              <LinkAs
                key={link.href}
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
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
