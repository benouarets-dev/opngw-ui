"use client"

import { PlusIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import {
  SECTION_COMPONENTS,
  type SectionComponents,
} from "@/components/opngw/page-renderer"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** A variant of a section type with complete sample props. */
export interface SectionCatalogVariant {
  value: string
  label: string
  props: Record<string, unknown>
}

/** A section type in the picker (the shape of a CMS section catalog entry). */
export interface SectionCatalogLike {
  type: string
  title: string
  description?: string
  variants: SectionCatalogVariant[]
}

/** The UI texts of the section picker. */
export interface SectionPickerLabels {
  search: string
  searchPlaceholder: string
  types: string
  all: string
  insert: string
  noResults: string
  variants: string
}

export const SECTION_PICKER_LABELS: SectionPickerLabels = {
  search: "Search sections",
  searchPlaceholder: "Search sections…",
  types: "Section types",
  all: "All",
  insert: "Insert {type}: {variant}",
  noResults: "No sections match “{query}”.",
  variants: "{n} variants",
}

/** The width the previews are laid out at before they are scaled down. */
const FRAME = 1280

/**
 * Scales the frame to the thumbnail's width: a ref callback with a ResizeObserver that writes a CSS
 * variable, so resizing never re-renders the previews.
 */
function scaleToFit(el: HTMLDivElement | null) {
  if (!el) return
  const set = () =>
    el.style.setProperty("--thumb-scale", String(el.clientWidth / FRAME))
  set()
  const observer = new ResizeObserver(set)
  observer.observe(el)
  return () => observer.disconnect()
}

/**
 * Pick a section to insert into a page: a search, the section types, and live thumbnails of every
 * variant (the real section with its sample props, scaled down, inert and hidden from assistive
 * technology). Choosing a thumbnail calls `onInsert` with the type, the variant and a copy of its
 * props.
 */
export function SectionPicker({
  catalog,
  onInsert,
  components = SECTION_COMPONENTS,
  defaultType,
  labels: custom,
  className,
}: {
  catalog: SectionCatalogLike[]
  onInsert: (
    type: string,
    variant: string,
    props: Record<string, unknown>
  ) => void
  /** Section components by type; defaults to `SECTION_COMPONENTS`. */
  components?: SectionComponents
  /** The type shown first; defaults to the first of the catalog. */
  defaultType?: string
  labels?: Partial<SectionPickerLabels>
  className?: string
}) {
  const labels = { ...SECTION_PICKER_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [type, setType] = React.useState(
    defaultType ?? catalog[0]?.type ?? "all"
  )
  const searchId = React.useId()
  const q = query.trim().toLowerCase()
  const entries = catalog
    .filter((entry) => q || type === "all" || entry.type === type)
    .map((entry) => ({
      ...entry,
      variants: q
        ? entry.variants.filter((variant) =>
            [entry.title, entry.description ?? "", variant.label, entry.type]
              .join(" ")
              .toLowerCase()
              .includes(q)
          )
        : entry.variants,
    }))
    .filter((entry) => entry.variants.length)

  return (
    <div className={cn("flex min-h-0 flex-col gap-4 md:flex-row", className)}>
      <div className="flex shrink-0 flex-col gap-3 md:w-52">
        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            {labels.search}
          </label>
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchPlaceholder}
            className="pl-8"
          />
        </div>
        <nav aria-label={labels.types}>
          <ul className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
            {[
              { type: "all", title: labels.all, variants: [] as unknown[] },
              ...catalog,
            ].map((entry) => (
              <li key={entry.type} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={!q && type === entry.type}
                  onClick={() => {
                    setType(entry.type)
                    setQuery("")
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    !q && type === entry.type && "bg-muted font-medium"
                  )}
                >
                  {entry.title}
                  {entry.type !== "all" && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {entry.variants.length}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="min-w-0 flex-1">
        {entries.length === 0 ? (
          <p
            role="status"
            className="p-8 text-center text-sm text-muted-foreground"
          >
            {labels.noResults.replace("{query}", query)}
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            {entries.map((entry) => {
              const Component = components[entry.type]
              return (
                <section
                  key={entry.type}
                  aria-labelledby={`${searchId}-${entry.type}`}
                >
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h3
                      id={`${searchId}-${entry.type}`}
                      className="font-semibold"
                    >
                      {entry.title}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {labels.variants.replace(
                        "{n}",
                        String(entry.variants.length)
                      )}
                    </span>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {entry.variants.map((variant) => (
                      <li
                        key={variant.value}
                        className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition hover:border-[var(--chart-1)] hover:shadow-md has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-ring/50"
                      >
                        <div
                          ref={scaleToFit}
                          aria-hidden
                          inert
                          className="pointer-events-none relative aspect-[16/10] w-full overflow-hidden border-b bg-background select-none"
                        >
                          <div
                            className="absolute top-0 left-0 origin-top-left [transform:scale(var(--thumb-scale,0.25))_translateZ(0)]"
                            style={{ width: FRAME }}
                          >
                            {Component ? (
                              <Component {...variant.props} />
                            ) : null}
                          </div>
                        </div>
                        <span className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                          <span className="font-medium">{variant.label}</span>
                          <PlusIcon
                            aria-hidden
                            className="size-4 text-muted-foreground transition group-hover:text-foreground"
                          />
                        </span>
                        {/* The button covers the card; the preview is a sibling, so no
                            interactive content is nested inside it. */}
                        <button
                          type="button"
                          aria-label={labels.insert
                            .replace("{type}", entry.title)
                            .replace("{variant}", variant.label)}
                          onClick={() =>
                            onInsert(
                              entry.type,
                              variant.value,
                              structuredClone(variant.props)
                            )
                          }
                          className="absolute inset-0 rounded-xl outline-none"
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
