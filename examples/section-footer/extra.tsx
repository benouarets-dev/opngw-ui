"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import {
  SectionFooter,
  type SectionFooterProps,
} from "@/components/opngw/section-footer"
import { Button } from "@/components/ui/button"
import { sample } from "@/examples/sections"

/**
 * The footer with custom `children` above the bottom bar (a status note) and an
 * `extra` slot in the bottom bar holding a theme toggle.
 */
export default function SectionFooterExtra() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <SectionFooter
      {...sample<SectionFooterProps>("footer", "columns")}
      brand={{
        name: "Relay",
        description:
          "Workflow automation for teams that care about the details.",
      }}
      extra={
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <SunIcon className="dark:hidden" />
          <MoonIcon className="hidden dark:block" />
        </Button>
      }
    >
      <p className="text-sm text-muted-foreground">
        All systems operational · Hosted in Frankfurt, Germany
      </p>
    </SectionFooter>
  )
}
