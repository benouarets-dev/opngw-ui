"use client"

import {
  AnchorIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayoutPanelTopIcon,
  LinkIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  cmsId,
  findTreeNode,
  flattenTree,
  removeTreeNode,
  type TreeItem,
  updateTreeNode,
} from "@/components/opngw/cms-shared"
import { SortableTree } from "@/components/opngw/cms-tree"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The fields of a menu item. */
export interface MenuItemData {
  label: string
  /** Internal entry, external URL or an anchor on the current page. */
  kind: "entry" | "url" | "anchor"
  /** The entry id for `entry` links. */
  entryId?: string
  url?: string
  /** The anchor without `#`. */
  anchor?: string
  newTab?: boolean
  /** A short line under the label (mega menus). */
  description?: string
  /** Top level only: open a mega menu whose children are columns. */
  mega?: boolean
}

/** A menu item with its children. */
export type MenuItem = TreeItem<MenuItemData>

/** A named menu (e.g. main, footer). */
export interface Menu {
  id: string
  name: string
  items: MenuItem[]
}

/** The texts of the navigation editor. */
export interface NavigationEditorLabels {
  menus: string
  menu: string
  items: string
  addItem: string
  newItem: string
  item: string
  noSelection: string
  label: string
  linkType: string
  kinds: Record<MenuItemData["kind"], string>
  entry: string
  url: string
  anchor: string
  newTab: string
  description: string
  mega: string
  megaHint: string
  remove: string
  preview: string
  column: string
  edit: string
  empty: string
}

export const NAVIGATION_EDITOR_LABELS: NavigationEditorLabels = {
  menus: "Menus",
  menu: "Menu",
  items: "Items",
  addItem: "Add item",
  newItem: "New item",
  item: "Item",
  noSelection: "Select an item to edit its link.",
  label: "Label",
  linkType: "Link to",
  kinds: { entry: "Entry", url: "URL", anchor: "Anchor" },
  entry: "Entry",
  url: "URL",
  anchor: "Anchor (without #)",
  newTab: "Open in a new tab",
  description: "Description",
  mega: "Mega menu",
  megaHint: "Second-level items become columns, third-level items their links.",
  remove: "Remove item",
  preview: "Preview",
  column: "Column",
  edit: "Edit {item}",
  empty: "This menu has no items yet.",
}

const KIND_ICON = {
  entry: FileTextIcon,
  url: ExternalLinkIcon,
  anchor: AnchorIcon,
} as const

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

/** The href of a menu item, given the paths of entries. */
export function menuHref(
  item: MenuItemData,
  entryPath?: (id: string) => string | undefined
) {
  if (item.kind === "anchor") return `#${item.anchor ?? ""}`
  if (item.kind === "entry")
    return (item.entryId && entryPath?.(item.entryId)) || "#"
  return item.url ?? "#"
}

/**
 * A menu editor like those of Payload, Directus or WordPress: several menus as nested trees,
 * reordered and nested by drag and drop or by keyboard (arrow keys on the grip), links to an
 * entry, a URL or an anchor, new-tab and descriptions, mega-menu columns for top-level items, and a
 * live preview of the header navigation.
 */
