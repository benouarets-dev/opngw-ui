"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import {
  SectionNavbar,
  type SectionNavbarProps,
} from "@/components/opngw/section-navbar"
import { Button } from "@/components/ui/button"
import { sample } from "@/examples/sections"

// A plain mark (no lettering), so the name beside it forms the wordmark.
const RELAY_MARK =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8"/><path d="M10 22V10h7a4 4 0 0 1 0 8h-7m7 0 5 4" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  )

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunIcon className="dark:hidden" />
      <MoonIcon className="hidden dark:block" />
    </Button>
  )
}

/**
 * The navigation bar section with a wordmark (`brand.wordmark`: the logo and the name) and an
 * `extra` slot holding a theme toggle, shown in the bar at every width.
 */
export default function SectionNavbarWordmark() {
  return (
    <SectionNavbar
      {...sample<SectionNavbarProps>("navbar", "simple")}
      brand={{
        name: "Relay",
        href: "#",
        logo: { src: RELAY_MARK, alt: "Relay" },
        wordmark: true,
      }}
      extra={<ThemeButton />}
    />
  )
}
