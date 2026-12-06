import Link from "@/examples/client-link"

import {
  type BrowserFile,
  type BrowserFolder,
  FileBrowser,
} from "@/components/opngw/file-browser"
import { Input } from "@/components/ui/input"
import { done } from "@/examples/server-actions"

const BUCKET = "https://assets.northwind.example"

const folders: BrowserFolder[] = [
  {
    id: "thumbs",
    name: "thumbnails/",
    href: "?prefix=media/thumbnails/",
    meta: "212 objects",
  },
]

const files: BrowserFile[] = [
  {
    id: "o1",
    name: "hero-winter.webp",
    href: "?key=media/hero-winter.webp",
    type: "image",
    size: "412 KB",
    updated: "Dec 4, 2026, 4:12 PM",
    contentType: "image/webp",
  },
  {
    id: "o2",
    name: "catalog-2027.pdf",
    href: "?key=media/catalog-2027.pdf",
    type: "pdf",
    size: "8.4 MB",
    updated: "Dec 2, 2026, 9:30 AM",
    contentType: "application/pdf",
    status: { tone: "warning", label: "Scanning", pulse: true },
  },
  {
    id: "o3",
    name: "price-list.csv",
    href: "?key=media/price-list.csv",
    type: "text",
    size: "36 KB",
    updated: "Nov 28, 2026, 11:05 AM",
    contentType: "text/csv",
  },
  {
    id: "o4",
    name: "store-tour.mp4",
    href: "?key=media/store-tour.mp4",
    type: "other",
    size: "182.6 MB",
    updated: "Nov 21, 2026, 2:48 PM",
    contentType: "video/mp4",
  },
]

/**
 * A bucket as a Server Component renders it: the table view with size, content type and modified,
 * sortable headers and cursor paging as links (`sortHref`, `pageHref`), and a `…` menu per object
 * with download, copy link, rename (a form in a dialog) and a confirmed delete (Server Actions).
 */
export default function FileBrowserBucket() {
  const sort = { column: "updated", direction: "desc" } as const
  const query = (params: Record<string, string | undefined>) => {
    const search = new URLSearchParams({
      prefix: "media/",
      sort: `${sort.column}:${sort.direction}`,
    })
    for (const [k, v] of Object.entries(params)) if (v) search.set(k, v)
    return `?${search}`
  }
  return (
    <FileBrowser
      className="w-full"
      view="table"
      linkAs={Link}
      path={[
        { name: "northwind-assets", href: "?prefix=" },
        { name: "media", href: "?prefix=media/" },
      ]}
      folders={folders}
      files={files}
      sort={sort}
      sortHref={(column, direction) =>
        query({ sort: `${column}:${direction}` })
      }
      cursor="b2JqLTA1MA"
      prevCursor={null}
      nextCursor="b2JqLTEwMA"
      pageHref={(cursor) =>
        query({ cursor: cursor ? String(cursor) : undefined })
      }
      range="Page 2"
      rowActions={(item) =>
        item.kind === "folder"
          ? [{ kind: "link", label: "Open", href: item.folder.href }]
          : [
              {
                kind: "link",
                label: "Download",
                href: `${BUCKET}/media/${item.file.name}`,
                download: item.file.name,
              },
              {
                kind: "copy",
                label: "Copy link",
                value: `${BUCKET}/media/${item.file.name}`,
                success: "Link copied",
              },
              {
                kind: "form",
                label: "Rename",
                title: `Rename ${item.file.name}`,
                action: done,
                submit: "Rename",
                fields: (
                  <Input
                    name="name"
                    defaultValue={item.file.name}
                    aria-label="Name"
                  />
                ),
              },
              {
                label: "Delete",
                action: done,
                destructive: true,
                success: "Deleted",
                confirm: `${item.file.name} will be deleted from the bucket. This cannot be undone.`,
              },
            ]
      }
    />
  )
}
