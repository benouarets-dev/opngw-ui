"use client"

import {
  type AppNavItem,
  AppSidebar,
  activeLink,
} from "@/components/opngw/app-sidebar"
import { HelpButtons } from "@/components/opngw/help-buttons"
import {
  OrgSwitcher,
  type SwitcherFooter,
  type SwitcherOrganization,
} from "@/components/opngw/org-switcher"
import {
  SearchCommand,
  type SearchItem,
} from "@/components/opngw/search-command"
import { ShortcutsDialog } from "@/components/opngw/shortcuts-dialog"
import { TopBar, type TopBarLink } from "@/components/opngw/top-bar"
import {
  type UserMenuLanguage,
  type UserMenuLink,
  UserMenu,
} from "@/components/opngw/user-menu"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

/**
 * The whole frame of an opngw console: the sidebar with the organization switcher and the user
 * menu, the top bar with the page's name, "Create new" and the help buttons, the ⌘K search over
 * every page and the "?" shortcuts dialog, and the page in between. Data-driven: navigation, organizations and the person come in
 * as props; `pathname` marks the active entry and names the page; `onNavigate` and `linkAs` take
 * the router and link of your framework.
 */
export function ConsoleShell({
  nav,
  pathname,
  organizations,
  tenant,
  switcherFooter,
  user,
  userLinks,
  languages,
  locale,
  onLocaleChange,
  onSignOut,
  create,
  extraSearch = [],
  docsUrl,
  live,
  onNavigate,
  linkAs,
  defaultOpen = true,
  children,
}: {
  /** Groups of sidebar entries. */
  nav: AppNavItem[][]
  pathname: string
  organizations: SwitcherOrganization[]
  /** The current tenant's id. */
  tenant?: string
  switcherFooter?: SwitcherFooter
  user: { name?: string; email: string }
  userLinks?: UserMenuLink[]
  languages?: UserMenuLanguage[]
  locale?: string
  onLocaleChange?: (locale: string) => void | Promise<void>
  onSignOut?: () => void | Promise<void>
  /** Entries of the "Create new" menu. */
  create?: TopBarLink[]
  /** More destinations of the search (e.g. other tenants). */
  extraSearch?: SearchItem[]
  docsUrl?: string
  /** The page streams: a pulsing dot next to its name. */
  live?: boolean
  onNavigate?: (href: string) => void
  linkAs?: React.ElementType
  /** The sidebar starts expanded (e.g. from the `sidebar_state` cookie). */
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const active = activeLink(nav, pathname)
  const section =
    organizations.flatMap((o) => o.tenants).find((t) => t.id === tenant)
      ?.name ?? ""
  const search: SearchItem[] = [
    ...nav.flat().flatMap((item) =>
      (item.children ?? [item]).map((link) => ({
        title: item.children ? `${item.label} › ${link.label}` : link.label,
        href: link.href,
        section,
      }))
    ),
    ...extraSearch,
  ]
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar
        groups={nav}
        pathname={pathname}
        linkAs={linkAs}
        header={
          <OrgSwitcher
            organizations={organizations}
            current={tenant}
            footer={switcherFooter}
            onNavigate={onNavigate}
            linkAs={linkAs}
          />
        }
        footer={
          <UserMenu
            user={user}
            links={userLinks}
            languages={languages}
            locale={locale}
            onLocaleChange={onLocaleChange}
            onSignOut={onSignOut}
            linkAs={linkAs}
          />
        }
      />
      <SidebarInset className="min-w-0">
        <TopBar
          title={active?.link.label}
          live={live}
          create={create}
          linkAs={linkAs}
        >
          <SearchCommand items={search} onNavigate={onNavigate} />
          <ShortcutsDialog />
          <HelpButtons docsUrl={docsUrl} />
        </TopBar>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
