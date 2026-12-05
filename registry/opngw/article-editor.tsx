"use client"

import type { JSONContent } from "@tiptap/core"
import { HistoryIcon, RotateCcwIcon } from "lucide-react"
import * as React from "react"

import { BlockEditor } from "@/components/opngw/block-editor"
import { formatDateTime } from "@/components/opngw/commerce-format"
import type {
  ArticleVisibility,
  HelpCategory,
} from "@/components/opngw/knowledge-base"
import { StatusBadge } from "@/components/opngw/status-badge"
import { TagInput } from "@/components/opngw/tag-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A saved version of an article. */
export interface ArticleVersion {
  id: string
  /** e.g. "v7" or "Published". */
  label: string
  author: string
  /** ISO date-time. */
  savedAt: string
  /** The live version. */
  published?: boolean
  note?: string
}

/** The editable fields of an article. */
export interface ArticleDraft {
  title: string
  excerpt: string
  content: JSONContent
  categoryId: string
  sectionId?: string
  visibility: ArticleVisibility
  tags: string[]
  /** Pinned to popular lists. */
  promoted: boolean
  /** Readers can vote "Was this helpful?". */
  feedback: boolean
}

/** The texts of the article editor. */
export interface ArticleEditorLabels {
  title: string
  titlePlaceholder: string
  excerpt: string
  excerptPlaceholder: string
  settings: string
  category: string
  section: string
  noSection: string
  visibility: string
  visibilityOptions: Record<ArticleVisibility, string>
  tags: string
  promoted: string
  feedback: string
  versions: string
  current: string
  live: string
  restore: string
  saveDraft: string
  publish: string
  unsaved: string
  saved: string
  editorPlaceholder: string
}

export const ARTICLE_EDITOR_LABELS: ArticleEditorLabels = {
  title: "Title",
  titlePlaceholder: "Article title",
  excerpt: "Summary",
  excerptPlaceholder: "One or two sentences shown in search results",
  settings: "Settings",
  category: "Category",
  section: "Section",
  noSection: "No section",
  visibility: "Visible to",
  visibilityOptions: {
    public: "Everyone",
    "signed-in": "Signed-in users",
    internal: "Agents only",
    draft: "Nobody (draft)",
  },
  tags: "Labels",
  promoted: "Promote to popular articles",
  feedback: "Ask “Was this helpful?”",
  versions: "Versions",
  current: "Editing",
  live: "Live",
  restore: "Restore",
  saveDraft: "Save draft",
  publish: "Publish",
  unsaved: "Unsaved changes",
  saved: "All changes saved",
  editorPlaceholder: "Write, or type / for blocks…",
}

/**
 * Writes a help centre article: title and summary, the body in the block editor (slash menu,
 * images, tables, callouts), and a side panel with category and section, visibility, labels,
 * promotion, feedback and the version history with Restore. `onSaveDraft` and `onPublish` get
 * the draft; `onRestore` a version id (the caller loads that version into `defaultValue` with a
 * new `key`).
 */
