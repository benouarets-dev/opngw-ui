"use client"

import {
  CheckIcon,
  LayoutTemplateIcon,
  PencilIcon,
  PlusIcon,
} from "lucide-react"
import * as React from "react"

import {
  type BuilderDataset,
  ChartBuilder,
  type ChartSpec,
  ChartSpecPreview,
  defaultChartSpec,
} from "@/components/opngw/chart-builder"
import {
  DashboardGrid,
  type DashboardLayoutItem,
} from "@/components/opngw/dashboard-grid"
import {
  applyCrossFilters,
  CrossFilterProvider,
  DashboardFilterBar,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"
import {
  type DashboardTemplate,
  TemplateGallery,
} from "@/components/opngw/dashboard-templates"
import { ExportShareMenu } from "@/components/opngw/export-share"
import { PageHeader } from "@/components/opngw/page-header"
import { PivotTable } from "@/components/opngw/pivot-table"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  builderDatasets,
  salesDimensions,
  usd,
} from "@/examples/dashboards-pro"

import { BASE, MockConsole } from "./mock"

const datasets = builderDatasets as unknown as BuilderDataset[]
const base = defaultChartSpec(datasets[0])

type Widget = DashboardLayoutItem & { spec: ChartSpec }

const START: Widget[] = [
  {
    id: "w1",
    size: "l",
    spec: { ...base, title: "Revenue by region", dimension: "region" },
  },
  {
    id: "w2",
    size: "l",
    spec: {
      ...base,
      title: "Revenue by quarter and category",
      dimension: "quarter",
      breakdown: "category",
      options: { ...base.options, stacked: true },
    },
  },
  {
    id: "w3",
    size: "m",
    spec: {
      ...base,
      title: "Orders by category",
      type: "pie",
      dimension: "category",
      measures: [{ field: "orders", aggregate: "sum" }],
    },
  },
  {
    id: "w4",
    size: "m",
    spec: {
      ...base,
      title: "Average margin by country",
      type: "bar",
      dimension: "country",
      measures: [{ field: "margin", aggregate: "avg" }],
      options: { ...base.options, sort: "desc" },
    },
  },
  {
    id: "w5",
    size: "m",
    spec: {
      ...defaultChartSpec(datasets[1]),
      title: "Requests per day",
      type: "area",
    },
  },
]

/** Spec types of the template widget forms. */
const TYPE_OF: Record<string, ChartSpec["type"]> = {
  line: "line",
  area: "area",
  bar: "bar",
  column: "column",
  pie: "pie",
  donut: "pie",
  table: "table",
}

/** The grid of saved charts, inside the cross-filter context. */
function Widgets({
  widgets,
  editing,
  onChange,
  onEdit,
  onAdd,
}: {
  widgets: Widget[]
  editing: boolean
  onChange: (widgets: Widget[]) => void
  onEdit: (widget: Widget) => void
  onAdd: () => void
}) {
  const { filters, toggle, isDimmed } = useCrossFilter()
  // A widget sees the rows narrowed by the filters of its dataset's fields; its own dimension
  // is dimmed, not removed.
  const datasetsFor = (except: string) =>
    datasets.map((d) => ({
      ...d,
      rows: applyCrossFilters(d.rows as Record<string, unknown>[], filters, [
        except,
        ...Object.keys(filters).filter(
          (key) => !d.fields.some((f) => f.key === key)
        ),
      ]),
    }))
  return (
    <DashboardGrid
      editing={editing}
      onLayoutChange={(layout) =>
        onChange(
          layout.map((l) => ({
            ...widgets.find((w) => w.id === l.id)!,
            size: l.size,
          }))
        )
      }
      addSlot={
        <button
          type="button"
          onClick={onAdd}
          className="flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PlusIcon aria-hidden className="size-5" />
          Add chart
        </button>
      }
      widgets={widgets.map((w) => {
        return {
          id: w.id,
          size: w.size,
          title: w.spec.title,
          content: (
            <WidgetFrame
              title={w.spec.title}
              actions={[{ label: "Edit chart", onSelect: () => onEdit(w) }]}
            >
              <ChartSpecPreview
                bare
                spec={{ ...w.spec, title: "" }}
                datasets={datasetsFor(w.spec.dimension)}
                height={200}
                onSelect={toggle}
                isDimmed={(v) => isDimmed(w.spec.dimension, v)}
              />
            </WidgetFrame>
          ),
        }
      })}
    />
  )
}

