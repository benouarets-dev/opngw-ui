"use client"

import {
  type AppNavItem,
  AppSidebar,
  type AppSidebarLabels,
  activeLink,
} from "@/components/opngw/app-sidebar"
import {
  HelpButtons,
  type HelpButtonsLabels,
} from "@/components/opngw/help-buttons"
import {
  OrgSwitcher,
  type OrgSwitcherLabels,
  type SwitcherFooter,
  type SwitcherOrganization,
} from "@/components/opngw/org-switcher"
import {
  SearchCommand,
  type SearchCommandLabels,
  type SearchItem,
} from "@/components/opngw/search-command"
import {
  ShortcutsDialog,
  type ShortcutsDialogLabels,
} from "@/components/opngw/shortcuts-dialog"
import {
  TopBar,
  type TopBarLabels,
  type TopBarLink,
} from "@/components/opngw/top-bar"
import {
  type UserMenuAction,
  type UserMenuLabels,
  type UserMenuLanguage,
  type UserMenuLink,
  UserMenu,
} from "@/components/opngw/user-menu"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

/** The texts of the shell, per part; each falls back to that component's `*_LABELS`. */
export interface ConsoleShellLabels {
  sidebar?: Partial<AppSidebarLabels>
  orgSwitcher?: Partial<OrgSwitcherLabels>
  userMenu?: Partial<UserMenuLabels>
  topBar?: Partial<TopBarLabels>
  search?: Partial<SearchCommandLabels>
  shortcuts?: Partial<ShortcutsDialogLabels>
  help?: Partial<HelpButtonsLabels>
}

/**
 * The whole frame of an opngw console: the sidebar with the organization switcher and the user
 * menu, the top bar with the page's name, "Create new" and the help buttons, the ⌘K search over
 * every page (with a search button for touch devices) and the "?" shortcuts dialog, and the page
 * in between. Data-driven: navigation, organizations and the person come in as props; `pathname`
 * marks the active entry and names the page; `onNavigate` and `linkAs` take the router and link of
 * your framework; `labels` carries the texts of every part.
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
  userActions,
  create,
  extraSearch = [],
  docsUrl,
  live,
  onNavigate,
  linkAs,
  defaultOpen = true,
  searchTrigger = "icon",
  actions,
  labels = {},
  className,
  children,
}: {
  /** Groups of sidebar entries. */
  nav: AppNavItem[][]
  /** The current path, e.g. `usePathname()`. */
  pathname: string
  /** The organizations and tenants of the switcher. */
  organizations: SwitcherOrganization[]
  /** The current tenant's id. */
  tenant?: string
  /** A link at the bottom of the switcher. */
  switcherFooter?: SwitcherFooter
  /** The signed-in person. */
  user: { name?: string; email: string; avatarUrl?: string }
  /** Links of the user menu. */
  userLinks?: UserMenuLink[]
  languages?: UserMenuLanguage[]
  locale?: string
  onLocaleChange?: (locale: string) => void | Promise<void>
  onSignOut?: () => void | Promise<void>
  /** Extra entries of the user menu before sign out. */
  userActions?: UserMenuAction[]
  /** Entries of the "Create new" menu. */
  create?: TopBarLink[]
  /** More destinations of the search (e.g. other tenants). */
  extraSearch?: SearchItem[]
  /** The guides; adds the docs button. */
  docsUrl?: string
  /** The page streams: a pulsing dot next to its name. */
  live?: boolean
  /** Navigates (search, switcher); defaults to loading the page. */
  onNavigate?: (href: string) => void
  /** The link component, e.g. Next.js `Link`. */
  linkAs?: React.ElementType
  /** The sidebar starts expanded (e.g. from the `sidebar_state` cookie). */
  defaultOpen?: boolean
  /** A visible opener for the search; `icon` suits touch devices, which have no ⌘K. */
  searchTrigger?: "none" | "button" | "icon"
  /** More buttons in the top bar, left of the help buttons. */
  actions?: React.ReactNode
  /** Texts of every part; see `ConsoleShellLabels`. */
  labels?: ConsoleShellLabels
  /** Classes of the content area. */
  className?: string
  /** The page. */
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
        labels={labels.sidebar}
        header={
          <OrgSwitcher
            organizations={organizations}
            current={tenant}
            footer={switcherFooter}
            onNavigate={onNavigate}
            linkAs={linkAs}
            labels={labels.orgSwitcher}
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
            actions={userActions}
            linkAs={linkAs}
            labels={labels.userMenu}
          />
        }
      />
      <SidebarInset className={cn("min-w-0", className)}>
        <TopBar
          title={active?.link.label}
          live={live}
          create={create}
          linkAs={linkAs}
          labels={labels.topBar}
        >
          <SearchCommand
            items={search}
            onNavigate={onNavigate}
            trigger={searchTrigger}
            labels={labels.search}
          />
          <ShortcutsDialog labels={labels.shortcuts} />
          {actions}
          <HelpButtons docsUrl={docsUrl} labels={labels.help} />
        </TopBar>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
