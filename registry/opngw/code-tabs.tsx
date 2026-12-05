"use client"

import { useSyncExternalStore } from "react"

import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { cn } from "@/lib/utils"

/** One tab: its value (what is remembered), its label and its panel. */
export interface CodeTab {
  value: string
  /** Defaults to the value. */
  label?: React.ReactNode
  content: React.ReactNode
}

/** The texts of the code tabs. */
export interface CodeTabsLabels {
  /** Accessible name of the tab list. */
  label: string
}

export const CODE_TABS_LABELS: CodeTabsLabels = {
  label: "Variant",
}

interface Store {
  subscribe: (listener: () => void) => () => void
  read: () => string | null
  write: (value: string) => void
}

// One store per sync key: localStorage (shared with other browser tabs through the `storage`
// event) and, if storage is blocked, memory for this page view. Read with useSyncExternalStore.
const stores = new Map<string, Store>()

function storeOf(key: string): Store {
  let store = stores.get(key)
  if (store) return store
  const storageKey = `code-tabs:${key}`
  const listeners = new Set<() => void>()
  let memory: string | null = null
  store = {
    subscribe(listener) {
      listeners.add(listener)
      const onStorage = (event: StorageEvent) =>
        event.key === storageKey && listener()
      window.addEventListener("storage", onStorage)
      return () => {
        listeners.delete(listener)
        window.removeEventListener("storage", onStorage)
      }
    },
    read() {
      try {
        return localStorage.getItem(storageKey) ?? memory
      } catch {
        return memory
      }
    },
    write(value) {
      memory = value
      try {
        localStorage.setItem(storageKey, value)
      } catch {
        // Storage blocked: the choice holds for this page view only.
      }
      listeners.forEach((listener) => listener())
    },
  }
  stores.set(key, store)
  return store
}

const NO_STORE: Store = {
  subscribe: () => () => {},
  read: () => null,
  write: () => {},
}

/**
 * The choice of a sync key (e.g. `"package-manager"`), for showing matching content outside the
 * tabs; `null` until the reader chose or on the server.
 */
export function useCodeTabChoice(syncKey: string) {
  const store = storeOf(syncKey)
  return useSyncExternalStore(store.subscribe, store.read, () => null)
}

/**
 * Tabs of code: one example in several languages, or one command per package manager. With a
 * `syncKey`, every tab group of that key switches together, the choice is kept in localStorage
 * and follows changes made in other browser tabs; the first tab shows until the reader chooses
 * (and on the server). Panels are usually `DocsCodeBlock`s with `inTabs`. `mono` sets the tab
 * labels in the monospaced font (package managers, file names).
 */
export function CodeTabs({
  tabs,
  syncKey,
  mono = false,
  labels: custom,
  className,
}: {
  tabs: CodeTab[]
  /** Tab groups with the same key switch together and remember the choice. */
  syncKey?: string
  mono?: boolean
  labels?: Partial<CodeTabsLabels>
  className?: string
}) {
  const labels = { ...CODE_TABS_LABELS, ...custom }
  const store = syncKey ? storeOf(syncKey) : NO_STORE
  const stored = useSyncExternalStore(store.subscribe, store.read, () => null)
  const values = tabs.map((t) => t.value)
  const state = syncKey
    ? {
        value: stored && values.includes(stored) ? stored : values[0],
        onValueChange: (next: unknown) => store.write(String(next)),
      }
    : { defaultValue: values[0] }
  return (
    <UnderlineTabs
      {...state}
      data-slot="code-tabs"
      className={cn(
        "gap-0 overflow-hidden rounded-xl border bg-muted/40 dark:bg-muted/20",
        className
      )}
    >
      <UnderlineTabsList aria-label={labels.label} className="px-2">
        {tabs.map((tab) => (
          <UnderlineTabsTrigger
            key={tab.value}
            value={tab.value}
            className={cn(mono && "font-mono")}
          >
            {tab.label ?? tab.value}
          </UnderlineTabsTrigger>
        ))}
      </UnderlineTabsList>
      {tabs.map((tab) => (
        <UnderlineTabsContent
          key={tab.value}
          value={tab.value}
          className="relative"
        >
          {tab.content}
        </UnderlineTabsContent>
      ))}
    </UnderlineTabs>
  )
}
