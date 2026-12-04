import { XIcon } from "lucide-react"

import {
  type FacetOption,
  FacetList,
  PanelSection,
} from "@/components/opngw/log-facets"
import { Input } from "@/components/ui/input"

/**
 * A free-text filter of the panel (request id, credential): a GET form on one parameter that keeps
 * the others, with a link that clears it. Folded unless set.
 */
export function TextFilter({
  title,
  name,
  value,
  placeholder,
  keep = new URLSearchParams(),
  clearHref,
  clearLabel = "Clear",
  linkAs: LinkAs = "a",
}: {
  title: string
  name: string
  value?: string
  placeholder?: string
  /** The other query parameters, kept as hidden fields. */
  keep?: URLSearchParams
  /** This view without the filter. */
  clearHref: string
  clearLabel?: string
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
}) {
  return (
    <PanelSection title={title} active={!!value} defaultOpen={false}>
      <form action="" key={value ?? ""} className="flex items-center gap-1">
        {[...keep.entries()]
          .filter(([k]) => k !== name)
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <Input
          name={name}
          defaultValue={value ?? ""}
          placeholder={placeholder}
          aria-label={title}
          className="h-7 font-mono text-xs"
        />
        {value && (
          <LinkAs
            href={clearHref}
            aria-label={clearLabel}
            title={clearLabel}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </LinkAs>
        )}
      </form>
    </PanelSection>
  )
}

/** The foot of the panel: where the counts come from and a link that clears all filters. */
export function PanelFooter({
  rows,
  clearHref,
  clearLabel = "Clear filters",
  note = (count) => `Counts from the ${count} loaded rows.`,
  linkAs: LinkAs = "a",
}: {
  /** Formatted number of rows the counts are based on. */
  rows: string
  /** Set when a filter is active. */
  clearHref?: string
  clearLabel?: string
  note?: (count: string) => string
  linkAs?: React.ElementType
}) {
  return (
    <div className="mt-auto flex flex-col gap-2 px-3 py-3 text-xs text-muted-foreground">
      {clearHref && (
        <LinkAs
          href={clearHref}
          className="inline-flex items-center gap-1 self-start font-medium text-foreground underline-offset-4 hover:underline"
        >
          <XIcon className="size-3.5" />
          {clearLabel}
        </LinkAs>
      )}
      <p>{note(rows)}</p>
    </div>
  )
}

/** A time range of the panel; the first option ("all loaded rows") has no value. */
export interface TimeRange {
  value: string
  label: string
}

const RANGES: TimeRange[] = [
  { value: "1h", label: "Last 60 minutes" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
]

/**
 * The time range of the panel: all loaded rows, or the last hour, day or week of them (narrowing
 * the loaded rows when the API has no lower time bound). Choosing the current range clears it.
 */
export function TimeRangeSection({
  range,
  href,
  ranges = RANGES,
  title = "Time range",
  allLabel = "All loaded rows",
  linkAs,
}: {
  /** The current range's value; `undefined` for all loaded rows. */
  range: string | undefined
  /** This view with another range (`undefined`: all loaded rows). */
  href: (range: string | undefined) => string
  ranges?: TimeRange[]
  title?: string
  allLabel?: string
  linkAs?: React.ElementType
}) {
  const options: FacetOption[] = [
    { value: "all", label: allLabel, href: href(undefined), checked: !range },
    ...ranges.map((r) => ({
      value: r.value,
      label: r.label,
      href: href(r.value === range ? undefined : r.value),
      checked: r.value === range,
    })),
  ]
  return (
    <PanelSection title={title} active={!!range}>
      <FacetList options={options} linkAs={linkAs} />
    </PanelSection>
  )
}
