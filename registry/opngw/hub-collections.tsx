"use client"

import * as React from "react"
import {
  CheckIcon,
  DownloadIcon,
  Loader2Icon,
  PackageIcon,
  SearchIcon,
} from "lucide-react"

import type { HubKind } from "@/components/opngw/scenario-list"
import { fillLabel } from "@/components/opngw/security-format"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** An item of the hub catalogue. */
export interface HubCatalogItem {
  name: string
  kind: HubKind
  version: string
  description: string
  author?: string
  downloads?: number
  installed: boolean
}

/** The texts of the hub catalogue. */
export interface HubCollectionsLabels {
  search: string
  allKinds: string
  kind: string
  kinds: Record<HubKind, string>
  install: string
  installOne: string
  installing: string
  installed: string
  downloads: string
  results: string
  empty: string
  more: string
}

export const HUB_COLLECTIONS_LABELS: HubCollectionsLabels = {
  search: "Search the hub",
  allKinds: "All kinds",
  kind: "Kind",
  kinds: {
    scenario: "Scenario",
    parser: "Parser",
    collection: "Collection",
    postoverflow: "Postoverflow",
  },
  install: "Install",
  installOne: "Install {name}",
  installing: "Installing…",
  installed: "Installed",
  downloads: "{count} downloads",
  results: "{count} results",
  empty: "Nothing in the hub matches",
  more: "Show more",
}

/**
 * A search of the hub catalogue with install: cards with kind, version, author, downloads and
 * description; installed items are marked. `onInstall` may return a promise, the card shows
 * progress until it settles. Search and kind filter run over `items`; `onSearch` lets a server
 * do it instead (the list shown is still `items`).
 */
export function HubCollections({
  items,
  onInstall,
  onSearch,
  pageSize = 12,
  locale = "en-US",
  labels: custom,
  className,
}: {
  items: HubCatalogItem[]
  onInstall?: (name: string) => void | Promise<void>
  /** Called with the query as it changes, for a server-side search. */
  onSearch?: (query: string) => void
  pageSize?: number
  locale?: string
  labels?: Partial<HubCollectionsLabels>
  className?: string
}) {
  const labels = { ...HUB_COLLECTIONS_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [kind, setKind] = React.useState<HubKind | "">("collection")
  const [limit, setLimit] = React.useState(pageSize)
  const [busy, setBusy] = React.useState<Set<string>>(new Set())
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const compact = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
  })
  const q = query.trim().toLowerCase()
  const found = items
    .filter(
      (i) =>
        (!kind || i.kind === kind) &&
        (!q ||
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q))
    )
    .sort(
      (a, b) =>
        Number(a.installed) - Number(b.installed) ||
        (b.downloads ?? 0) - (a.downloads ?? 0)
    )

  const install = async (name: string) => {
    if (!onInstall) return
    setBusy((s) => new Set(s).add(name))
    try {
      await onInstall(name)
    } finally {
      setBusy((s) => {
        const next = new Set(s)
        next.delete(name)
        return next
      })
    }
  }

  return (
    <div
      data-slot="hub-collections"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setLimit(pageSize)
              onSearch?.(e.target.value)
            }}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        <NativeSelect
          aria-label={labels.kind}
          value={kind}
          onChange={(e) => {
            setKind(e.target.value as HubKind | "")
            setLimit(pageSize)
          }}
        >
          <NativeSelectOption value="">{labels.allKinds}</NativeSelectOption>
          {(Object.keys(labels.kinds) as HubKind[]).map((k) => (
            <NativeSelectOption key={k} value={k}>
              {labels.kinds[k]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <span
          className="text-sm text-muted-foreground tabular-nums"
          aria-live="polite"
        >
          {fillLabel(labels.results, { count: number.format(found.length) })}
        </span>
      </div>
      {found.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {found.slice(0, limit).map((i) => (
            <li key={i.name}>
              <Card className="h-full gap-2 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                    <PackageIcon className="size-4" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs font-medium">
                      {i.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                      <span>{labels.kinds[i.kind]}</span>
                      <span className="font-mono">v{i.version}</span>
                      {i.downloads !== undefined && (
                        <span>
                          {fillLabel(labels.downloads, {
                            count: compact.format(i.downloads),
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">
                  {i.description}
                </p>
                <div className="flex justify-end">
                  {i.installed ? (
                    <Badge variant="outline" className="gap-1">
                      <CheckIcon
                        className="size-3.5 text-success"
                        aria-hidden
                      />
                      {labels.installed}
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!onInstall || busy.has(i.name)}
                      aria-label={fillLabel(labels.installOne, {
                        name: i.name,
                      })}
                      onClick={() => install(i.name)}
                    >
                      {busy.has(i.name) ? (
                        <Loader2Icon className="animate-spin motion-reduce:animate-none" />
                      ) : (
                        <DownloadIcon />
                      )}
                      {busy.has(i.name) ? labels.installing : labels.install}
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {found.length > limit && (
        <Button
          variant="ghost"
          className="self-center"
          onClick={() => setLimit(limit + pageSize)}
        >
          {labels.more}
        </Button>
      )}
    </div>
  )
}
