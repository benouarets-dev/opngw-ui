"use client"

import * as React from "react"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** An entry of the settings navigation. */
export interface SettingsNavItem {
  id: string
  label: string
  /** Groups the entries under a heading ("Project", "Team"). */
  group?: string
  /**
   * A component, or an element such as `<KeyRoundIcon />`: a Server Component page passes
   * elements, since component functions cannot cross into this client item.
   */
  icon?:
    | React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
    | React.ReactElement
  /** A link instead of `onSelect` (URL-driven settings). */
  href?: string
  /** e.g. a count or "New". */
  badge?: React.ReactNode
  /** Painted red (danger zone). */
  destructive?: boolean
  /** Shown but not selectable (e.g. a plan without the feature). */
  disabled?: boolean
}

/** The texts of the settings layout. */
export interface SettingsLayoutLabels {
  nav: string
  /** Mobile select. */
  section: string
}

export const SETTINGS_LAYOUT_LABELS: SettingsLayoutLabels = {
  nav: "Settings",
  section: "Section",
}

/**
 * The frame of a settings area: a section navigation on the left (grouped, with icons and badges;
 * a select on phones with `onSelect`, a scrolling tab row with links) and the content on the right, in the style of the Vercel and GitHub settings.
 * `variant="sidebar"` is the classic list; `variant="tabs"` puts the sections in a row above the
 * content. The active section is controlled (`active` with `onSelect`), or links (`href` +
 * `linkAs`) keep it in the URL. `sticky` keeps the navigation in view while the content scrolls.
 *
 * Server-first: give every item an `href` and pass `active` from the route (e.g. the segment of
 * `/settings/[section]`) and `linkAs={Link}`; leave out `onSelect`. No client state is involved:
 * the links carry `aria-current="page"`, phones get a scrolling row of the same links, and icons
 * are passed as elements (`icon: <KeyRoundIcon />`) so the props stay serializable. A `linkAs`
 * passed from a Server Component must be a client reference: a `"use client"` module that
 * re-exports `next/link`.
 */
