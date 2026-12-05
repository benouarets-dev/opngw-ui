"use client"

import {
  CircleDashedIcon,
  CircleDotIcon,
  CircleIcon,
  ClockIcon,
  CopyIcon,
  EyeIcon,
  FilePlusIcon,
  HomeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  CMS_STATUS_LABELS,
  type CmsStatus,
  cmsId,
  flattenTree,
  insertTreeNode,
  removeTreeNode,
  type TreeItem,
} from "@/components/opngw/cms-shared"
import { SortableTree } from "@/components/opngw/cms-tree"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** The data of a page in the site tree. */
export interface SitePageData {
  title: string
  /** The path segment ("" for the home page). */
  slug: string
  status: CmsStatus
  /** Hidden from menus and sitemaps. */
  hidden?: boolean
  template?: string
}

export type SitePage = TreeItem<SitePageData>

/** The quick actions of a page. */
export type SiteTreeAction = "open" | "preview" | "add" | "duplicate" | "delete"

/** The texts of the site tree. */
export interface SiteTreeLabels {
  tree: string
  search: string
  actions: string
  open: string
  preview: string
  add: string
  duplicate: string
  delete: string
  newPage: string
  addRoot: string
  hidden: string
  copy: string
  noMatch: string
  statuses: Record<CmsStatus, string>
}

export const SITE_TREE_LABELS: SiteTreeLabels = {
  tree: "Pages",
  search: "Filter pages…",
  actions: "Actions for {page}",
  open: "Edit",
  preview: "Preview",
  add: "Add child page",
  duplicate: "Duplicate",
  delete: "Delete",
  newPage: "New page",
  addRoot: "Add page",
  hidden: "Hidden",
  copy: "copy",
  noMatch: "No pages match.",
  statuses: CMS_STATUS_LABELS,
}

const STATUS_ICON: Record<CmsStatus, [typeof CircleIcon, string]> = {
  published: [CircleIcon, "fill-success text-success"],
  changed: [CircleDotIcon, "text-warning"],
  draft: [CircleDashedIcon, "text-muted-foreground"],
  scheduled: [ClockIcon, "text-info"],
  archived: [CircleIcon, "text-destructive"],
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

/** The full path of every page by id. */
export function sitePaths(
  pages: SitePage[],
  base = ""
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const p of pages) {
    const path = p.slug ? `${base}/${p.slug}` : base || "/"
    out[p.id] = path || "/"
    if (p.children)
      Object.assign(out, sitePaths(p.children, path === "/" ? "" : path))
  }
  return out
}

/**
 * The page tree of a site (Webflow / Storyblok style): pages with status icons and their full
 * paths, drag and drop (or arrow keys on the grip) to move pages within and between levels, a
 * filter, and quick actions per page (edit, preview, add child, duplicate, delete).
 */
