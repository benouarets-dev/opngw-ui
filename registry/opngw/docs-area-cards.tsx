import { ArrowRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** An area on the docs landing page, with a few popular pages under it. */
export interface DocsAreaCard {
  title: React.ReactNode
  href: string
  description?: React.ReactNode
  /** An icon element, e.g. `<BookOpenIcon />`. */
  icon?: React.ReactNode
  links?: { title: React.ReactNode; href: string }[]
}

/**
 * The areas of a docs site as a grid of cards for its landing page: icon, title, description and
 * optional quick links. The whole card links to the area (a stretched link), while the quick
 * links stay separately reachable.
 */
export function DocsAreaCards({
  areas,
  linkAs: LinkAs = "a",
  className,
}: {
  areas: DocsAreaCard[]
  linkAs?: React.ElementType
  className?: string
}) {
  return (
    <ul
      data-slot="docs-area-cards"
      className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {areas.map((area) => (
        <li
          key={area.href}
          className="group/card relative flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground transition-colors has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 has-[>div>a:first-child:hover]:bg-muted/40"
        >
          {area.icon && (
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-lg border bg-muted/50 [&_svg]:size-4.5"
            >
              {area.icon}
            </span>
          )}
          <div className="flex flex-col gap-1">
            <LinkAs
              href={area.href}
              className="flex items-center gap-1.5 font-semibold tracking-tight outline-none after:absolute after:inset-0 after:rounded-xl"
            >
              {area.title}
              <ArrowRightIcon
                aria-hidden
                className="size-4 text-muted-foreground transition-transform group-hover/card:translate-x-0.5"
              />
            </LinkAs>
            {area.description && (
              <p className="text-sm leading-6 text-muted-foreground">
                {area.description}
              </p>
            )}
          </div>
          {area.links && area.links.length > 0 && (
            <ul className="relative z-10 mt-auto flex flex-col gap-1 border-t pt-3 text-sm">
              {area.links.map((link) => (
                <li key={link.href}>
                  <LinkAs
                    href={link.href}
                    className="text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:underline"
                  >
                    {link.title}
                  </LinkAs>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}
