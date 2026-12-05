"use client"

import { FolderIcon, HardDriveIcon, LinkIcon, UsersIcon } from "lucide-react"
import * as React from "react"

import { CopyValue } from "@/components/opngw/copy-button"
import {
  type BrowserFile,
  type BrowserFolder,
  FileBrowser,
} from "@/components/opngw/file-browser"
import { UsageMeter } from "@/components/opngw/usage-meter"
import { cn } from "@/lib/utils"

/** A WebDAV collection the user owns or that is shared with them. */
export interface FileShare {
  id: string
  name: string
  /** Who shared it; absent for the user's own files. */
  owner?: string
  /** What the user may do. */
  access: "read" | "write" | "admin"
  /** Shared with others (for own shares). */
  sharedWith?: number
}

export interface FileSharesLabels {
  shares: string
  myFiles: string
  sharedWithMe: string
  quota: string
  storage: string
  webdav: string
  copy: string
  sharedBy: string
  sharedWith: string
  access: Record<FileShare["access"], string>
}

export const FILE_SHARES_LABELS: FileSharesLabels = {
  shares: "Files",
  myFiles: "My files",
  sharedWithMe: "Shared with me",
  quota: "Storage",
  storage: "Files",
  webdav: "WebDAV address",
  copy: "Copy WebDAV address",
  sharedBy: "from {owner}",
  sharedWith: "shared with {count}",
  access: { read: "Read only", write: "Can edit", admin: "Can share" },
}

/**
 * A light WebDAV files view: own and shared collections in a sidebar with their access, the
 * storage quota, the WebDAV address to mount, and the open folder in `FileBrowser`. Navigation
 * goes through `onNavigate` (folder ids) instead of links.
 */
export function FileShares({
  shares,
  current,
  onSelectShare,
  path,
  folders,
  files,
  onNavigate,
  quota,
  webdavUrl,
  toolbar,
  labels: custom,
  className,
}: {
  shares: FileShare[]
  current: string
  onSelectShare: (id: string) => void
  /** From the share root to the open folder (`href` is the folder id). */
  path: { name: string; href: string }[]
  folders: BrowserFolder[]
  files: BrowserFile[]
  /** A folder (or breadcrumb) was opened; gets the item's `href`. */
  onNavigate: (href: string) => void
  /** Bytes used and allowed. */
  quota?: { used: number; limit: number; display: string }
  webdavUrl?: string
  toolbar?: React.ReactNode
  labels?: Partial<FileSharesLabels>
  className?: string
}) {
  const labels = {
    ...FILE_SHARES_LABELS,
    ...custom,
    access: { ...FILE_SHARES_LABELS.access, ...custom?.access },
  }
  // FileBrowser renders links; this one turns them into navigation callbacks.
  const NavLink = ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a
      {...props}
      href={`#${href}`}
      onClick={(e) => {
        e.preventDefault()
        if (href) onNavigate(href)
      }}
    >
      {children}
    </a>
  )
  const group = (title: string, list: FileShare[]) =>
    list.length ? (
      <section className="flex flex-col gap-1">
        <h3 className="px-2 text-xs font-medium text-muted-foreground">
          {title}
        </h3>
        <ul className="flex flex-col gap-0.5">
          {list.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-current={current === s.id ? "page" : undefined}
                onClick={() => onSelectShare(s.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm",
                  current === s.id ? "bg-accent font-medium" : "hover:bg-muted"
                )}
              >
                {s.owner ? (
                  <UsersIcon className="size-4 shrink-0 text-muted-foreground" />
                ) : (
                  <FolderIcon className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{s.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {s.owner
                      ? `${labels.sharedBy.replace("{owner}", s.owner)} · ${labels.access[s.access]}`
                      : s.sharedWith
                        ? labels.sharedWith.replace(
                            "{count}",
                            String(s.sharedWith)
                          )
                        : labels.access[s.access]}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    ) : null
  return (
    <div className={cn("flex min-h-0", className)}>
      <aside
        aria-label={labels.shares}
        className="hidden w-60 shrink-0 flex-col gap-4 overflow-y-auto border-r p-3 md:flex"
      >
        {group(
          labels.myFiles,
          shares.filter((s) => !s.owner)
        )}
        {group(
          labels.sharedWithMe,
          shares.filter((s) => s.owner)
        )}
        {quota ? (
          <UsageMeter
            title={
              <span className="flex items-center gap-1.5">
                <HardDriveIcon className="size-4" /> {labels.quota}
              </span>
            }
            items={[
              {
                id: "files",
                label: labels.storage,
                used: quota.used,
                limit: quota.limit,
                display: quota.display,
              },
            ]}
            className="mt-auto"
          />
        ) : null}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {webdavUrl ? (
          <p className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <LinkIcon className="size-3.5 shrink-0" /> {labels.webdav}:
            <CopyValue value={webdavUrl} label={labels.copy} />
          </p>
        ) : null}
        <FileBrowser
          path={path}
          folders={folders}
          files={files}
          toolbar={toolbar}
          linkAs={NavLink}
        />
      </div>
    </div>
  )
}
