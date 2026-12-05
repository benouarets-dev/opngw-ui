"use client"

import {
  AreaChartIcon,
  BarChart3Icon,
  BarChartHorizontalIcon,
  FilterIcon,
  GaugeIcon,
  GridIcon,
  HashIcon,
  LayoutDashboardIcon,
  LineChartIcon,
  PieChartIcon,
  PlusIcon,
  SearchIcon,
  TableIcon,
} from "lucide-react"
import * as React from "react"

import { fill } from "@/components/opngw/chart-kit"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The visual forms a widget can take. */
export type WidgetChartKind =
  | "stat"
  | "line"
  | "area"
  | "column"
  | "bar"
  | "donut"
  | "table"
  | "heatmap"
  | "funnel"
  | "gauge"

/** Widget width, as in `dashboard-grid`: S = a quarter, M = a third, L = half, XL = full. */
export type TemplateWidgetSize = "s" | "m" | "l" | "xl"

/** A widget of a template: what it shows, how and how wide. */
export interface TemplateWidget {
  /** The catalogue entry (metric) it shows. */
  type: string
  title: string
  chart: WidgetChartKind
  size: TemplateWidgetSize
}

/** A dashboard to start from. */
export interface DashboardTemplate {
  id: string
  title: string
  description: string
  category: string
  widgets: TemplateWidget[]
}

/** An entry of the widget catalogue. */
export interface CatalogWidget {
  type: string
  title: string
  description: string
  category: string
  /** The forms it can take, the first is the default. */
  charts: WidgetChartKind[]
  defaultSize?: TemplateWidgetSize
}

/** What the picker adds to a dashboard. */
export interface PickedWidget {
  type: string
  title: string
  chart: WidgetChartKind
  size: TemplateWidgetSize
}

/** The texts of the template gallery and the widget picker. */
export interface DashboardTemplatesLabels {
  gallery: string
  search: string
  all: string
  useTemplate: string
  blank: string
  blankDescription: string
  /** Count of widgets: `{count}`. */
  widgets: string
  noResults: string
  addWidget: string
  pickerTitle: string
  pickerDescription: string
  chartType: string
  charts: Record<WidgetChartKind, string>
  size: string
  sizes: Record<TemplateWidgetSize, string>
  add: string
  cancel: string
  /** Accessible description of a template preview: `{title}`, `{widgets}`. */
  preview: string
}

export const DASHBOARD_TEMPLATES_LABELS: DashboardTemplatesLabels = {
  gallery: "Dashboard templates",
  search: "Search templates",
  all: "All",
  useTemplate: "Use template",
  blank: "Blank dashboard",
  blankDescription: "Start empty and add widgets one by one.",
  widgets: "{count} widgets",
  noResults: "Nothing matches your search.",
  addWidget: "Add widget",
  pickerTitle: "Add a widget",
  pickerDescription: "Pick a metric, then how to show it.",
  chartType: "Chart type",
  charts: {
    stat: "Number",
    line: "Line",
    area: "Area",
    column: "Column",
    bar: "Bar list",
    donut: "Donut",
    table: "Table",
    heatmap: "Heatmap",
    funnel: "Funnel",
    gauge: "Gauge",
  },
  size: "Width",
  sizes: { s: "S", m: "M", l: "L", xl: "XL" },
  add: "Add",
  cancel: "Cancel",
  preview: "Layout of {title}: {widgets}",
}

const CHART_ICONS: Record<WidgetChartKind, React.ElementType> = {
  stat: HashIcon,
  line: LineChartIcon,
  area: AreaChartIcon,
  column: BarChart3Icon,
  bar: BarChartHorizontalIcon,
  donut: PieChartIcon,
  table: TableIcon,
  heatmap: GridIcon,
  funnel: FilterIcon,
  gauge: GaugeIcon,
}

const SPAN: Record<TemplateWidgetSize, number> = { s: 3, m: 4, l: 6, xl: 12 }

