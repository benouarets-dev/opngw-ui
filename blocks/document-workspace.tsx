"use client"

import { CloudCheckIcon, FileTextIcon, LoaderCircleIcon } from "lucide-react"
import * as React from "react"

import type { FormState } from "@/components/opngw/action-form"
import { DocumentEditor } from "@/components/opngw/document-editor"
import { ShareDialog } from "@/components/opngw/share-dialog"
import { SAMPLE_REPORT } from "@/examples/documents"
import { done } from "@/examples/use-cases"

async function createLink(): Promise<FormState> {
  await new Promise((r) => setTimeout(r, 400))
  return { ok: true, secret: "https://docs.example.com/s/p8Lm3x…example" }
}

async function upload(file: File) {
  await new Promise((r) => setTimeout(r, 300))
  return URL.createObjectURL(file)
}

/**
 * A document workspace: a file title bar with rename, the save status and the share dialog,
 * above the paged document editor at full height.
 */
export default function DocumentWorkspaceBlock() {
  const [title, setTitle] = React.useState("Platform review, autumn 2026")
  const [saving, setSaving] = React.useState(false)
  const [savedAt, setSavedAt] = React.useState("Saved")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const save = () => {
    setSaving(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSaving(false)
      setSavedAt("Saved")
    }, 700)
  }

  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex items-center gap-3 border-b px-4 py-2">
        <FileTextIcon aria-hidden className="size-5 shrink-0 text-primary" />
        <div className="flex min-w-0 flex-1 flex-col">
          <input
            aria-label="Document name"
            defaultValue={title}
            onBlur={(event) => {
              const next = event.target.value.trim()
              if (!next) {
                event.target.value = title
              } else if (next !== title) {
                setTitle(next)
                save()
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur()
              if (event.key === "Escape") {
                event.currentTarget.value = title
                event.currentTarget.blur()
              }
            }}
            className="-mx-1 w-full max-w-md truncate rounded-md border border-transparent bg-transparent px-1 text-sm font-medium outline-none hover:border-border focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <span className="text-xs text-muted-foreground">
            Documents / Reports
          </span>
        </div>
        <span
          role="status"
          className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex"
        >
          {saving ? (
            <LoaderCircleIcon aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <CloudCheckIcon aria-hidden className="size-3.5" />
          )}
          {saving ? "Saving…" : savedAt}
        </span>
        <ShareDialog
          create={createLink}
          revoke={done}
          expiries={[
            { value: "86400", label: "1 day" },
            { value: "604800", label: "7 days" },
            { value: "2592000", label: "30 days" },
          ]}
          links={[{ id: "s1", expires: "Expires in 6 days" }]}
        />
      </header>
      <DocumentEditor
        defaultValue={SAMPLE_REPORT}
        defaultZoom={100}
        onChange={save}
        onUploadImage={upload}
        onExportPdf={() => window.print()}
        header={({ page }) =>
          page > 1 ? (
            <>
              <span>{title}</span>
              <span>Infrastructure team</span>
            </>
          ) : null
        }
        className="h-auto min-h-0 flex-1 rounded-none border-0"
      />
    </div>
  )
}