export function SiteTree({
  pages: pagesProp,
  defaultPages = [],
  onChange,
  onAction,
  selected,
  labels: custom,
  className,
}: {
  pages?: SitePage[]
  defaultPages?: SitePage[]
  onChange?: (pages: SitePage[]) => void
  /** Open and preview are left to the caller; the tree applies add, duplicate and delete. */
  onAction?: (action: SiteTreeAction, page: SitePage) => void
  selected?: string
  labels?: Partial<SiteTreeLabels>
  className?: string
}) {
  const labels = { ...SITE_TREE_LABELS, ...custom }
  const [own, setOwn] = React.useState(defaultPages)
  const pages = pagesProp ?? own
  const setPages = (next: SitePage[]) => {
    if (pagesProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [query, setQuery] = React.useState("")
  const paths = sitePaths(pages)
  const q = query.trim().toLowerCase()
  const matches = q
    ? flattenTree(pages).filter(
        (r) =>
          r.node.title.toLowerCase().includes(q) || paths[r.node.id].includes(q)
      )
    : null

  const act = (action: SiteTreeAction, page: SitePage) => {
    if (action === "add") {
      const child: SitePage = {
        id: cmsId("page"),
        title: labels.newPage,
        slug: `new-page-${(page.children?.length ?? 0) + 1}`,
        status: "draft",
      }
      setPages(
        insertTreeNode(pages, child, page.id, page.children?.length ?? 0)
      )
    } else if (action === "duplicate") {
      const row = flattenTree(pages).find((r) => r.node.id === page.id)!
      const clone = (p: SitePage): SitePage => ({
        ...p,
        id: cmsId("page"),
        children: p.children?.map(clone),
      })
      const copy = {
        ...clone(page),
        title: `${page.title} (${labels.copy})`,
        slug: `${page.slug}-${labels.copy}`,
        status: "draft" as const,
      }
      setPages(insertTreeNode(pages, copy, row.parentId, row.index + 1))
    } else if (action === "delete") {
      setPages(removeTreeNode(pages, page.id)[0])
    }
    onAction?.(action, page)
  }

  const row = (node: SitePage, depth: number) => {
    const [Icon, tone] = STATUS_ICON[node.status]
    return (
      <>
        <span title={labels.statuses[node.status]} className="flex">
          <Icon aria-hidden className={cn("size-3.5 shrink-0", tone)} />
          <span className="sr-only">{labels.statuses[node.status]}</span>
        </span>
        <button
          type="button"
          onClick={() => onAction?.("open", node)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-1 text-left text-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {depth === 0 && node.slug === "" ? (
            <HomeIcon className="size-3.5 shrink-0 text-muted-foreground" />
          ) : null}
          <span className="truncate font-medium">{node.title}</span>
          <span className="hidden truncate font-mono text-xs text-muted-foreground @lg:inline">
            {paths[node.id]}
          </span>
          {node.hidden ? (
            <span className="rounded bg-muted px-1.5 text-[10px] text-muted-foreground">
              {labels.hidden}
            </span>
          ) : null}
          {node.template ? (
            <span className="ml-auto hidden text-xs text-muted-foreground @2xl:inline">
              {node.template}
            </span>
          ) : null}
        </button>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`${labels.add}: ${node.title}`}
          title={labels.add}
          onClick={() => act("add", node)}
        >
          <FilePlusIcon />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={fmt(labels.actions, { page: node.title })}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{node.title}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => act("open", node)}>
                <PencilIcon /> {labels.open}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => act("preview", node)}>
                <EyeIcon /> {labels.preview}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => act("add", node)}>
                <FilePlusIcon /> {labels.add}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => act("duplicate", node)}>
                <CopyIcon /> {labels.duplicate}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => act("delete", node)}
            >
              <Trash2Icon /> {labels.delete}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    )
  }

  return (
    <div
      className={cn(
        "@container flex flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            aria-label={labels.search}
            placeholder={labels.search}
            className="pl-8"
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          onClick={() =>
            setPages([
              ...pages,
              {
                id: cmsId("page"),
                title: labels.newPage,
                slug: `new-page-${pages.length + 1}`,
                status: "draft",
              },
            ])
          }
        >
          <FilePlusIcon /> {labels.addRoot}
        </Button>
      </div>
      {matches ? (
        matches.length ? (
          <ul aria-label={labels.tree} className="flex flex-col">
            {matches.map((r) => (
              <li
                key={r.node.id}
                className="flex min-h-10 items-center gap-1 rounded-md px-2 hover:bg-muted/50"
              >
                {row(r.node, r.depth)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-4 text-center text-sm text-muted-foreground">
            {labels.noMatch}
          </p>
        )
      ) : (
        <SortableTree<SitePageData>
          nodes={pages}
          onChange={setPages}
          label={labels.tree}
          nameOf={(n) => n.title}
          selected={selected}
          renderRow={({ node, depth }) => row(node, depth)}
        />
      )}
    </div>
  )
}
