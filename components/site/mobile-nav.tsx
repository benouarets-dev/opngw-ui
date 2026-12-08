"use client"

import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { getNav } from "@/lib/nav"

import { DocsNav } from "./docs-nav"
import { Mark } from "./mark"

// Every page, from the bundled registry (lib/nav): not part of each page's payload.
const sections = getNav()

/** The navigation on small screens: a sheet from the left with every page. */
export function MobileNav() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open navigation"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle className="flex items-center gap-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Mark className="h-[19px]" />
              <span className="font-display font-semibold tracking-[-0.02em]">
                opngw{" "}
                <span className="font-normal text-muted-foreground">ui</span>
              </span>
            </Link>
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Documentation" className="overflow-y-auto px-2 py-4">
          <DocsNav sections={sections} onNavigate={() => setOpen(false)} />
        </nav>
      </SheetContent>
    </Sheet>
  )
}
