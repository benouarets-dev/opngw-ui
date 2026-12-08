"use client"

import { Command as CommandPrimitive } from "cmdk"
import {
  CornerDownLeftIcon,
  FileTextIcon,
  SearchIcon,
  ShapesIcon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { getNav } from "@/lib/nav"

// Every page, from the bundled registry (lib/nav): not part of each page's payload.
const sections = getNav()

/** ⌘K / Ctrl+K search over every docs page and component. */
export function CommandMenu() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const router = useRouter()

  const handleOpenChange = useCallback((value: boolean) => {
    setOpen(value)
    if (!value) setQuery("")
  }, [])

  // The shortcut is bound while the trigger is mounted (a ref callback with cleanup, no effect).
  const bindShortcut = useCallback((node: HTMLButtonElement | null) => {
    if (!node) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.key === "k" || event.key === "K") &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        setOpen((value) => {
          if (value) setQuery("")
          return !value
        })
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
        onClick={() => handleOpenChange(true)}
        aria-label="Search documentation"
        aria-keyshortcuts="Meta+K Control+K"
        className="h-8 w-8 justify-start gap-2 border bg-surface/60 px-0 font-normal text-muted-foreground shadow-none transition-colors hover:border-foreground/30 hover:bg-surface hover:text-foreground max-sm:justify-center sm:w-52 sm:px-2.5 lg:w-60"
      >
        <SearchIcon className="size-3.5 shrink-0 opacity-70" />
        <span className="hidden text-[0.8125rem] sm:inline">Search docs…</span>
        <kbd className="pointer-events-none ml-auto hidden h-5 shrink-0 items-center border bg-background px-1.5 font-mono text-[0.6875rem] font-medium text-muted-foreground select-none sm:inline-flex">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search documentation"
        description="Search the docs pages and components."
        className="brand-site top-[14vh] rounded-none! border bg-background p-0 shadow-[var(--shadow-panel)] ring-0 sm:max-w-xl"
      >
        <Command className="rounded-none! bg-background p-0 text-foreground">
          <div className="flex h-12 items-center gap-2.5 border-b px-4">
            <SearchIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <CommandPrimitive.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search docs, components and blocks…"
              className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <XIcon className="size-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden h-5 shrink-0 items-center border bg-surface px-1.5 font-mono text-[0.6875rem] text-muted-foreground select-none sm:inline-flex">
                ESC
              </kbd>
            )}
          </div>
          <CommandList className="max-h-[min(26rem,55vh)] p-1.5">
            <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
              {query.trim()
                ? `No results for “${query.trim()}”.`
                : "No results."}
            </CommandEmpty>
            {sections.map((section) => (
              <CommandGroup
                key={`${section.group ?? ""}/${section.title}`}
                heading={section.title}
                className="p-1 **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:font-mono **:[[cmdk-group-heading]]:text-[0.6875rem] **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:tracking-wider **:[[cmdk-group-heading]]:text-muted-foreground **:[[cmdk-group-heading]]:uppercase"
              >
                {section.links.map((link) => {
                  const Icon =
                    section.title === "Getting started"
                      ? FileTextIcon
                      : ShapesIcon
                  return (
                    <CommandItem
                      key={link.href}
                      value={`${link.title} ${section.title} ${link.description ?? ""}`}
                      onSelect={() => {
                        handleOpenChange(false)
                        router.push(link.href)
                      }}
                      className="items-center gap-3 rounded-none! px-2.5 py-2 data-selected:bg-surface [&>svg:last-child]:hidden"
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate font-medium">
                          {link.title}
                        </span>
                        {link.description && (
                          <span className="truncate text-xs text-muted-foreground">
                            {link.description}
                          </span>
                        )}
                      </div>
                      <span className="ml-auto shrink-0 text-muted-foreground opacity-0 transition-opacity group-data-selected/command-item:opacity-70">
                        <CornerDownLeftIcon aria-hidden className="size-3.5" />
                      </span>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
          <div className="flex items-center justify-between border-t bg-surface/50 px-4 py-2 font-mono text-[0.6875rem] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <kbd className="border bg-background px-1 py-0.5 text-[0.625rem]">
                  ↑↓
                </kbd>
                Navigate
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="border bg-background px-1 py-0.5 text-[0.625rem]">
                  ↵
                </kbd>
                Open
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="border bg-background px-1 py-0.5 text-[0.625rem]">
                  Esc
                </kbd>
                Close
              </span>
            </div>
            <span className="hidden sm:inline">Press / to search</span>
          </div>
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
