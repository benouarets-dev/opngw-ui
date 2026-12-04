"use client"

import { UploadCloudIcon, XIcon } from "lucide-react"
import * as React from "react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { cn } from "@/lib/utils"

/** The texts of the dropzone. */
export interface UploadDropzoneLabels {
  title: string
  hint: string
  choose: string
  upload: string
  uploading: string
  uploaded: string
  remove: string
}

export const UPLOAD_DROPZONE_LABELS: UploadDropzoneLabels = {
  title: "Drop files here",
  hint: "or choose them; up to 10 files of 25 MB.",
  choose: "Choose files",
  upload: "Upload",
  uploading: "Uploading…",
  uploaded: "Uploaded",
  remove: "Remove",
}

const size = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`

/**
 * Upload by drag and drop or by choosing: the chosen files are listed (and can be removed) before
 * "Upload" submits them as `files` to `upload`, together with the hidden fields in `children`
 * (e.g. the folder). Dropping replaces the input's files through a DataTransfer, so the form
 * stays a plain multipart form that works with Server Actions.
 */
export function UploadDropzone({
  upload,
  accept,
  maxFiles = 10,
  children,
  labels: custom,
  className,
}: {
  upload: Action
  /** The input's `accept`, e.g. `image/*,application/pdf,text/*`. */
  accept?: string
  maxFiles?: number
  /** Hidden fields sent along. */
  children?: React.ReactNode
  labels?: Partial<UploadDropzoneLabels>
  className?: string
}) {
  const labels = { ...UPLOAD_DROPZONE_LABELS, ...custom }
  const input = React.useRef<HTMLInputElement>(null)
  const [files, setFiles] = React.useState<File[]>([])
  const [over, setOver] = React.useState(false)
  const put = (list: File[]) => {
    const kept = list.slice(0, maxFiles)
    const transfer = new DataTransfer()
    kept.forEach((f) => transfer.items.add(f))
    if (input.current) input.current.files = transfer.files
    setFiles(kept)
  }
  return (
    <ActionForm
      action={upload}
      submit={labels.upload}
      pendingLabel={labels.uploading}
      success={labels.uploaded}
      onSuccess={() => setFiles([])}
      className={className}
      layout={({ outcome, button }) => (
        <div className="flex flex-col gap-3">
          {children}
          <label
            onDragOver={(event) => {
              event.preventDefault()
              setOver(true)
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
              event.preventDefault()
              setOver(false)
              put([...files, ...event.dataTransfer.files])
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/30 px-6 py-8 text-center transition-colors hover:bg-muted/60",
              "has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
              over && "border-primary bg-muted"
            )}
          >
            <UploadCloudIcon
              aria-hidden
              className="size-7 text-muted-foreground"
            />
            <span className="text-sm font-medium">{labels.title}</span>
            <span className="text-xs text-muted-foreground">{labels.hint}</span>
            <input
              ref={input}
              type="file"
              name="files"
              multiple
              accept={accept}
              className="sr-only"
              aria-label={labels.choose}
              onChange={(event) =>
                setFiles(
                  [...(event.currentTarget.files ?? [])].slice(0, maxFiles)
                )
              }
            />
          </label>
          {files.length > 0 && (
            <ul className="flex flex-col divide-y rounded-lg border text-sm">
              {files.map((file, i) => (
                <li
                  key={`${i}-${file.name}`}
                  className="flex items-center gap-3 px-3 py-1.5"
                >
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {size(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => put(files.filter((_, k) => k !== i))}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <XIcon className="size-3.5" />
                    <span className="sr-only">
                      {labels.remove} {file.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {outcome}
          {files.length > 0 && <div className="flex justify-end">{button}</div>}
        </div>
      )}
    />
  )
}
