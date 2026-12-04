"use client"

import {
  ChevronRightIcon,
  DownloadIcon,
  FileIcon,
  FolderIcon,
  UploadIcon,
} from "lucide-react"

import { DataTable } from "@/components/opngw/data-table"
import { LinkTabs } from "@/components/opngw/link-tabs"
import { NameCell } from "@/components/opngw/name-cell"
import { PageHeader } from "@/components/opngw/page-header"
import { Pager } from "@/components/opngw/pager"
import { SearchField } from "@/components/opngw/search-field"
import { Button } from "@/components/ui/button"

import { BASE, MockConsole, MockLink } from "./mock"

const FOLDERS = ["images/products/", "images/banners/"]
const OBJECTS = [
  {
    key: "images/hero.avif",
    size: "412 KB",
    modified: "Jan 15, 2026, 11:40 AM",
  },
  { key: "images/logo.svg", size: "6.1 KB", modified: "Jan 12, 2026, 9:02 AM" },
  {
    key: "images/og-default.png",
    size: "88 KB",
    modified: "Jan 10, 2026, 4:15 PM",
  },
  {
    key: "images/sprite.webp",
    size: "1.3 MB",
    modified: "Dec 28, 2025, 2:47 PM",
  },
]
const PREFIX = "images/"

/** The objects of one bucket, folder by folder: breadcrumbs, folders first, download per object, usage in the header. */
export default function StorageBrowserBlock() {
  return (
    <MockConsole pathname={`${BASE}/storage/shop-assets`}>
      <PageHeader
        title="shop-assets"
        description="Browse, upload and download the objects of this bucket."
        meta={<span>12,480 objects · 3.2 GB</span>}
      >
        <Button>
          <UploadIcon data-icon="inline-start" />
          Upload
        </Button>
      </PageHeader>
      <LinkTabs
        value="objects"
        label="shop-assets"
        linkAs={MockLink}
        tabs={[
          { value: "objects", label: "Objects", href: "#" },
          { value: "settings", label: "Settings", href: "#" },
        ]}
      />
      <nav
        aria-label="Folders"
        className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <a href="#" className="hover:text-foreground">
          shop-assets
        </a>
        <ChevronRightIcon className="size-3.5" aria-hidden />
        <span className="font-medium text-foreground">images</span>
      </nav>
      <DataTable
        id="block-objects"
        linkAs={MockLink}
        toolbar={<SearchField placeholder="Search in images/…" />}
        columns={[
          { id: "name", header: "Name" },
          { id: "size", header: "Size", align: "right" },
          { id: "modified", header: "Last modified" },
          { id: "actions", header: "", align: "right" },
        ]}
        rows={[
          ...FOLDERS.map((folder) => ({
            id: folder,
            cells: {
              name: (
                <NameCell icon={FolderIcon} href="#" linkAs={MockLink}>
                  {folder.slice(PREFIX.length)}
                </NameCell>
              ),
              size: "",
              modified: "",
              actions: null,
            },
          })),
          ...OBJECTS.map((o) => ({
            id: o.key,
            cells: {
              name: (
                <NameCell icon={FileIcon} href="#" linkAs={MockLink}>
                  {o.key.slice(PREFIX.length)}
                </NameCell>
              ),
              size: o.size,
              modified: (
                <span className="text-muted-foreground">{o.modified}</span>
              ),
              actions: (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Download ${o.key}`}
                >
                  <DownloadIcon />
                </Button>
              ),
            },
          })),
        ]}
        empty="This folder is empty"
        footer={<Pager page={1} total={240} size={100} />}
      />
    </MockConsole>
  )
}
