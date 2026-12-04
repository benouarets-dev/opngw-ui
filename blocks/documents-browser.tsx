"use client"

import { FilesIcon, FolderPlusIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { type BrowserFile, FileBrowser } from "@/components/opngw/file-browser"
import { SearchField } from "@/components/opngw/search-field"
import { SiteHeader } from "@/components/opngw/site-header"
import { UploadDropzone } from "@/components/opngw/upload-dropzone"
import { Button } from "@/components/ui/button"
import { files as initial, folders } from "@/examples/use-cases"

import { MockLink } from "./mock"

/**
 * A document library's folder: search, the dropzone and the files with tags, versions and
 * processing state. Uploading adds the files as "Queued" and the pipeline marks them ready, as
 * the demo's queue and workflow do.
 */
export default function DocumentsBrowserBlock() {
  const [files, setFiles] = React.useState<BrowserFile[]>(initial)
  const upload = async (_: FormState, data: FormData): Promise<FormState> => {
    await new Promise((r) => setTimeout(r, 400))
    const added = data
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0)
      .map((f, i) => ({
        id: `new-${Date.now()}-${i}`,
        name: f.name,
        href: "#",
        type: f.type.startsWith("image/")
          ? ("image" as const)
          : f.type === "application/pdf"
            ? ("pdf" as const)
            : f.type.startsWith("text/")
              ? ("text" as const)
              : ("other" as const),
        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
        updated: "just now",
        version: "v1",
        status: { tone: "info" as const, label: "Queued", pulse: true },
      }))
    setFiles((all) => [...added, ...all])
    setTimeout(
      () =>
        setFiles((all) =>
          all.map((f) =>
            added.some((a) => a.id === f.id) ? { ...f, status: undefined } : f
          )
        ),
      2500
    )
    return { ok: true }
  }
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <FilesIcon className="size-5" /> Documents
          </>
        }
        nav={[
          { href: "/", label: "Library", current: true },
          { href: "/trash", label: "Trash" },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1fr_20rem]">
        <FileBrowser
          path={[
            { name: "Documents", href: "/" },
            { name: "Operations", href: "/f/operations" },
          ]}
          folders={folders}
          files={files}
          linkAs={MockLink}
          toolbar={
            <>
              <SearchField placeholder="Search names, tags and text…" />
              <Button variant="outline" size="sm">
                <FolderPlusIcon data-icon="inline-start" />
                New folder
              </Button>
            </>
          }
        />
        <UploadDropzone upload={upload} className="self-start" />
      </main>
    </div>
  )
}
