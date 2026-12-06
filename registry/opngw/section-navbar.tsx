"use client"

import { ChevronDownIcon, MenuIcon } from "lucide-react"
import * as React from "react"

import {
  IconTile,
  SectionActions,
  type SectionAction,
  type SectionBaseProps,
  type SectionImage,
  SectionLink,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

/** The layout of the navigation bar. */
export type SectionNavbarVariant =
  "simple" | "centered" | "mega" | "floating" | "inverted"

/** A link in a mega menu column. */
export interface SectionNavbarMenuLink {
  label: string
  href: string
  description?: string
  /** A name of `SECTION_ICONS`. */
  icon?: string
}

/** A navigation item: a link, or a menu with columns (a mega menu). */
export interface SectionNavbarItem {
  label: string
  href?: string
  columns?: { title: string; links: SectionNavbarMenuLink[] }[]
  /** A highlighted card at the end of the mega menu. */
  feature?: {
    title: string
    description?: string
    href: string
    image?: SectionImage
  }
}

/** The UI texts of the navigation bar. */
export interface SectionNavbarLabels {
  navigation: string
  openMenu: string
  menu: string
  home: string
}

export const SECTION_NAVBAR_LABELS: SectionNavbarLabels = {
  navigation: "Main",
  openMenu: "Open menu",
  menu: "Menu",
  home: "Home",
}

/** The props of the navigation bar. */
export interface SectionNavbarProps extends SectionBaseProps {
  variant?: SectionNavbarVariant
  /**
   * The brand at the start. With a `logo` only the logo shows (the name becomes its alt text);
   * `wordmark: true` shows the logo and the name side by side.
   */
  brand: {
    name: string
    href?: string
    logo?: SectionImage
    wordmark?: boolean
  }
  items: SectionNavbarItem[]
  actions?: SectionAction[]
  /**
   * Custom controls beside the calls to action, e.g. a theme toggle, a language switcher or a
   * GitHub link. Where they show on small screens is set by `extraPlacement`.
   */
  extra?: React.ReactNode
  /**
   * `bar` (default): in the bar at every width, beside the menu button; `menu`: in the bar from
   * `lg` up and inside the mobile sheet below; `both`: in the bar and inside the mobile sheet.
   */
  extraPlacement?: "bar" | "menu" | "both"
  /** Stick to the top while scrolling. */
  sticky?: boolean
  labels?: Partial<SectionNavbarLabels>
}

function MegaMenu({
  item,
  linkAs,
  inverted,
}: {
  item: SectionNavbarItem
  linkAs?: React.ElementType
  inverted?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const panelId = React.useId()
  // Close on Escape and on a click outside; the listeners live as long as the element.
  const root = React.useCallback((el: HTMLLIElement | null) => {
    if (!el) return
    const onDown = (event: PointerEvent) => {
      if (!el.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && el.contains(document.activeElement)) {
        setOpen(false)
        el.querySelector<HTMLButtonElement>("button")?.focus()
      }
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [])
  return (
    <li ref={root} className="static">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
          inverted && "hover:bg-background/10"
        )}
      >
        {item.label}
        <ChevronDownIcon
          aria-hidden
          className={cn("size-3.5 transition", open && "rotate-180")}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 border-b bg-popover text-popover-foreground shadow-lg"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[3fr_1fr]">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {item.columns?.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {column.title}
                </p>
                <ul className="flex flex-col gap-1">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <SectionLink
                        href={link.href}
                        linkAs={linkAs}
                        onClick={() => setOpen(false)}
                        className="flex gap-3 rounded-lg p-2 outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <IconTile name={link.icon} className="size-9" />
                        <span className="flex flex-col">
                          <span className="text-sm font-medium">
                            {link.label}
                          </span>
                          {link.description && (
                            <span className="text-xs text-muted-foreground">
                              {link.description}
                            </span>
                          )}
                        </span>
                      </SectionLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {item.feature && (
            <SectionLink
              href={item.feature.href}
              linkAs={linkAs}
              onClick={() => setOpen(false)}
              className="flex flex-col gap-3 rounded-xl bg-muted p-4 outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {item.feature.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.feature.image.src}
                  alt={item.feature.image.alt}
                  className="aspect-video w-full rounded-lg object-cover"
                />
              )}
              <span className="text-sm font-semibold">
                {item.feature.title}
              </span>
              {item.feature.description && (
                <span className="text-xs text-muted-foreground">
                  {item.feature.description}
                </span>
              )}
            </SectionLink>
          )}
        </div>
      </div>
    </li>
  )
}

/**
 * The site's navigation bar: simple, centred links, a mega menu with columns and a feature card,
 * a floating pill, or inverted colours. On small screens the links move into a sheet.
 */
export function SectionNavbar({
  id,
  variant = "simple",
  brand,
  items,
  actions,
  extra,
  extraPlacement = "bar",
  sticky = false,
  linkAs,
  labels: custom,
  className,
}: SectionNavbarProps) {
  const labels = { ...SECTION_NAVBAR_LABELS, ...custom }
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const inverted = variant === "inverted"
  const floating = variant === "floating"
  const linkClass = cn(
    "rounded-md px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
    inverted && "hover:bg-background/10"
  )
  const brandLink = (
    <SectionLink
      href={brand.href ?? "/"}
      linkAs={linkAs}
      className="flex shrink-0 items-center gap-2 rounded-md font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {brand.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logo.src}
          // Beside the visible name the logo is decorative; alone it names the link.
          alt={brand.wordmark ? "" : brand.logo.alt || brand.name}
          className={cn(
            "h-7 w-auto",
            inverted ? "invert dark:invert-0" : "dark:invert"
          )}
        />
      )}
      {(!brand.logo || brand.wordmark) && (
        <span className="truncate text-base tracking-tight">{brand.name}</span>
      )}
    </SectionLink>
  )
  const desktop = (
    <nav
      aria-label={labels.navigation}
      className={cn(
        "hidden lg:block",
        variant === "centered" && "lg:flex lg:justify-center"
      )}
    >
      <ul className="flex items-center gap-1">
        {items.map((item) =>
          item.columns?.length ? (
            <MegaMenu
              key={item.label}
              item={item}
              linkAs={linkAs}
              inverted={inverted}
            />
          ) : (
            <li key={item.label}>
              <SectionLink
                href={item.href ?? "#"}
                linkAs={linkAs}
                className={linkClass}
              >
                {item.label}
              </SectionLink>
            </li>
          )
        )}
      </ul>
    </nav>
  )
  const mobile = (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={labels.openMenu}
            className={cn(
              "lg:hidden",
              inverted && "hover:bg-background/10 hover:text-background"
            )}
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{labels.menu}</SheetTitle>
        </SheetHeader>
        <nav
          aria-label={labels.navigation}
          className="flex flex-col gap-1 px-4"
        >
          {items.map((item) =>
            item.columns?.length ? (
              <details
                key={item.label}
                className="group [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2 font-medium hover:bg-muted">
                  {item.label}
                  <ChevronDownIcon
                    aria-hidden
                    className="size-4 transition group-open:rotate-180"
                  />
                </summary>
                <ul className="flex flex-col gap-0.5 py-1 pl-3">
                  {item.columns.flatMap((column) =>
                    column.links.map((link) => (
                      <li key={link.href}>
                        <SectionLink
                          href={link.href}
                          linkAs={linkAs}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          {link.label}
                        </SectionLink>
                      </li>
                    ))
                  )}
                </ul>
              </details>
            ) : (
              <SectionLink
                key={item.label}
                href={item.href ?? "#"}
                linkAs={linkAs}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 font-medium hover:bg-muted"
              >
                {item.label}
              </SectionLink>
            )
          )}
          <SectionActions
            actions={actions}
            linkAs={linkAs}
            align="start"
            size="default"
            className="mt-4 flex-col [&>*]:w-full"
          />
          {extra != null && extraPlacement !== "bar" && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
              {extra}
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
  return (
    <header
      id={id}
      className={cn(
        "relative z-30 w-full",
        sticky && "sticky top-0",
        !floating && "border-b",
        inverted
          ? "bg-foreground text-background"
          : "bg-background/85 backdrop-blur",
        floating && "bg-transparent px-4 pt-4 backdrop-blur-none",
        className
      )}
    >
      <div
        className={cn(
          "mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6",
          variant === "centered" && "lg:grid lg:grid-cols-[1fr_auto_1fr]",
          floating &&
            "h-14 max-w-4xl rounded-full border bg-background/85 pr-2 pl-5 shadow-sm backdrop-blur sm:pr-2"
        )}
      >
        {brandLink}
        {desktop}
        <div className="flex shrink-0 items-center justify-end gap-2">
          {extra != null && (
            <div
              className={cn(
                "flex items-center gap-1",
                extraPlacement === "menu" && "hidden lg:flex"
              )}
            >
              {extra}
            </div>
          )}
          <SectionActions
            actions={actions}
            linkAs={linkAs}
            size="sm"
            inverted={inverted}
            className="hidden lg:flex"
          />
          {mobile}
        </div>
      </div>
    </header>
  )
}
