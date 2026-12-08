import Link from "next/link"

import { Button } from "@/components/ui/button"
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
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 site-gutter backdrop-blur-md supports-backdrop-filter:bg-background/80">
      <div className="rail-frame flex h-14 items-center gap-2 px-3 sm:px-6 md:gap-4 lg:px-8">
        <MobileNav />
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-display text-[1.0625rem] font-semibold tracking-[-0.02em]"
        >
          <Mark className="h-[19px]" />
          <span>
            opngw <span className="font-normal text-muted-foreground">ui</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Button
              key={link.href}
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href={link.href} />}
              className="h-8 text-sm text-muted-foreground hover:text-foreground"
            >
              {link.title}
            </Button>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <CommandMenu />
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
