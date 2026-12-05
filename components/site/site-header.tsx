import Link from "next/link"

import { Button } from "@/components/ui/button"
import { getNav } from "@/lib/nav"
import { GITHUB_URL } from "@/lib/registry"

import { CommandMenu } from "./command-menu"
import { GitHubIcon } from "./icons"
import { Mark } from "./mark"
import { MobileNav } from "./mobile-nav"
import { ThemeToggle } from "./theme-toggle"
import { ChartPalettePicker } from "@/components/opngw/chart-palette"

const LINKS = [
  { title: "Docs", href: "/docs" },
  { title: "Components", href: "/docs/components" },
  { title: "Blocks", href: "/blocks" },
  { title: "Native", href: "/docs/native" },
]

export function SiteHeader() {
  const sections = getNav()
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-2 px-4 md:gap-4 md:px-6">
        <MobileNav sections={sections} />
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Mark />
          <span className="font-semibold tracking-tight">opngw/ui</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <Button
              key={link.href}
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href={link.href} />}
              className="text-muted-foreground hover:text-foreground"
            >
              {link.title}
            </Button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <CommandMenu sections={sections} />
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<a href={GITHUB_URL} target="_blank" rel="noreferrer" />}
            aria-label="GitHub repository"
          >
            <GitHubIcon />
          </Button>
          <ChartPalettePicker />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