/** The built-in templates: SaaS metrics, e-commerce, infrastructure and marketing. */
export const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  {
    id: "saas",
    title: "SaaS metrics",
    description:
      "MRR, churn, net revenue retention, cohorts and MRR movements.",
    category: "Business",
    widgets: [
      { type: "mrr", title: "MRR", chart: "stat", size: "s" },
      { type: "arr", title: "ARR", chart: "stat", size: "s" },
      { type: "churn", title: "Churn rate", chart: "stat", size: "s" },
      {
        type: "nrr",
        title: "Net revenue retention",
        chart: "gauge",
        size: "s",
      },
      { type: "mrr-trend", title: "MRR over time", chart: "area", size: "l" },
      {
        type: "mrr-movements",
        title: "MRR movements",
        chart: "column",
        size: "l",
      },
      {
        type: "cohorts",
        title: "Retention cohorts",
        chart: "heatmap",
        size: "xl",
      },
    ],
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    description:
      "Revenue, orders, conversion funnel, top products and channels.",
    category: "Business",
    widgets: [
      { type: "revenue", title: "Revenue", chart: "stat", size: "s" },
      { type: "orders", title: "Orders", chart: "stat", size: "s" },
      { type: "aov", title: "Average order value", chart: "stat", size: "s" },
      {
        type: "conversion",
        title: "Conversion rate",
        chart: "stat",
        size: "s",
      },
      {
        type: "revenue-trend",
        title: "Revenue by day",
        chart: "column",
        size: "l",
      },
      {
        type: "checkout",
        title: "Checkout funnel",
        chart: "funnel",
        size: "l",
      },
      { type: "products", title: "Top products", chart: "table", size: "l" },
      {
        type: "channels",
        title: "Sales by channel",
        chart: "donut",
        size: "l",
      },
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    description:
      "Requests, errors, latency percentiles, saturation and uptime.",
    category: "Engineering",
    widgets: [
      { type: "requests", title: "Requests", chart: "stat", size: "s" },
      { type: "errors", title: "Error rate", chart: "stat", size: "s" },
      { type: "p95", title: "p95 latency", chart: "stat", size: "s" },
      { type: "cpu", title: "CPU", chart: "gauge", size: "s" },
      { type: "latency", title: "Latency", chart: "line", size: "xl" },
      { type: "routes", title: "Slowest routes", chart: "bar", size: "m" },
      { type: "status", title: "Status codes", chart: "donut", size: "m" },
      { type: "load", title: "Load by hour", chart: "heatmap", size: "m" },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    description: "Traffic by source, campaigns, signups and acquisition cost.",
    category: "Growth",
    widgets: [
      { type: "visitors", title: "Visitors", chart: "stat", size: "s" },
      { type: "signups", title: "Signups", chart: "stat", size: "s" },
      { type: "cac", title: "Acquisition cost", chart: "stat", size: "s" },
      { type: "roas", title: "Return on ad spend", chart: "stat", size: "s" },
      { type: "sources", title: "Traffic by source", chart: "area", size: "l" },
      { type: "campaigns", title: "Campaigns", chart: "table", size: "l" },
      { type: "funnel", title: "Signup funnel", chart: "funnel", size: "m" },
      {
        type: "channels",
        title: "Signups by channel",
        chart: "bar",
        size: "m",
      },
      {
        type: "conversion",
        title: "Conversion by channel",
        chart: "column",
        size: "m",
      },
    ],
  },
]

/** A widget catalogue covering the built-in templates. */
export const WIDGET_CATALOG: CatalogWidget[] = [
  {
    type: "mrr",
    title: "MRR",
    description: "Monthly recurring revenue.",
    category: "Revenue",
    charts: ["stat", "line", "area", "column"],
  },
  {
    type: "mrr-movements",
    title: "MRR movements",
    description: "New, expansion, contraction and churn.",
    category: "Revenue",
    charts: ["column", "table"],
    defaultSize: "l",
  },
  {
    type: "revenue",
    title: "Revenue",
    description: "Gross revenue in the period.",
    category: "Revenue",
    charts: ["stat", "line", "column", "area"],
  },
  {
    type: "churn",
    title: "Churn rate",
    description: "Share of customers lost.",
    category: "Customers",
    charts: ["stat", "line", "gauge"],
  },
  {
    type: "cohorts",
    title: "Retention cohorts",
    description: "Customers still active per signup month.",
    category: "Customers",
    charts: ["heatmap", "table", "line"],
    defaultSize: "xl",
  },
  {
    type: "orders",
    title: "Orders",
    description: "Orders placed.",
    category: "Commerce",
    charts: ["stat", "column", "line"],
  },
  {
    type: "products",
    title: "Top products",
    description: "Best sellers by revenue.",
    category: "Commerce",
    charts: ["table", "bar", "donut"],
    defaultSize: "l",
  },
  {
    type: "checkout",
    title: "Checkout funnel",
    description: "Cart to purchase.",
    category: "Commerce",
    charts: ["funnel", "bar"],
    defaultSize: "l",
  },
  {
    type: "requests",
    title: "Requests",
    description: "Requests served.",
    category: "Infrastructure",
    charts: ["stat", "line", "area", "column"],
  },
  {
    type: "latency",
    title: "Latency",
    description: "p50, p95 and p99 response times.",
    category: "Infrastructure",
    charts: ["line", "stat", "heatmap"],
    defaultSize: "l",
  },
  {
    type: "errors",
    title: "Error rate",
    description: "Share of 5xx responses.",
    category: "Infrastructure",
    charts: ["stat", "line", "gauge"],
  },
  {
    type: "status",
    title: "Status codes",
    description: "Responses by status class.",
    category: "Infrastructure",
    charts: ["donut", "bar", "table"],
    defaultSize: "m",
  },
  {
    type: "sources",
    title: "Traffic by source",
    description: "Visitors per channel over time.",
    category: "Marketing",
    charts: ["area", "line", "column", "donut"],
    defaultSize: "l",
  },
  {
    type: "campaigns",
    title: "Campaigns",
    description: "Spend, clicks and conversions per campaign.",
    category: "Marketing",
    charts: ["table", "bar"],
    defaultSize: "l",
  },
  {
    type: "signups",
    title: "Signups",
    description: "New accounts.",
    category: "Marketing",
    charts: ["stat", "line", "column", "funnel"],
  },
]

/** A schematic picture of a layout: one box per widget with its chart icon. */
export function TemplatePreview({
  widgets,
  title,
  labels: custom,
  className,
}: {
  widgets: TemplateWidget[]
  title: string
  labels?: Partial<DashboardTemplatesLabels>
  className?: string
}) {
  const labels = { ...DASHBOARD_TEMPLATES_LABELS, ...custom }
  return (
    <div
      role="img"
      aria-label={fill(labels.preview, {
        title,
        widgets: widgets.map((w) => w.title).join(", "),
      })}
      className={cn(
        "grid grid-cols-12 gap-1 rounded-md bg-muted/50 p-2",
        className
      )}
    >
      {widgets.map((w, i) => {
        const Icon = CHART_ICONS[w.chart]
        return (
          <div
            key={i}
            className={cn(
              "flex items-center justify-center rounded-[3px] border bg-background",
              w.chart === "stat" || w.chart === "gauge" ? "h-6" : "h-10"
            )}
            style={{
              gridColumn: `span ${SPAN[w.size]} / span ${SPAN[w.size]}`,
            }}
          >
            <Icon
              aria-hidden
              className="size-3.5"
              style={{ color: "var(--chart-1)" }}
            />
          </div>
        )
      })}
    </div>
  )
}

/**
 * A gallery of dashboards to start from: a "blank" tile and the templates (SaaS metrics,
 * e-commerce, infrastructure, marketing by default) with a schematic layout preview, a category
 * filter and a search. `onSelect` gets the template, or `null` for a blank dashboard.
 */
export function TemplateGallery({
  templates = DASHBOARD_TEMPLATES,
  onSelect,
  showBlank = true,
  labels: custom,
  className,
}: {
  templates?: DashboardTemplate[]
  onSelect: (template: DashboardTemplate | null) => void
  showBlank?: boolean
  labels?: Partial<DashboardTemplatesLabels>
  className?: string
}) {
  const labels = { ...DASHBOARD_TEMPLATES_LABELS, ...custom }
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<string | null>(null)
  const categories = [...new Set(templates.map((t) => t.category))]
  const q = query.trim().toLowerCase()
  const shown = templates.filter(
    (t) =>
      (!category || t.category === category) &&
      (!q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q))
  )
  return (
    <section
      aria-label={labels.gallery}
      data-slot="template-gallery"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label={labels.all}
        >
          {[null, ...categories].map((c) => (
            <Button
              key={c ?? "all"}
              variant={category === c ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c ?? labels.all}
            </Button>
          ))}
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {showBlank && !q && !category && (
          <li>
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LayoutDashboardIcon
                aria-hidden
                className="size-6 text-muted-foreground"
              />
              <span className="text-sm font-medium">{labels.blank}</span>
              <span className="text-xs text-muted-foreground">
                {labels.blankDescription}
              </span>
            </button>
          </li>
        )}
        {shown.map((t) => (
          <li
            key={t.id}
            className="flex flex-col gap-3 rounded-xl border bg-card p-4"
          >
            <TemplatePreview
              widgets={t.widgets}
              title={t.title}
              labels={custom}
            />
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium">{t.title}</h3>
                <span className="text-xs text-muted-foreground">
                  {fill(labels.widgets, { count: t.widgets.length })}
                </span>
              </div>
              <p className="text-xs text-pretty text-muted-foreground">
                {t.description}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-auto self-start"
              onClick={() => onSelect(t)}
            >
              {labels.useTemplate}
            </Button>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="text-sm text-muted-foreground">{labels.noResults}</p>
      )}
    </section>
  )
}

/** A radio group of chart types with icons. */
export function ChartTypeChooser({
  options,
  value,
  onChange,
  labels: custom,
  className,
}: {
  options: WidgetChartKind[]
  value: WidgetChartKind
  onChange: (value: WidgetChartKind) => void
  labels?: Partial<DashboardTemplatesLabels>
  className?: string
}) {
  const labels = { ...DASHBOARD_TEMPLATES_LABELS, ...custom }
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const move = (from: number, step: number) => {
    const next = (from + step + options.length) % options.length
    onChange(options[next])
    refs.current[next]?.focus()
  }
  return (
    <div
      role="radiogroup"
      aria-label={labels.chartType}
      className={cn("grid grid-cols-3 gap-1.5 sm:grid-cols-5", className)}
    >
      {options.map((o, i) => {
        const Icon = CHART_ICONS[o]
        const checked = value === o
        return (
          <button
            key={o}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(o)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault()
                move(i, 1)
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault()
                move(i, -1)
              }
            }}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md border p-2 text-xs text-muted-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring",
              checked && "border-primary bg-muted font-medium text-foreground"
            )}
          >
            <Icon aria-hidden className="size-4" />
            {labels.charts[o]}
          </button>
        )
      })}
    </div>
  )
}

