"use client"

import {
  CopyIcon,
  GripVerticalIcon,
  MonitorIcon,
  PlusIcon,
  RedoIcon,
  SlidersHorizontalIcon,
  SmartphoneIcon,
  TabletIcon,
  Trash2Icon,
  UndoIcon,
} from "lucide-react"
import * as React from "react"
import { createPortal } from "react-dom"

import { cmsId, moveItem, useReorder } from "@/components/opngw/cms-shared"
import { JsonViewer } from "@/components/opngw/json-viewer"
import {
  type PageSection,
  PageRenderer,
} from "@/components/opngw/page-renderer"
import { SectionPicker } from "@/components/opngw/section-picker"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { CMS_MEDIA } from "@/examples/cms"
import { CmsShell } from "@/examples/cms-shell"
import {
  SAAS_PAGE,
  SECTION_CATALOG,
  type SectionField,
} from "@/examples/sections"

const WIDTHS = {
  desktop: "100%",
  tablet: "820px",
  mobile: "390px",
} as const

const IMAGES = CMS_MEDIA.filter(
  (m) => m.kind === "image" && m.folder !== "logos"
)

/**
 * Renders its children inside an iframe of the given width, so the sections' responsive classes
 * react to the preview width rather than to the window. The page's styles and theme class are
 * mirrored into the frame; the frame grows with its content.
 */
