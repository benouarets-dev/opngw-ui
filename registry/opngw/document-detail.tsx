"use client"

import { DownloadIcon, FileIcon, HistoryIcon, TagIcon } from "lucide-react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** What the preview shows: a picture, the start of the text, or nothing yet. */
export type DocumentPreviewContent =
  | { kind: "image"; src: string; alt: string }
  | { kind: "text"; text: string; label?: string }
  | { kind: "none"; label: string }

/**
 * A document's preview in a framed box: a thumbnail, the first lines of extracted text (in a
 * monospace page that fades out), or a placeholder while processing runs or when there is none.
 */
export function DocumentPreview({
  preview,
  className,
}: {
  preview: DocumentPreviewContent
  className?: string
}) {
  return (
    <div
      data-slot="document-preview"
      className={cn(
        "relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border bg-muted/40",
        className
      )}
    >
      {preview.kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview.src}
          alt={preview.alt}
          className="max-h-full max-w-full object-contain"
        />
      )}
      {preview.kind === "text" && (
        <div className="absolute inset-0 overflow-hidden bg-background p-5">
          {preview.label && (
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {preview.label}
            </p>
          )}
          <p className="font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/80">
            {preview.text}
          </p>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background" />
        </div>
      )}
      {preview.kind === "none" && (
        <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
          <FileIcon aria-hidden className="size-8" />
          {preview.label}
        </div>
      )}
    </div>
  )
}

/** One stored version of a document; sizes and dates come formatted. */
export interface DocumentVersion {
  id: string
  /** "v3". */
  label: string
  size: string
  created: string
  /** Who uploaded it. */
  author?: string
  href: string
  current?: boolean
}

/** The texts of the version list. */
export interface DocumentVersionsLabels {
  title: string
  current: string
  download: string
}

export const DOCUMENT_VERSIONS_LABELS: DocumentVersionsLabels = {
  title: "Versions",
  current: "Current",
  download: "Download",
}

/** A document's versions, newest first, each with its size, date, uploader and a download link. */
export function DocumentVersions({
  versions,
  labels: custom,
  className,
}: {
  versions: DocumentVersion[]
  labels?: Partial<DocumentVersionsLabels>
  className?: string
}) {
  const labels = { ...DOCUMENT_VERSIONS_LABELS, ...custom }
  return (
    <section
      data-slot="document-versions"
      className={cn("flex flex-col gap-2", className)}
    >
      <h2 className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <HistoryIcon aria-hidden className="size-3.5" />
        {labels.title}
      </h2>
      <ol className="flex flex-col divide-y rounded-lg border">
        {versions.map((v) => (
          <li key={v.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="font-mono text-xs">{v.label}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-xs text-muted-foreground">
                {v.created}
                {v.author && ` · ${v.author}`}
              </span>
            </span>
            {v.current && <Badge variant="secondary">{labels.current}</Badge>}
            <span className="text-xs text-muted-foreground tabular-nums">
              {v.size}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              nativeButton={false}
              render={<a href={v.href} />}
            >
              <DownloadIcon />
              <span className="sr-only">
                {labels.download} {v.label}
              </span>
            </Button>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * A document's tags as badges and a field to change them: submits `tags` (comma separated) to
 * `save`.
 */
export function TagEditor({
  tags,
  save,
  label = "Tags",
  placeholder = "invoice, 2026, acme",
  submit = "Save tags",
}: {
  tags: string[]
  save: Action
  label?: string
  placeholder?: string
  submit?: string
}) {
  return (
    <section data-slot="tag-editor" className="flex flex-col gap-2">
      <h2 className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <TagIcon aria-hidden className="size-3.5" />
        {label}
      </h2>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
      )}
      <ActionForm
        action={save}
        submit={submit}
        size="sm"
        variant="outline"
        success={false}
        layout={({ outcome, button }) => (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <Input
                name="tags"
                defaultValue={tags.join(", ")}
                key={tags.join(",")}
                placeholder={placeholder}
                aria-label={label}
                maxLength={300}
                className="h-7"
              />
              {button}
            </div>
            {outcome}
          </div>
        )}
      />
    </section>
  )
}