export function SettingsLayout({
  items,
  active,
  onSelect,
  title,
  description,
  variant = "sidebar",
  sticky = true,
  navWidth = "13rem",
  linkAs: LinkAs = "a",
  labels: custom,
  className,
  children,
}: {
  /** The sections, in order; consecutive items with the same `group` share a heading. */
  items: SettingsNavItem[]
  /** Id of the current section. */
  active: string
  /** Called with a section id (button navigation and the mobile select). */
  onSelect?: (id: string) => void
  /** The page title (an `h1`). */
  title?: React.ReactNode
  description?: React.ReactNode
  /** `sidebar` a list on the left, `tabs` a row above the content. */
  variant?: "sidebar" | "tabs"
  /** Keep the sidebar in view while the content scrolls. */
  sticky?: boolean
  /** Width of the sidebar column. */
  navWidth?: string
  /** The link component for items with `href`, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
  /** Texts; see `SETTINGS_LAYOUT_LABELS`. */
  labels?: Partial<SettingsLayoutLabels>
  className?: string
  /** The settings sections of the active entry. */
  children: React.ReactNode
}) {
  const labels = { ...SETTINGS_LAYOUT_LABELS, ...custom }
  const groups: { name?: string; items: SettingsNavItem[] }[] = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last && last.name === item.group) last.items.push(item)
    else groups.push({ name: item.group, items: [item] })
  }
  const link = (item: SettingsNavItem, tabs: boolean) => {
    const current = item.id === active
    const Icon = item.icon
    const icon = !Icon ? null : React.isValidElement(Icon) ? (
      <span aria-hidden className="contents [&_svg]:size-4">
        {Icon}
      </span>
    ) : (
      React.createElement(
        Icon as React.ComponentType<{
          className?: string
          "aria-hidden"?: boolean
        }>,
        { className: "size-4", "aria-hidden": true }
      )
    )
    const cls = cn(
      "flex items-center gap-2 rounded-md text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
      tabs ? "px-3 py-1.5" : "px-2.5 py-1.5 md:w-full",
      item.disabled && "pointer-events-none opacity-50",
      current
        ? "bg-muted font-medium text-foreground"
        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      item.destructive && "text-destructive hover:text-destructive"
    )
    const inner = (
      <>
        {icon}
        <span className="flex-1 text-left">{item.label}</span>
        {item.badge !== undefined && (
          <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
            {item.badge}
          </span>
        )}
      </>
    )
    return item.href && !item.disabled ? (
      <LinkAs
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={cls}
      >
        {inner}
      </LinkAs>
    ) : (
      <button
        type="button"
        aria-current={current ? "page" : undefined}
        disabled={item.disabled}
        onClick={() => onSelect?.(item.id)}
        className={cls}
      >
        {inner}
      </button>
    )
  }
  const mobile = (
    <NativeSelect
      aria-label={labels.section}
      value={active}
      onChange={(e) => onSelect?.(e.target.value)}
      className={cn(
        "w-full",
        variant === "sidebar" ? "md:hidden" : "sm:hidden"
      )}
    >
      {items.map((i) => (
        <NativeSelectOption key={i.id} value={i.id} disabled={i.disabled}>
          {i.group ? `${i.group} · ${i.label}` : i.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
  return (
    <div
      data-slot="settings-layout"
      data-variant={variant}
      className={cn("flex flex-col gap-6", className)}
    >
      {(title || description) && (
        <div className="flex flex-col gap-1">
          {title && (
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          )}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      {variant === "tabs" ? (
        <>
          {onSelect && mobile}
          <nav
            aria-label={labels.nav}
            className={cn(
              "-mt-2 flex gap-1 overflow-x-auto border-b pb-2",
              onSelect && "max-sm:hidden"
            )}
          >
            {items.map((i) => (
              <React.Fragment key={i.id}>{link(i, true)}</React.Fragment>
            ))}
          </nav>
          <div className="min-w-0">{children}</div>
        </>
      ) : (
        <div
          className="grid gap-6 md:grid-cols-[var(--nav)_1fr] md:gap-10"
          style={{ "--nav": navWidth } as React.CSSProperties}
        >
          {onSelect && mobile}
          <nav
            aria-label={labels.nav}
            className={cn(
              "flex flex-col gap-4",
              onSelect
                ? "max-md:hidden"
                : "min-w-0 max-md:-mt-2 max-md:flex-row max-md:gap-1 max-md:overflow-x-auto max-md:border-b max-md:pb-2",
              sticky && "md:sticky md:top-4 md:self-start"
            )}
          >
            {groups.map((g, i) => (
              <div key={i} className="flex flex-col gap-0.5 max-md:contents">
                {g.name && (
                  <p className="px-2.5 pb-1 text-xs font-medium text-muted-foreground max-md:hidden">
                    {g.name}
                  </p>
                )}
                <ul className="flex flex-col gap-0.5 max-md:contents">
                  {g.items.map((item) => (
                    <li key={item.id}>{link(item, false)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="flex min-w-0 flex-col gap-6">{children}</div>
        </div>
      )}
    </div>
  )
}

/**
 * One block of a settings page: title and description, the form, and a footer with a hint on the
 * left and the save button on the right (the GitHub / Vercel pattern). `tone="danger"` gives the
 * red edge of destructive settings.
 */
export function SettingsSection({
  id,
  title,
  description,
  footer,
  action,
  actions,
  tone = "default",
  className,
  children,
}: {
  /** Anchor for a table of contents. */
  id?: string
  title: React.ReactNode
  description?: React.ReactNode
  /** A hint at the bottom left. */
  footer?: React.ReactNode
  /** @deprecated Use `actions`. */
  action?: React.ReactNode
  /** At the bottom right, e.g. a Save button. */
  actions?: React.ReactNode
  /** `danger` gives the red edge of destructive settings. */
  tone?: "default" | "danger"
  className?: string
  /** The form fields. */
  children?: React.ReactNode
}) {
  const headingId = React.useId()
  const footerActions = actions ?? action
  return (
    <section
      id={id}
      data-slot="settings-section"
      data-tone={tone}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-20 overflow-hidden rounded-xl border bg-card",
        tone === "danger" && "border-destructive/40",
        className
      )}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="font-semibold">
            {title}
          </h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {children}
      </div>
      {(footer || footerActions) && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 border-t bg-muted/40 px-5 py-3 text-sm text-muted-foreground",
            tone === "danger" && "border-destructive/40 bg-destructive/5"
          )}
        >
          <div>{footer}</div>
          {footerActions}
        </div>
      )}
    </section>
  )
}
