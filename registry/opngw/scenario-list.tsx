"use client"

import * as React from "react"
import {
  ArrowUpCircleIcon,
  FileCode2Icon,
  RefreshCwIcon,
  SearchIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { fillLabel } from "@/components/opngw/security-format"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** The kinds of hub items. */
export type HubKind = "scenario" | "parser" | "collection" | "postoverflow"

/** An installed hub item. */
export interface HubItem {
  /** `author/name`, e.g. `crowdsecurity/http-probing`. */
  name: string
  kind: HubKind
  version: string
  /** Set when the hub has a newer version. */
  latestVersion?: string
  enabled: boolean
  /** Changed locally after installation: updates would overwrite the change. */
  tainted?: boolean
  /** Not from the hub at all (a local file). */
  local?: boolean
  description?: string
}

/** The texts of the scenario list. */
export interface ScenarioListLabels {
  kinds: Record<HubKind, string>
  search: string
  name: string
  version: string
  status: string
  enabled: string
  toggle: string
  update: string
  updateOne: string
  updateAll: string
  updateAvailable: string
  tainted: string
  taintedHint: string
  local: string
  localHint: string
  upToDate: string
  empty: string
  /** The accessible name of the card list that replaces the table on narrow widths. */
  label: string
}

export const SCENARIO_LIST_LABELS: ScenarioListLabels = {
  kinds: {
    scenario: "Scenarios",
    parser: "Parsers",
    collection: "Collections",
    postoverflow: "Postoverflows",
  },
  search: "Search installed items",
  name: "Name",
  version: "Version",
  status: "Status",
  enabled: "Enabled",
  toggle: "Enable {name}",
  update: "Update",
  updateOne: "Update {name} to {version}",
  updateAll: "Update all ({count})",
  updateAvailable: "{version} available",
  tainted: "Tainted",
  taintedHint: "Changed locally; an update overwrites the change",
  local: "Local",
  localHint: "A local file, not managed by the hub",
  upToDate: "Up to date",
  empty: "Nothing installed",
  label: "Installed items",
}

/**
 * The installed hub items, like `cscli hub list`: scenarios, parsers, collections and
 * postoverflows in tabs with version, an update-available badge, tainted and local status and an
 * enable switch. `onToggle`, `onUpdate` and `onUpdateAll` are callbacks.
 * Below 36rem of its own width (a container query) the rows turn into cards.
 */
export function ScenarioList({
  items,
  onToggle,
  onUpdate,
  onUpdateAll,
  kind: kindProp,
  onKindChange,
  locale = "en-US",
  labels: custom,
  className,
}: {
  items: HubItem[]
  onToggle?: (name: string, enabled: boolean) => void
  onUpdate?: (name: string) => void
  onUpdateAll?: (names: string[]) => void
  /** The tab shown (controlled). */
  kind?: HubKind
  onKindChange?: (kind: HubKind) => void
  locale?: string
  labels?: Partial<ScenarioListLabels>
  className?: string
}) {
  const labels = { ...SCENARIO_LIST_LABELS, ...custom }
  const [ownKind, setOwnKind] = React.useState<HubKind>("scenario")
  const kind = kindProp ?? ownKind
  const [query, setQuery] = React.useState("")
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const q = query.trim().toLowerCase()
  const shown = items.filter(
    (i) =>
      i.kind === kind &&
      (!q ||
        i.name.toLowerCase().includes(q) ||
        i.description?.toLowerCase().includes(q))
  )
  const updatable = items.filter((i) => i.latestVersion && !i.local)

  const renderStatus = (i: (typeof shown)[number]) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {i.latestVersion && !i.local && (
        <Badge variant="outline" className="gap-1">
          <ArrowUpCircleIcon className="size-3.5 text-info" aria-hidden />
          {fillLabel(labels.updateAvailable, {
            version: i.latestVersion,
          })}
        </Badge>
      )}
      {i.tainted && (
        <Badge variant="outline" className="gap-1" title={labels.taintedHint}>
          <TriangleAlertIcon className="size-3.5 text-warning" aria-hidden />
          {labels.tainted}
        </Badge>
      )}
      {i.local && (
        <Badge variant="outline" className="gap-1" title={labels.localHint}>
          <FileCode2Icon className="size-3.5" aria-hidden />
          {labels.local}
        </Badge>
      )}
      {!i.latestVersion && !i.tainted && !i.local && (
        <span className="text-xs text-muted-foreground">{labels.upToDate}</span>
      )}
      {onUpdate && i.latestVersion && !i.local && (
        <Button
          size="xs"
          variant="ghost"
          aria-label={fillLabel(labels.updateOne, {
            name: i.name,
            version: i.latestVersion,
          })}
          onClick={() => onUpdate(i.name)}
        >
          {labels.update}
        </Button>
      )}
    </div>
  )
  return (
    <div
      data-slot="scenario-list"
      className={cn("@container/scenarios flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <UnderlineTabs
          value={kind}
          onValueChange={(v) => {
            setOwnKind(v as HubKind)
            onKindChange?.(v as HubKind)
          }}
        >
          <UnderlineTabsList>
            {(Object.keys(labels.kinds) as HubKind[]).map((k) => (
              <UnderlineTabsTrigger
                key={k}
                value={k}
                count={items.filter((i) => i.kind === k).length}
              >
                {labels.kinds[k]}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
        <div className="relative min-w-48 flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
            className="pl-8"
          />
        </div>
        {onUpdateAll && updatable.length > 0 && (
          <Button
            variant="outline"
            onClick={() => onUpdateAll(updatable.map((i) => i.name))}
          >
            <RefreshCwIcon />
            {fillLabel(labels.updateAll, {
              count: number.format(updatable.length),
            })}
          </Button>
        )}
      </div>
      <ul
        aria-label={labels.label}
        className="flex flex-col divide-y rounded-lg border @xl/scenarios:hidden"
      >
        {shown.length === 0 && (
          <li className="flex h-20 items-center justify-center text-sm text-muted-foreground">
            {labels.empty}
          </li>
        )}
        {shown.map((i) => (
          <li
            key={i.name}
            className={cn(
              "flex min-w-0 items-start gap-3 p-3",
              !i.enabled && "text-muted-foreground"
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="min-w-0">
                <div className="truncate font-mono text-xs" title={i.name}>
                  {i.name}
                </div>
                {i.description && (
                  <div className="line-clamp-2 text-xs text-muted-foreground">
                    {i.description}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs">{i.version}</span>
                {renderStatus(i)}
              </div>
            </div>
            <Switch
              className="mt-0.5"
              checked={i.enabled}
              disabled={!onToggle}
              aria-label={fillLabel(labels.toggle, { name: i.name })}
              onCheckedChange={(on) => onToggle?.(i.name, on)}
            />
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-lg border @xl/scenarios:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.name}</TableHead>
              <TableHead>{labels.version}</TableHead>
              <TableHead>{labels.status}</TableHead>
              <TableHead className="w-24 text-right">
                {labels.enabled}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-20 text-center text-muted-foreground"
                >
                  {labels.empty}
                </TableCell>
              </TableRow>
            )}
            {shown.map((i) => (
              <TableRow
                key={i.name}
                className={cn(!i.enabled && "text-muted-foreground")}
              >
                <TableCell className="max-w-96">
                  <div className="truncate font-mono text-xs">{i.name}</div>
                  {i.description && (
                    <div className="truncate text-xs text-muted-foreground">
                      {i.description}
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-mono text-xs">{i.version}</TableCell>
                <TableCell>{renderStatus(i)}</TableCell>
                <TableCell className="text-right">
                  <Switch
                    checked={i.enabled}
                    disabled={!onToggle}
                    aria-label={fillLabel(labels.toggle, { name: i.name })}
                    onCheckedChange={(on) => onToggle?.(i.name, on)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