function PreviewFrame({
  width,
  title,
  children,
}: {
  width: string
  title: string
  children: React.ReactNode
}) {
  const [body, setBody] = React.useState<HTMLElement | null>(null)
  const [height, setHeight] = React.useState(800)
  const ref = React.useCallback((iframe: HTMLIFrameElement | null) => {
    if (!iframe) return
    let observers: { disconnect: () => void }[] = []
    const setup = () => {
      const doc = iframe.contentDocument
      if (!doc) return
      const copyHead = () => {
        doc.head.replaceChildren(
          ...[
            ...document.head.querySelectorAll("style, link[rel=stylesheet]"),
          ].map((n) => n.cloneNode(true))
        )
      }
      const copyTheme = () => {
        doc.documentElement.className = document.documentElement.className
        doc.documentElement.style.cssText =
          document.documentElement.style.cssText
        doc.body.className = "bg-background text-foreground antialiased"
      }
      copyHead()
      copyTheme()
      const head = new MutationObserver(copyHead)
      head.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true,
      })
      const theme = new MutationObserver(copyTheme)
      theme.observe(document.documentElement, { attributes: true })
      const size = new ResizeObserver(() =>
        setHeight(doc.documentElement.scrollHeight)
      )
      size.observe(doc.body)
      observers = [head, theme, size]
      setBody(doc.body)
    }
    if (iframe.contentDocument?.readyState === "complete") setup()
    else iframe.addEventListener("load", setup, { once: true })
    return () => {
      observers.forEach((o) => o.disconnect())
      setBody(null)
    }
  }, [])
  return (
    <iframe
      ref={ref}
      title={title}
      className="mx-auto block rounded-lg border bg-background shadow-sm"
      style={{ width, height }}
    >
      {body ? createPortal(children, body) : null}
    </iframe>
  )
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: SectionField
  value: unknown
  onChange: (value: unknown) => void
}) {
  const id = React.useId()
  const [json, setJson] = React.useState(() =>
    JSON.stringify(value ?? null, null, 2)
  )
  const [invalid, setInvalid] = React.useState(false)
  switch (field.kind) {
    case "boolean":
      return (
        <label className="flex items-center justify-between text-sm">
          {field.label}
          <Switch checked={Boolean(value)} onCheckedChange={onChange} />
        </label>
      )
    case "select":
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <NativeSelect
            id={id}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
          >
            {(field.options ?? []).map((o) => (
              <NativeSelectOption key={o.value} value={o.value}>
                {o.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      )
    case "image": {
      const src = (value as { src?: string } | undefined)?.src ?? ""
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <NativeSelect
            id={id}
            value={src}
            onChange={(e) => {
              const m = IMAGES.find((x) => x.url === e.target.value)
              onChange(m ? { src: m.url, alt: m.alt ?? "" } : undefined)
            }}
          >
            <NativeSelectOption value="">—</NativeSelectOption>
            {IMAGES.map((m) => (
              <NativeSelectOption key={m.id} value={m.url}>
                {m.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              className="aspect-video w-full rounded-md border object-cover"
            />
          ) : null}
        </div>
      )
    }
    case "json":
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <Textarea
            id={id}
            rows={6}
            spellCheck={false}
            aria-invalid={invalid}
            className="font-mono text-xs"
            value={json}
            onChange={(e) => {
              setJson(e.target.value)
              try {
                onChange(JSON.parse(e.target.value))
                setInvalid(false)
              } catch {
                setInvalid(true)
              }
            }}
          />
          {invalid ? (
            <p className="text-xs text-destructive">Not valid JSON</p>
          ) : null}
        </div>
      )
    case "textarea":
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <Textarea
            id={id}
            rows={3}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )
    default:
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={id}>{field.label}</Label>
          <Input
            id={id}
            type={
              field.kind === "number"
                ? "number"
                : field.kind === "url"
                  ? "url"
                  : "text"
            }
            value={value === undefined || value === null ? "" : String(value)}
            onChange={(e) =>
              onChange(
                field.kind === "number"
                  ? Number(e.target.value)
                  : e.target.value
              )
            }
          />
        </div>
      )
  }
}

/**
 * A page builder on the CMS dynamic zone: insert sections from the picker (live thumbnails of
 * every variant), select one on the canvas or in the layers list, edit its props in the side
 * panel, reorder by drag or keyboard, preview at desktop, tablet and phone width, undo and redo,
 * and see the page as JSON.
 */
export default function CmsPageBuilderBlock() {
  const [history, setHistory] = React.useState<{
    past: PageSection[][]
    future: PageSection[][]
  }>({
    past: [],
    future: [],
  })
  const [sections, setSectionsRaw] = React.useState<PageSection[]>(SAAS_PAGE)
  const [selected, setSelected] = React.useState<string | undefined>(
    SAAS_PAGE[2]?.id
  )
  const [viewport, setViewport] = React.useState<keyof typeof WIDTHS>("desktop")
  const [picking, setPicking] = React.useState(false)
  const [inspecting, setInspecting] = React.useState(false)
  const [tab, setTab] = React.useState("props")
  const setSections = (next: PageSection[]) => {
    setHistory((h) => ({ past: [...h.past.slice(-49), sections], future: [] }))
    setSectionsRaw(next)
  }
  const undo = () => {
    const prev = history.past.at(-1)
    if (!prev) return
    setHistory({
      past: history.past.slice(0, -1),
      future: [sections, ...history.future],
    })
    setSectionsRaw(prev)
  }
  const redo = () => {
    const [next, ...rest] = history.future
    if (!next) return
    setHistory({ past: [...history.past, sections], future: rest })
    setSectionsRaw(next)
  }
  const reorder = useReorder(
    sections.length,
    (from, to) => setSections(moveItem(sections, from, to)),
    "layers"
  )
  const current = sections.find((s) => s.id === selected)
  const entry = SECTION_CATALOG.find((c) => c.type === current?.type)
  const title = (s: PageSection) => {
    const e = SECTION_CATALOG.find((c) => c.type === s.type)
    const variant = e?.variants.find((v) => v.value === s.props?.variant)?.label
    return `${e?.title ?? s.type}${variant ? ` · ${variant}` : ""}`
  }
  const patch = (name: string, value: unknown) =>
    current &&
    setSections(
      sections.map((s) =>
        s.id === current.id ? { ...s, props: { ...s.props, [name]: value } } : s
      )
    )

  // Beside the preview from xl; below that the inspector opens as a sheet, also when a section
  // is tapped in the preview.
  const inspector = (
    <>
      <UnderlineTabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="gap-3"
      >
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="props">Section</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="layers">Layers</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="json">JSON</UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent
          value="props"
          className="flex flex-col gap-3 rounded-xl border p-3"
        >
          {current && entry ? (
            <>
              <div>
                <p className="font-medium">{entry.title}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.description}
                </p>
              </div>
              {entry.fields.map((f) => (
                <FieldInput
                  key={`${current.id}-${f.name}`}
                  field={f}
                  value={current.props?.[f.name]}
                  onChange={(v) => patch(f.name, v)}
                />
              ))}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Select a section on the canvas to edit it.
            </p>
          )}
        </UnderlineTabsContent>
        <UnderlineTabsContent value="layers">
          <ol aria-label="Sections" className="flex flex-col gap-1">
            {sections.map((s, i) => (
              <li
                key={s.id}
                data-reorder-row
                {...reorder.item(i)}
                className={cn(
                  "flex items-center gap-1 rounded-md border bg-background p-1 data-dragging:opacity-50 data-over:border-primary",
                  selected === s.id && "border-primary ring-2 ring-primary/30"
                )}
              >
                <button
                  type="button"
                  {...reorder.handle(i)}
                  aria-label={`Move ${title(s)}: drag, or use the arrow keys`}
                  className="cursor-grab rounded p-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <GripVerticalIcon className="size-4" />
                </button>
                <button
                  type="button"
                  aria-pressed={selected === s.id}
                  onClick={() => {
                    setSelected(s.id)
                    document
                      .querySelector(`[data-section-id="${s.id}"]`)
                      ?.scrollIntoView({ block: "nearest" })
                  }}
                  className="min-w-0 flex-1 truncate rounded px-1 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {title(s)}
                </button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Duplicate ${title(s)}`}
                  onClick={() => {
                    const copy = { ...structuredClone(s), id: cmsId("s") }
                    const next = sections.slice()
                    next.splice(i + 1, 0, copy)
                    setSections(next)
                    setSelected(copy.id)
                  }}
                >
                  <CopyIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${title(s)}`}
                  onClick={() =>
                    setSections(sections.filter((x) => x.id !== s.id))
                  }
                >
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ol>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="json">
          <JsonViewer value={sections} label="Page JSON" defaultOpen={2} />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </>
  )
  const select = (id: string) => {
    setSelected(id)
    setTab("props")
    if (!window.matchMedia("(min-width: 80rem)").matches) setInspecting(true)
  }

  return (
    <CmsShell active="pages">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold">Home</h1>
          <p className="font-mono text-xs text-muted-foreground">
            / · {sections.length} sections
          </p>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Undo"
          disabled={!history.past.length}
          onClick={undo}
        >
          <UndoIcon />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Redo"
          disabled={!history.future.length}
          onClick={redo}
        >
          <RedoIcon />
        </Button>
        <div
          role="radiogroup"
          aria-label="Preview width"
          className="inline-flex rounded-md border p-0.5"
        >
          {(
            [
              ["desktop", "Desktop", MonitorIcon],
              ["tablet", "Tablet", TabletIcon],
              ["mobile", "Phone", SmartphoneIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={viewport === value}
              aria-label={label}
              title={label}
              onClick={() => setViewport(value)}
              className="rounded p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:text-foreground"
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          className="xl:hidden"
          onClick={() => setInspecting(true)}
        >
          <SlidersHorizontalIcon /> Inspector
        </Button>
        <Button onClick={() => setPicking(true)}>
          <PlusIcon />{" "}
          <span className="sr-only sm:not-sr-only">Add section</span>
        </Button>
      </div>
      <Sheet open={inspecting} onOpenChange={setInspecting}>
        <SheetContent className="w-full gap-0 sm:max-w-md xl:hidden">
          <SheetHeader className="border-b">
            <SheetTitle>Inspector</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            {inspector}
          </div>
        </SheetContent>
      </Sheet>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 overflow-x-auto rounded-xl border bg-muted/40 p-3">
          {viewport === "desktop" ? (
            <div className="overflow-hidden rounded-lg border bg-background shadow-sm">
              <PageRenderer
                sections={sections}
                selectedId={selected}
                onSelect={select}
              />
            </div>
          ) : (
            <PreviewFrame width={WIDTHS[viewport]} title="Page preview">
              <PageRenderer
                sections={sections}
                selectedId={selected}
                onSelect={select}
              />
            </PreviewFrame>
          )}
        </div>
        <aside className="hidden min-w-0 flex-col gap-3 xl:sticky xl:top-4 xl:flex xl:max-h-[calc(100svh-2rem)] xl:overflow-y-auto">
          {inspector}
        </aside>
      </div>
      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Add a section</DialogTitle>
            <DialogDescription>
              Inserted after the selected section (
              {current ? title(current) : "at the end"}).
            </DialogDescription>
          </DialogHeader>
          <SectionPicker
            catalog={SECTION_CATALOG}
            onInsert={(type, _variant, props) => {
              const section: PageSection = {
                id: cmsId("s"),
                type,
                props: structuredClone(props),
              }
              const at = current
                ? sections.findIndex((s) => s.id === current.id) + 1
                : sections.length
              const next = sections.slice()
              next.splice(at, 0, section)
              setSections(next)
              setSelected(section.id)
              setTab("props")
              setPicking(false)
            }}
          />
        </DialogContent>
      </Dialog>
    </CmsShell>
  )
}