export function ArticleEditor({
  defaultValue,
  categories,
  versions = [],
  onSaveDraft,
  onPublish,
  onRestore,
  onUploadImage,
  locale = "en-US",
  labels: custom,
  className,
}: {
  defaultValue: ArticleDraft
  categories: HelpCategory[]
  versions?: ArticleVersion[]
  onSaveDraft?: (draft: ArticleDraft) => void
  onPublish?: (draft: ArticleDraft) => void
  onRestore?: (versionId: string) => void
  onUploadImage?: (file: File) => Promise<string>
  locale?: string
  labels?: Partial<ArticleEditorLabels>
  className?: string
}) {
  const labels = { ...ARTICLE_EDITOR_LABELS, ...custom }
  const id = React.useId()
  const [draft, setDraft] = React.useState(defaultValue)
  const [dirty, setDirty] = React.useState(false)
  const set = <K extends keyof ArticleDraft>(
    key: K,
    value: ArticleDraft[K]
  ) => {
    setDraft((d) => ({ ...d, [key]: value }))
    setDirty(true)
  }
  const category = categories.find((c) => c.id === draft.categoryId)
  return (
    <div
      data-slot="article-editor"
      className={cn("grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]", className)}
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {dirty ? labels.unsaved : labels.saved}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!dirty}
              onClick={() => {
                onSaveDraft?.(draft)
                setDirty(false)
              }}
            >
              {labels.saveDraft}
            </Button>
            <Button
              onClick={() => {
                onPublish?.(draft)
                setDirty(false)
              }}
            >
              {labels.publish}
            </Button>
          </div>
        </div>
        <Input
          aria-label={labels.title}
          placeholder={labels.titlePlaceholder}
          value={draft.title}
          onChange={(e) => set("title", e.target.value)}
          className="h-auto border-0 px-0 text-2xl font-semibold shadow-none focus-visible:ring-0 md:text-3xl dark:bg-transparent"
        />
        <Textarea
          aria-label={labels.excerpt}
          placeholder={labels.excerptPlaceholder}
          value={draft.excerpt}
          rows={2}
          onChange={(e) => set("excerpt", e.target.value)}
        />
        <BlockEditor
          defaultValue={defaultValue.content}
          onChange={(json) => set("content", json)}
          pageChrome={false}
          placeholder={labels.editorPlaceholder}
          onUploadImage={onUploadImage}
          className="min-h-80 rounded-xl border"
        />
      </div>
      <aside className="flex flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-xl border p-4">
          <h2 className="text-sm font-semibold">{labels.settings}</h2>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-cat`}>{labels.category}</Label>
            <NativeSelect
              id={`${id}-cat`}
              value={draft.categoryId}
              onChange={(e) => {
                set("categoryId", e.target.value)
                set("sectionId", undefined)
              }}
              className="w-full"
            >
              {categories.map((c) => (
                <NativeSelectOption key={c.id} value={c.id}>
                  {c.title}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          {category?.sections && category.sections.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-sec`}>{labels.section}</Label>
              <NativeSelect
                id={`${id}-sec`}
                value={draft.sectionId ?? ""}
                onChange={(e) => set("sectionId", e.target.value || undefined)}
                className="w-full"
              >
                <NativeSelectOption value="">
                  {labels.noSection}
                </NativeSelectOption>
                {category.sections.map((s) => (
                  <NativeSelectOption key={s.id} value={s.id}>
                    {s.title}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-vis`}>{labels.visibility}</Label>
            <NativeSelect
              id={`${id}-vis`}
              value={draft.visibility}
              onChange={(e) =>
                set("visibility", e.target.value as ArticleVisibility)
              }
              className="w-full"
            >
              {(
                Object.keys(labels.visibilityOptions) as ArticleVisibility[]
              ).map((v) => (
                <NativeSelectOption key={v} value={v}>
                  {labels.visibilityOptions[v]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{labels.tags}</Label>
            <TagInput
              defaultValue={draft.tags}
              onChange={(tags) => set("tags", tags)}
              label={labels.tags}
            />
          </div>
          <label className="flex items-center justify-between gap-3 text-sm">
            {labels.promoted}
            <Switch
              checked={draft.promoted}
              onCheckedChange={(v) => set("promoted", v)}
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            {labels.feedback}
            <Switch
              checked={draft.feedback}
              onCheckedChange={(v) => set("feedback", v)}
            />
          </label>
        </section>
        {versions.length > 0 && (
          <section className="flex flex-col gap-3 rounded-xl border p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <HistoryIcon aria-hidden className="size-4" />
              {labels.versions}
            </h2>
            <ol className="flex flex-col gap-3">
              {versions.map((v, i) => (
                <li key={v.id} className="flex items-start gap-2 text-sm">
                  <span
                    aria-hidden
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      i === 0 ? "bg-primary" : "bg-muted-foreground/40"
                    )}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-2 font-medium">
                      {v.label}
                      {v.published && (
                        <StatusBadge tone="success">{labels.live}</StatusBadge>
                      )}
                      {i === 0 && (
                        <span className="text-xs font-normal text-muted-foreground">
                          {labels.current}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {v.author} · {formatDateTime(v.savedAt, locale)}
                    </span>
                    {v.note && (
                      <span className="text-xs text-muted-foreground">
                        {v.note}
                      </span>
                    )}
                  </div>
                  {i > 0 && onRestore && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onRestore(v.id)}
                    >
                      <RotateCcwIcon />
                      <span className="sr-only">
                        {labels.restore} {v.label}
                      </span>
                    </Button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
      </aside>
    </div>
  )
}
