"use client"

import { FileTextIcon, SearchIcon, ShapesIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { getNav } from "@/lib/nav"

// Every page, from the bundled registry (lib/nav): not part of each page's payload.
const sections = getNav()

/** ⌘K / Ctrl+K search over every docs page and component. */
export function CommandMenu() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  // The shortcut is bound while the trigger is mounted (a ref callback with cleanup, no effect).
  const bindShortcut = useCallback((node: HTMLButtonElement | null) => {
    if (!node) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.key === "k" || event.key === "K") &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        setOpen((value) => !value)
      } else if (event.key === "/" && !isTyping(event.target)) {
        event.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <Button
        ref={bindShortcut}
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Search documentation"
        aria-keyshortcuts="Meta+K Control+K"
        className="h-8 w-8 justify-start gap-2 px-0 font-normal text-muted-foreground max-sm:justify-center sm:w-56 sm:px-2.5 lg:w-64"
      >
        <SearchIcon />
        <span className="hidden sm:inline">Search documentation…</span>
        <KbdGroup className="ml-auto hidden sm:flex">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search documentation"
        description="Search the docs pages and components."
      >
        <Command>
          <CommandInput placeholder="Search docs and components…" />
          <CommandList className="max-h-96">
            <CommandEmpty>No results.</CommandEmpty>
            {sections.map((section) => (
              <CommandGroup
                key={`${section.group ?? ""}/${section.title}`}
                heading={section.title}
              >
                {section.links.map((link) => {
                  const Icon =
                    section.title === "Getting started"
                      ? FileTextIcon
                      : ShapesIcon
                  return (
                    <CommandItem
                      key={link.href}
                      value={`${link.title} ${link.description ?? ""}`}
                      onSelect={() => {
                        setOpen(false)
                        router.push(link.href)
                      }}
                    >
                      <Icon className="text-muted-foreground" />
                      {link.title}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  )
}