/**
 * The widget picker: a searchable catalogue by category; picking a metric shows the chart-type
 * chooser and the width, and "Add" hands `{ type, title, chart, size }` to `onAdd` (append it to
 * the `dashboard-grid` layout). Inline, or in a dialog with `WidgetPickerDialog`.
 */
export function WidgetPicker({
  catalog = WIDGET_CATALOG,
  onAdd,
  onCancel,
  labels: custom,
  className,
}: {
  catalog?: CatalogWidget[]
  onAdd: (widget: PickedWidget) => void
  onCancel?: () => void
  labels?: Partial<DashboardTemplatesLabels>
  className?: string
}) {
  const labels = {
    ...DASHBOARD_TEMPLATES_LABELS,
    ...custom,
    charts: { ...DASHBOARD_TEMPLATES_LABELS.charts, ...custom?.charts },
  }
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState<string | null>(null)
  const [picked, setPicked] = React.useState<CatalogWidget | null>(null)
  const [chart, setChart] = React.useState<WidgetChartKind>("stat")
  const [size, setSize] = React.useState<TemplateWidgetSize>("m")
  const categories = [...new Set(catalog.map((w) => w.category))]
  const q = query.trim().toLowerCase()
  const shown = catalog.filter(
    (w) =>
      (!category || w.category === category) &&
      (!q ||
        w.title.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q))
  )
  const pick = (w: CatalogWidget) => {
    setPicked(w)
    setChart(w.charts[0])
    setSize(w.defaultSize ?? (w.charts[0] === "stat" ? "s" : "m"))
  }
  return (
    <div
      data-slot="widget-picker"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {[null, ...categories].map((c) => (
          <Button
            key={c ?? "all"}
            variant={category === c ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c ?? labels.all}
          </Button>
        ))}
      </div>
      <ul
        role="listbox"
        aria-label={labels.pickerTitle}
        className="grid max-h-60 gap-1 overflow-y-auto sm:grid-cols-2"
      >
        {shown.map((w) => (
          <li
            key={w.type}
            role="option"
            aria-selected={picked?.type === w.type}
            tabIndex={0}
            onClick={() => pick(w)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                pick(w)
              }
            }}
            className={cn(
              "flex cursor-pointer flex-col gap-0.5 rounded-md border p-2 outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring",
              picked?.type === w.type && "border-primary bg-muted/60"
            )}
          >
            <span className="flex items-center justify-between gap-2 text-sm font-medium">
              {w.title}
              <span className="text-xs font-normal text-muted-foreground">
                {w.category}
              </span>
            </span>
            <span className="text-xs text-muted-foreground">
              {w.description}
            </span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="text-sm text-muted-foreground">{labels.noResults}</li>
        )}
      </ul>
      {picked && (
        <div className="flex flex-col gap-3 border-t pt-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {labels.chartType}
            </span>
            <ChartTypeChooser
              options={picked.charts}
              value={chart}
              onChange={setChart}
              labels={labels}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span
              id={`size-${picked.type}`}
              className="text-xs font-medium text-muted-foreground"
            >
              {labels.size}
            </span>
            <div
              role="radiogroup"
              aria-labelledby={`size-${picked.type}`}
              className="inline-flex h-7 w-fit items-center rounded-md border p-0.5 text-xs"
            >
              {(["s", "m", "l", "xl"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  onClick={() => setSize(s)}
                  className={cn(
                    "h-full rounded-sm px-2.5 text-muted-foreground",
                    size === s && "bg-muted font-medium text-foreground"
                  )}
                >
                  {labels.sizes[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {labels.cancel}
          </Button>
        )}
        <Button
          size="sm"
          disabled={!picked}
          onClick={() =>
            picked &&
            onAdd({ type: picked.type, title: picked.title, chart, size })
          }
        >
          <PlusIcon data-icon="inline-start" />
          {labels.add}
        </Button>
      </div>
    </div>
  )
}

/**
 * The "Add widget" tile for `dashboard-grid`'s `addSlot`: a dashed button that opens the widget
 * picker in a dialog.
 */
export function WidgetPickerDialog({
  catalog,
  onAdd,
  trigger = "tile",
  labels: custom,
}: {
  catalog?: CatalogWidget[]
  onAdd: (widget: PickedWidget) => void
  /** A dashed tile (for the grid) or a button. */
  trigger?: "tile" | "button"
  labels?: Partial<DashboardTemplatesLabels>
}) {
  const labels = { ...DASHBOARD_TEMPLATES_LABELS, ...custom }
  const [open, setOpen] = React.useState(false)
  return (
    <>
      {trigger === "tile" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-full min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground outline-none hover:bg-muted/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PlusIcon aria-hidden className="size-5" />
          {labels.addWidget}
        </button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          {labels.addWidget}
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{labels.pickerTitle}</DialogTitle>
            <DialogDescription>{labels.pickerDescription}</DialogDescription>
          </DialogHeader>
          <WidgetPicker
            catalog={catalog}
            labels={custom}
            onCancel={() => setOpen(false)}
            onAdd={(w) => {
              onAdd(w)
              setOpen(false)
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