export function NavigationEditor({
  menus: menusProp,
  defaultMenus = [],
  onChange,
  entries = [],
  entryPath,
  maxDepth = 2,
  labels: custom,
  className,
}: {
  menus?: Menu[]
  defaultMenus?: Menu[]
  onChange?: (menus: Menu[]) => void
  /** Entries that `entry` links can point to. */
  entries?: { id: string; title: string; type?: string }[]
  /** The path of an entry for the preview. */
  entryPath?: (id: string) => string | undefined
  /** The deepest level (0 is the top level). */
  maxDepth?: number
  labels?: Partial<NavigationEditorLabels>
  className?: string
}) {
  const labels = { ...NAVIGATION_EDITOR_LABELS, ...custom }
  const [own, setOwn] = React.useState(defaultMenus)
  const menus = menusProp ?? own
  const setMenus = (next: Menu[]) => {
    if (menusProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [menuId, setMenuId] = React.useState(menus[0]?.id ?? "")
  const menu = menus.find((m) => m.id === menuId) ?? menus[0]
  const [selected, setSelected] = React.useState<string | null>(null)
  const item = menu && selected ? findTreeNode(menu.items, selected) : undefined
  const depthOf = (itemId: string) =>
    menu
      ? (flattenTree(menu.items).find((r) => r.node.id === itemId)?.depth ?? 0)
      : 0
  const id = React.useId()
  const setItems = (items: MenuItem[]) =>
    setMenus(menus.map((m) => (m.id === menu.id ? { ...m, items } : m)))
  const patch = (p: Partial<MenuItemData>) =>
    item &&
    setItems(updateTreeNode(menu.items, item.id, (n) => ({ ...n, ...p })))
  const entryTitle = (entryId?: string) =>
    entries.find((e) => e.id === entryId)?.title

  if (!menu) return null
  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <UnderlineTabs
          value={menu.id}
          onValueChange={(value) => {
            setMenuId(value)
            setSelected(null)
          }}
          className="min-w-0 flex-1"
        >
          <UnderlineTabsList aria-label={labels.menus}>
            {menus.map((m) => (
              <UnderlineTabsTrigger
                key={m.id}
                value={m.id}
                count={flattenTree(m.items).length}
              >
                {m.name}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
        <Button
          size="sm"
          onClick={() => {
            const node: MenuItem = {
              id: cmsId("nav"),
              label: labels.newItem,
              kind: "url",
              url: "https://",
            }
            setItems([...menu.items, node])
            setSelected(node.id)
          }}
        >
          <PlusIcon /> {labels.addItem}
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-lg border p-1">
          {menu.items.length ? (
            <SortableTree<MenuItemData>
              nodes={menu.items}
              onChange={setItems}
              label={`${labels.menu}: ${menu.name}`}
              nameOf={(n) => n.label}
              maxDepth={maxDepth}
              selected={selected ?? undefined}
              renderRow={({ node, depth }) => {
                const Icon = KIND_ICON[node.kind]
                const target =
                  node.kind === "entry"
                    ? (entryTitle(node.entryId) ?? "—")
                    : node.kind === "anchor"
                      ? `#${node.anchor ?? ""}`
                      : (node.url ?? "")
                return (
                  <button
                    type="button"
                    onClick={() => setSelected(node.id)}
                    aria-label={fmt(labels.edit, { item: node.label })}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-1.5 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate font-medium">{node.label}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {target}
                    </span>
                    <span className="ml-auto flex shrink-0 gap-1">
                      {node.mega && depth === 0 ? (
                        <Badge variant="secondary">
                          <LayoutPanelTopIcon /> {labels.mega}
                        </Badge>
                      ) : null}
                      {node.newTab ? (
                        <ExternalLinkIcon className="size-3.5 text-muted-foreground" />
                      ) : null}
                    </span>
                  </button>
                )
              }}
            />
          ) : (
            <p className="p-6 text-center text-sm text-muted-foreground">
              {labels.empty}
            </p>
          )}
        </div>
        <section
          aria-label={labels.item}
          className="flex flex-col gap-3 rounded-lg border p-3"
        >
          {item ? (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-label`}>{labels.label}</Label>
                <Input
                  id={`${id}-label`}
                  value={item.label}
                  onChange={(e) => patch({ label: e.target.value })}
                />
              </div>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">
                  {labels.linkType}
                </legend>
                <div className="grid grid-cols-3 gap-1 rounded-md border p-0.5">
                  {(["entry", "url", "anchor"] as const).map((k) => {
                    const Icon = KIND_ICON[k]
                    return (
                      <label
                        key={k}
                        className="flex cursor-pointer items-center justify-center gap-1.5 rounded px-2 py-1 text-sm has-checked:bg-muted has-checked:font-medium has-focus-visible:ring-2 has-focus-visible:ring-ring"
                      >
                        <input
                          type="radio"
                          name={`${id}-kind`}
                          className="sr-only"
                          checked={item.kind === k}
                          onChange={() => patch({ kind: k })}
                        />
                        <Icon className="size-3.5" />
                        {labels.kinds[k]}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              {item.kind === "entry" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-entry`}>{labels.entry}</Label>
                  <NativeSelect
                    id={`${id}-entry`}
                    value={item.entryId ?? ""}
                    onChange={(e) => patch({ entryId: e.target.value })}
                  >
                    <NativeSelectOption value="">—</NativeSelectOption>
                    {entries.map((e) => (
                      <NativeSelectOption key={e.id} value={e.id}>
                        {e.type ? `${e.type}: ` : ""}
                        {e.title}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
              ) : item.kind === "url" ? (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-url`}>{labels.url}</Label>
                  <Input
                    id={`${id}-url`}
                    type="url"
                    value={item.url ?? ""}
                    onChange={(e) => patch({ url: e.target.value })}
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-anchor`}>{labels.anchor}</Label>
                  <Input
                    id={`${id}-anchor`}
                    value={item.anchor ?? ""}
                    onChange={(e) =>
                      patch({ anchor: e.target.value.replace(/^#/, "") })
                    }
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-desc`}>{labels.description}</Label>
                <Textarea
                  id={`${id}-desc`}
                  rows={2}
                  value={item.description ?? ""}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </div>
              <label className="flex items-center justify-between gap-3 text-sm">
                {labels.newTab}
                <Switch
                  checked={item.newTab ?? false}
                  onCheckedChange={(v) => patch({ newTab: v })}
                />
              </label>
              {depthOf(item.id) === 0 ? (
                <div className="flex flex-col gap-1">
                  <label className="flex items-center justify-between gap-3 text-sm">
                    {labels.mega}
                    <Switch
                      checked={item.mega ?? false}
                      onCheckedChange={(v) => patch({ mega: v })}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {labels.megaHint}
                  </p>
                </div>
              ) : null}
              <Button
                variant="destructive"
                size="sm"
                className="self-start"
                onClick={() => {
                  setItems(removeTreeNode(menu.items, item.id)[0])
                  setSelected(null)
                }}
              >
                <Trash2Icon /> {labels.remove}
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              {labels.noSelection}
            </p>
          )}
        </section>
      </div>
      <MenuPreview
        items={menu.items}
        entryPath={entryPath}
        label={labels.preview}
      />
    </div>
  )
}

/** A static header navigation of a menu, mega menus opening on hover or focus. */
export function MenuPreview({
  items,
  entryPath,
  label,
  className,
}: {
  items: MenuItem[]
  entryPath?: (id: string) => string | undefined
  label: string
  className?: string
}) {
  return (
    <section
      aria-label={label}
      className={cn("@container flex flex-col gap-2", className)}
    >
      <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
      <nav
        aria-label={label}
        className="relative rounded-lg border bg-background px-3 pb-3"
      >
        <ul className="flex flex-wrap items-center gap-1 pt-3">
          {items.map((item) => (
            <li key={item.id} className="group/nav">
              <a
                href={menuHref(item, entryPath)}
                onClick={(e) => e.preventDefault()}
                target={item.newTab ? "_blank" : undefined}
                className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
                {item.children?.length ? (
                  <span aria-hidden className="text-muted-foreground">
                    ▾
                  </span>
                ) : null}
              </a>
              {item.children?.length ? (
                <div
                  className={cn(
                    "invisible absolute z-10 mt-1 rounded-lg border bg-popover p-3 opacity-0 shadow-lg transition-opacity group-focus-within/nav:visible group-focus-within/nav:opacity-100 group-hover/nav:visible group-hover/nav:opacity-100",
                    // Narrow: every dropdown spans the preview, so none sticks out of it.
                    item.mega
                      ? "inset-x-3"
                      : "inset-x-3 @xl:inset-x-auto @xl:min-w-56"
                  )}
                >
                  {item.mega ? (
                    <div className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
                      {item.children.map((col) => (
                        <div key={col.id} className="flex flex-col gap-1">
                          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            {col.label}
                          </p>
                          {(col.children ?? []).map((link) => (
                            <a
                              key={link.id}
                              href={menuHref(link, entryPath)}
                              onClick={(e) => e.preventDefault()}
                              className="flex flex-col rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span className="font-medium">{link.label}</span>
                              {link.description ? (
                                <span className="text-xs text-muted-foreground">
                                  {link.description}
                                </span>
                              ) : null}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="flex flex-col">
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <a
                            href={menuHref(child, entryPath)}
                            onClick={(e) => e.preventDefault()}
                            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <LinkIcon className="size-3.5 text-muted-foreground" />
                            {child.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="h-40" aria-hidden />
      </nav>
    </section>
  )
}
