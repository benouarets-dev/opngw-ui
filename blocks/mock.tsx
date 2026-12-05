"use client"

// Mock data and the console frame shared by the blocks: one organization with two tenants, the
// console's navigation and a signed-in person. Deterministic, so screenshots are stable.
import {
  ActivityIcon,
  BoxIcon,
  BookOpenIcon,
  DatabaseIcon,
  LayersIcon,
  LayoutGridIcon,
  SettingsIcon,
  ShieldIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react"

import type { AppNavItem } from "@/components/opngw/app-sidebar"
import { ConsoleShell } from "@/components/opngw/console-shell"

export const BASE = "/t/acme-production"

export const NAV: AppNavItem[][] = [
  [
    { href: BASE, label: "Overview", icon: LayoutGridIcon, exact: true },
    { href: `${BASE}/applications`, label: "Applications", icon: LayersIcon },
  ],
  [
    {
      href: `${BASE}/databases`,
      label: "Storage",
      icon: DatabaseIcon,
      children: [
        { href: `${BASE}/databases`, label: "Databases" },
        { href: `${BASE}/storage`, label: "Buckets", exact: true },
        { href: `${BASE}/storage/keys`, label: "Access keys" },
      ],
    },
    { href: `${BASE}/registry`, label: "Registry", icon: BoxIcon },
    {
      href: `${BASE}/firewall`,
      label: "Security",
      icon: ShieldIcon,
      children: [
        { href: `${BASE}/firewall`, label: "Firewall" },
        { href: `${BASE}/api-keys`, label: "API keys" },
        { href: `${BASE}/certificates`, label: "Certificates" },
      ],
    },
    {
      href: `${BASE}/directories`,
      label: "Identity",
      icon: UsersIcon,
      children: [
        { href: `${BASE}/directories`, label: "Token issuers" },
        { href: `${BASE}/realms`, label: "User directories" },
      ],
    },
    {
      href: `${BASE}/live`,
      label: "Observability",
      icon: ActivityIcon,
      children: [
        { href: `${BASE}/live`, label: "Live" },
        { href: `${BASE}/traffic`, label: "Traffic log" },
        { href: `${BASE}/security-events`, label: "Security events" },
        { href: `${BASE}/audit`, label: "Audit log" },
      ],
    },
  ],
  [
    {
      href: `${BASE}/members`,
      label: "Settings",
      icon: SettingsIcon,
      children: [
        { href: `${BASE}/members`, label: "Members" },
        { href: `${BASE}/log-exports`, label: "Log export" },
        { href: `${BASE}/retention`, label: "Data retention" },
      ],
    },
  ],
  [
    {
      href: "/settings",
      label: "Account",
      icon: UserCogIcon,
      children: [
        { href: "/settings", label: "General", exact: true },
        { href: "/settings/security", label: "Security" },
        { href: "/settings/members", label: "Members" },
        { href: "/settings/tenants", label: "Tenants" },
      ],
    },
  ],
]

export const ORGANIZATIONS = [
  {
    id: "acme",
    name: "Acme",
    tenants: [
      { id: "acme-production", name: "Production", href: BASE },
      { id: "acme-staging", name: "Staging", href: "/t/acme-staging" },
    ],
  },
]

export const USER = { name: "Ada Lorenz", email: "ada@acme.example" }

/** Links of the blocks stay on the page, so a click never leaves a screenshot. */
export function MockLink({
  href,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  return <a href="#" data-href={href} {...props} />
}

/** The console frame of the blocks; links stay on the page (`#`), so a screenshot is stable. */
export function MockConsole({
  pathname,
  live,
  bare,
  children,
}: {
  pathname: string
  live?: boolean
  /** The page fills the area itself (log explorer): no padding. */
  bare?: boolean
  children: React.ReactNode
}) {
  return (
    <ConsoleShell
      nav={NAV}
      pathname={pathname}
      organizations={ORGANIZATIONS}
      tenant="acme-production"
      switcherFooter={{
        label: "New tenant",
        hint: "A separate space for applications, data and settings",
        href: "#",
      }}
      user={USER}
      userLinks={[
        { label: "Account", href: "#", icon: UserCogIcon },
        {
          label: "Docs",
          href: "https://opngw.com/docs",
          icon: BookOpenIcon,
          external: true,
        },
      ]}
      languages={[
        { value: "en", label: "English", flag: "🇬🇧" },
        { value: "de", label: "Deutsch", flag: "🇩🇪" },
      ]}
      locale="en-US"
      onLocaleChange={() => {}}
      onSignOut={() => {}}
      create={[
        { label: "Application", href: "#" },
        { label: "SQLite database", href: "#" },
        { label: "PostgreSQL database", href: "#" },
        { label: "Bucket", href: "#" },
        { label: "API key", href: "#" },
      ]}
      docsUrl="https://opngw.com/docs"
      live={live}
      onNavigate={() => {}}
      linkAs={MockLink}
    >
      {bare ? (
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      ) : (
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 lg:px-8 lg:py-10">
          {children}
        </main>
      )}
    </ConsoleShell>
  )
}