/** A self-service dashboard: start from a template or blank, add and edit charts in the chart builder (dataset, dimensions, measures, type, colours → spec), rearrange and resize them on the grid, cross-filter by clicking marks, analyse the same data in a pivot table and export or share it. */
export default function DashboardBuilderProBlock() {
  const [widgets, setWidgets] = React.useState(START)
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState<Widget | null>(null)
  const [gallery, setGallery] = React.useState(false)
  const [title, setTitle] = React.useState("Sales analysis")
  const gridRef = React.useRef<HTMLDivElement>(null)
  const startFrom = (template: DashboardTemplate | null) => {
    setGallery(false)
    if (!template) {
      setTitle("Untitled dashboard")
      setWidgets([])
      setEditing(true)
      return
    }
    setTitle(template.title)
    setWidgets(
      template.widgets.slice(0, 6).map((tw, i) => ({
        id: `t${i}`,
        size: tw.size,
        spec: {
          ...base,
          title: tw.title,
          type: TYPE_OF[tw.chart] ?? "column",
          dimension: ["region", "category", "quarter", "country"][i % 4],
        },
      }))
    )
  }
  const saveDraft = () => {
    if (!draft) return
    setWidgets((ws) =>
      ws.some((w) => w.id === draft.id)
        ? ws.map((w) => (w.id === draft.id ? draft : w))
        : [...ws, draft]
    )
    setDraft(null)
  }
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title={title}
        description="Built with the chart builder on the sales dataset."
      >
        <Button variant="outline" onClick={() => setGallery(true)}>
          <LayoutTemplateIcon />
          Templates
        </Button>
        <ExportShareMenu
          target={gridRef}
          fileName="sales-analysis"
          buildShareUrl={({ access }) =>
            `https://console.opngw.com/d/sales-analysis?access=${access}`
          }
          buildEmbedUrl={({ theme }) =>
            `https://console.opngw.com/embed/sales-analysis?theme=${theme}`
          }
        />
        <Button
          variant={editing ? "default" : "outline"}
          onClick={() => setEditing((e) => !e)}
        >
          {editing ? <CheckIcon /> : <PencilIcon />}
          {editing ? "Done" : "Edit"}
        </Button>
      </PageHeader>
      <CrossFilterProvider>
        <div className="flex flex-col gap-4" ref={gridRef}>
          <DashboardFilterBar dimensions={salesDimensions} />
          <Widgets
            widgets={widgets}
            editing={editing}
            onChange={setWidgets}
            onEdit={(w) => setDraft(w)}
            onAdd={() =>
              setDraft({
                id: `n${widgets.length + 1}-${Date.now() % 1000}`,
                size: "m",
                spec: { ...base, title: "New chart" },
              })
            }
          />
          {editing && widgets.length === 0 && (
            <Button
              className="self-start"
              onClick={() =>
                setDraft({
                  id: "n1",
                  size: "l",
                  spec: { ...base, title: "New chart" },
                })
              }
            >
              <PlusIcon />
              Add chart
            </Button>
          )}
          <WidgetFrame
            title="Pivot"
            description="Revenue and orders by region and country, per quarter"
          >
            <PivotTable
              data={builderDatasets[0].rows}
              fields={[
                { key: "region", label: "Region" },
                { key: "country", label: "Country" },
                { key: "category", label: "Category" },
                { key: "quarter", label: "Quarter" },
                {
                  key: "revenue",
                  label: "Revenue",
                  format: (v) => usd.format(v),
                },
                { key: "orders", label: "Orders" },
              ]}
              defaultConfig={{
                rows: ["region", "country"],
                column: "quarter",
                values: [{ field: "revenue", aggregate: "sum" }],
              }}
              configurable
              defaultHeat
            />
          </WidgetFrame>
        </div>
      </CrossFilterProvider>
      <Dialog open={!!draft} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>
              {draft && widgets.some((w) => w.id === draft.id)
                ? "Edit chart"
                : "New chart"}
            </DialogTitle>
            <DialogDescription>
              Pick the data and the form; the preview updates as you go.
            </DialogDescription>
          </DialogHeader>
          {draft && (
            <ChartBuilder
              datasets={datasets}
              value={draft.spec}
              onChange={(spec) => setDraft({ ...draft, spec })}
            />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={saveDraft}>Save chart</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={gallery} onOpenChange={setGallery}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Start from a template</DialogTitle>
            <DialogDescription>
              Replaces the charts of this dashboard.
            </DialogDescription>
          </DialogHeader>
          <TemplateGallery onSelect={startFrom} showBlank />
        </DialogContent>
      </Dialog>
    </MockConsole>
  )
}
