"use client"

import {
  CheckCircle2Icon,
  CircleAlertIcon,
  CircleXIcon,
  GlobeIcon,
  ImageIcon,
} from "lucide-react"
import * as React from "react"

import { slugify } from "@/components/opngw/cms-shared"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The SEO settings of a page or entry. */
export interface SeoValue {
  title: string
  description: string
  slug: string
  canonical?: string
  noindex?: boolean
  nofollow?: boolean
  /** Open Graph / X / LinkedIn image URL. */
  image?: string
  ogTitle?: string
  ogDescription?: string
  /** The keyword the checklist looks for. */
  focusKeyword?: string
  /** The JSON-LD template id. */
  schemaType?: "Article" | "WebPage" | "Product" | "FAQPage" | "Organization"
}

/** The texts of the SEO panel. */
export interface SeoPanelLabels {
  general: string
  social: string
  structured: string
  checklist: string
  metaTitle: string
  metaDescription: string
  slug: string
  canonical: string
  robots: string
  noindex: string
  nofollow: string
  focusKeyword: string
  serpPreview: string
  ogTitle: string
  ogDescription: string
  image: string
  imageHint: string
  sameAsMeta: string
  schemaType: string
  copy: string
  copied: string
  chars: string
  pixels: string
  tooLong: string
  tooShort: string
  score: string
  scoreOf: string
  generateSlug: string
  ogPreview: string
  xPreview: string
  linkedinPreview: string
  from: string
  checks: {
    titleLength: string
    descriptionLength: string
    keywordInTitle: string
    keywordInDescription: string
    keywordInSlug: string
    slugShort: string
    image: string
    indexable: string
    canonical: string
  }
}

export const SEO_PANEL_LABELS: SeoPanelLabels = {
  general: "Search",
  social: "Social",
  structured: "Structured data",
  checklist: "Checklist",
  metaTitle: "Meta title",
  metaDescription: "Meta description",
  slug: "Slug",
  canonical: "Canonical URL",
  robots: "Robots",
  noindex: "Hide from search engines (noindex)",
  nofollow: "Do not follow links (nofollow)",
  focusKeyword: "Focus keyword",
  serpPreview: "Google preview",
  ogTitle: "Social title",
  ogDescription: "Social description",
  image: "Social image URL",
  imageHint: "1200 × 630 px works on every network.",
  sameAsMeta: "Empty uses the meta value.",
  schemaType: "Template",
  copy: "Copy JSON-LD",
  copied: "Copied",
  chars: "{n} / {max} characters",
  pixels: "≈ {n} / {max} px",
  tooLong: "Likely truncated in results",
  tooShort: "Short; there is room for more",
  score: "SEO score",
  scoreOf: "{n} of {total} checks passed",
  generateSlug: "From title",
  ogPreview: "Facebook / Open Graph",
  xPreview: "X (large image card)",
  linkedinPreview: "LinkedIn",
  from: "From {host}",
  checks: {
    titleLength: "Title is 30–60 characters and fits in 580 px",
    descriptionLength: "Description is 70–160 characters",
    keywordInTitle: "Focus keyword appears in the title",
    keywordInDescription: "Focus keyword appears in the description",
    keywordInSlug: "Focus keyword appears in the slug",
    slugShort: "Slug is short (at most 5 words)",
    image: "A social image is set",
    indexable: "The page can be indexed",
    canonical: "A canonical URL is set",
  },
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

// Approximate glyph widths of Arial at 20 px (Google's title font), in px.
const NARROW = /[ijlI.,:;'|!]/
const WIDE = /[mwMW@%]/
const UPPER = /[A-Z]/

/** An estimate of the rendered width of a text in Google results (20 px title, 14 px snippet). */
export function estimatePixels(text: string, fontSize = 20): number {
  let units = 0
  for (const ch of text) {
    if (ch === " ") units += 0.28
    else if (NARROW.test(ch)) units += 0.25
    else if (WIDE.test(ch)) units += 0.85
    else if (UPPER.test(ch)) units += 0.67
    else if (/[0-9]/.test(ch)) units += 0.56
    else units += 0.52
  }
  return Math.round(units * fontSize)
}

/** The checks behind the SEO score. */
export function seoChecks(value: SeoValue) {
  const kw = value.focusKeyword?.trim().toLowerCase()
  const has = (text: string) => !!kw && text.toLowerCase().includes(kw)
  return {
    titleLength:
      value.title.length >= 30 &&
      value.title.length <= 60 &&
      estimatePixels(value.title) <= 580,
    descriptionLength:
      value.description.length >= 70 && value.description.length <= 160,
    keywordInTitle: has(value.title),
    keywordInDescription: has(value.description),
    keywordInSlug: !!kw && value.slug.includes(slugify(kw)),
    slugShort: value.slug.split("-").filter(Boolean).length <= 5,
    image: !!value.image,
    indexable: !value.noindex,
    canonical: !!value.canonical,
  }
}

function Counter({
  length,
  max,
  min,
  pixels,
  maxPixels,
  labels,
}: {
  length: number
  max: number
  min: number
  pixels?: number
  maxPixels?: number
  labels: SeoPanelLabels
}) {
  const over = length > max || (pixels ?? 0) > (maxPixels ?? Infinity)
  const under = length < min
  const pct = Math.min(100, (length / max) * 100)
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full",
            over ? "bg-destructive" : under ? "bg-warning" : "bg-success"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {fmt(labels.chars, { n: length, max })}
          {pixels !== undefined
            ? ` · ${fmt(labels.pixels, { n: pixels, max: maxPixels ?? 0 })}`
            : ""}
        </span>
        {over ? (
          <span className="text-destructive">{labels.tooLong}</span>
        ) : under ? (
          <span>{labels.tooShort}</span>
        ) : null}
      </p>
    </div>
  )
}

/** Cuts a text at a pixel width like Google does, with an ellipsis. */
function truncatePx(text: string, max: number, fontSize: number) {
  if (estimatePixels(text, fontSize) <= max) return text
  let out = text
  while (out.length && estimatePixels(`${out}…`, fontSize) > max)
    out = out.slice(0, -1)
  return `${out.trimEnd()} …`
}

/** The JSON-LD of a template filled from the SEO value and the site. */
export function jsonLd(
  value: SeoValue,
  site: { name: string; url: string; logo?: string },
  extra: Record<string, unknown> = {}
) {
  const url = value.canonical || `${site.url.replace(/\/$/, "")}/${value.slug}`
  const base = {
    "@context": "https://schema.org",
    "@type": value.schemaType ?? "WebPage",
  }
  switch (value.schemaType) {
    case "Article":
      return {
        ...base,
        headline: value.title,
        description: value.description,
        image: value.image,
        mainEntityOfPage: url,
        publisher: {
          "@type": "Organization",
          name: site.name,
          logo: site.logo,
        },
        ...extra,
      }
    case "Product":
      return {
        ...base,
        name: value.title,
        description: value.description,
        image: value.image,
        url,
        offers: { "@type": "Offer", priceCurrency: "EUR", price: "0.00" },
        ...extra,
      }
    case "FAQPage":
      return {
        ...base,
        mainEntity: [
          {
            "@type": "Question",
            name: "…",
            acceptedAnswer: { "@type": "Answer", text: "…" },
          },
        ],
        ...extra,
      }
    case "Organization":
      return {
        ...base,
        name: site.name,
        url: site.url,
        logo: site.logo,
        ...extra,
      }
    default:
      return {
        ...base,
        name: value.title,
        description: value.description,
        url,
        ...extra,
      }
  }
}

/**
 * The SEO panel of an entry (Yoast / Payload SEO style): meta title and description with
 * character counters and a pixel-width estimate, slug, canonical URL and robots, a Google result
 * preview, Open Graph, X and LinkedIn card previews with the image, a JSON-LD template and a
 * checklist with a score.
 */
export function SeoPanel({
  value: valueProp,
  defaultValue,
  onChange,
  site,
  jsonLdExtra,
  labels: custom,
  className,
}: {
  value?: SeoValue
  defaultValue?: SeoValue
  onChange?: (value: SeoValue) => void
  /** The site: name, base URL (for the previews and canonical) and logo. */
  site: { name: string; url: string; logo?: string; favicon?: string }
  /** Extra JSON-LD properties merged into the template. */
  jsonLdExtra?: Record<string, unknown>
  labels?: Partial<SeoPanelLabels>
  className?: string
}) {
  const labels = {
    ...SEO_PANEL_LABELS,
    ...custom,
    checks: { ...SEO_PANEL_LABELS.checks, ...custom?.checks },
  }
  const [own, setOwn] = React.useState<SeoValue>(
    defaultValue ?? { title: "", description: "", slug: "" }
  )
  const value = valueProp ?? own
  const set = (patch: Partial<SeoValue>) => {
    const next = { ...value, ...patch }
    if (valueProp === undefined) setOwn(next)
    onChange?.(next)
  }
  const [copied, setCopied] = React.useState(false)
  const id = React.useId()
  const host = site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")
  const url = `${site.url.replace(/\/$/, "")}/${value.slug}`
  const checks = seoChecks(value)
  const passed = Object.values(checks).filter(Boolean).length
  const total = Object.keys(checks).length
  const score = Math.round((passed / total) * 100)
  const ogTitle = value.ogTitle || value.title
  const ogDescription = value.ogDescription || value.description
  const ld = JSON.stringify(jsonLd(value, site, jsonLdExtra), null, 2)
  const titlePx = estimatePixels(value.title)

  const image = (className: string) =>
    value.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={value.image} alt="" className={cn("object-cover", className)} />
    ) : (
      <span
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          className
        )}
      >
        <ImageIcon className="size-6" />
      </span>
    )

  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <span
          role="meter"
          aria-label={labels.score}
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={100}
          className={cn(
            "flex size-12 items-center justify-center rounded-full border-4 text-sm font-semibold tabular-nums",
            score >= 80
              ? "border-success text-success"
              : score >= 50
                ? "border-warning text-warning"
                : "border-destructive text-destructive"
          )}
        >
          {score}
        </span>
        <div>
          <p className="font-medium">{labels.score}</p>
          <p className="text-sm text-muted-foreground">
            {fmt(labels.scoreOf, { n: passed, total })}
          </p>
        </div>
      </div>
      <UnderlineTabs defaultValue="search" className="gap-4">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="search">
            {labels.general}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="social">
            {labels.social}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="schema">
            {labels.structured}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="checklist">
            {labels.checklist}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="search" className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-kw`}>{labels.focusKeyword}</Label>
            <Input
              id={`${id}-kw`}
              value={value.focusKeyword ?? ""}
              onChange={(e) => set({ focusKeyword: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-title`}>{labels.metaTitle}</Label>
            <Input
              id={`${id}-title`}
              value={value.title}
              aria-describedby={`${id}-title-c`}
              onChange={(e) => set({ title: e.target.value })}
            />
            <div id={`${id}-title-c`}>
              <Counter
                length={value.title.length}
                min={30}
                max={60}
                pixels={titlePx}
                maxPixels={580}
                labels={labels}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-desc`}>{labels.metaDescription}</Label>
            <Textarea
              id={`${id}-desc`}
              rows={3}
              value={value.description}
              aria-describedby={`${id}-desc-c`}
              onChange={(e) => set({ description: e.target.value })}
            />
            <div id={`${id}-desc-c`}>
              <Counter
                length={value.description.length}
                min={70}
                max={160}
                pixels={estimatePixels(value.description, 14)}
                maxPixels={920}
                labels={labels}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-slug`}>{labels.slug}</Label>
            <div className="flex gap-2">
              <Input
                id={`${id}-slug`}
                value={value.slug}
                className="font-mono"
                onChange={(e) => set({ slug: e.target.value })}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  set({ slug: slugify(value.title.split("|")[0]) })
                }
              >
                {labels.generateSlug}
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-canonical`}>{labels.canonical}</Label>
            <Input
              id={`${id}-canonical`}
              type="url"
              value={value.canonical ?? ""}
              placeholder={url}
              onChange={(e) => set({ canonical: e.target.value })}
            />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">
              {labels.robots}
            </legend>
            {(
              [
                ["noindex", labels.noindex],
                ["nofollow", labels.nofollow],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                {label}
                <Switch
                  checked={value[key] ?? false}
                  onCheckedChange={(v) => set({ [key]: v })}
                />
              </label>
            ))}
          </fieldset>
          <section
            aria-label={labels.serpPreview}
            className="flex flex-col gap-2"
          >
            <h3 className="text-sm font-medium">{labels.serpPreview}</h3>
            <div className="rounded-lg border bg-white p-4 font-[arial,sans-serif] text-[#202124] dark:bg-[#202124] dark:text-[#bdc1c6]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#f1f3f4] dark:bg-[#303134]">
                  {site.favicon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={site.favicon} alt="" className="size-4" />
                  ) : (
                    <GlobeIcon className="size-4 text-[#5f6368]" />
                  )}
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="text-sm">{site.name}</span>
                  <span className="truncate text-xs text-[#4d5156] dark:text-[#9aa0a6]">
                    {host} › {value.slug.split("/").join(" › ")}
                  </span>
                </span>
              </div>
              <p className="mt-1.5 truncate text-xl leading-snug text-[#1a0dab] dark:text-[#99c3ff]">
                {truncatePx(value.title || site.name, 580, 20)}
              </p>
              <p className="line-clamp-2 text-sm leading-snug text-[#4d5156] dark:text-[#bdc1c6]">
                {truncatePx(value.description, 920, 14)}
              </p>
              {value.noindex ? (
                <p className="mt-2 text-xs text-destructive">
                  {labels.noindex}
                </p>
              ) : null}
            </div>
          </section>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="social" className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-og`}>{labels.ogTitle}</Label>
            <Input
              id={`${id}-og`}
              value={value.ogTitle ?? ""}
              placeholder={value.title}
              onChange={(e) => set({ ogTitle: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-ogd`}>{labels.ogDescription}</Label>
            <Textarea
              id={`${id}-ogd`}
              rows={2}
              value={value.ogDescription ?? ""}
              placeholder={value.description}
              onChange={(e) => set({ ogDescription: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">{labels.sameAsMeta}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-img`}>{labels.image}</Label>
            <Input
              id={`${id}-img`}
              value={value.image ?? ""}
              onChange={(e) => set({ image: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">{labels.imageHint}</p>
          </div>
          <div className="grid gap-4 @xl:grid-cols-3">
            <figure className="flex flex-col gap-1.5">
              <figcaption className="text-xs font-medium text-muted-foreground">
                {labels.ogPreview}
              </figcaption>
              <div className="overflow-hidden rounded-lg border bg-[#f0f2f5] dark:bg-[#242526]">
                {image("aspect-[1.91/1] w-full")}
                <div className="flex flex-col gap-0.5 p-3">
                  <span className="text-xs text-[#65676b] uppercase dark:text-[#b0b3b8]">
                    {host}
                  </span>
                  <span className="line-clamp-2 font-semibold">{ogTitle}</span>
                  <span className="line-clamp-1 text-sm text-[#65676b] dark:text-[#b0b3b8]">
                    {ogDescription}
                  </span>
                </div>
              </div>
            </figure>
            <figure className="flex flex-col gap-1.5">
              <figcaption className="text-xs font-medium text-muted-foreground">
                {labels.xPreview}
              </figcaption>
              <div className="relative overflow-hidden rounded-2xl border">
                {image("aspect-[1.91/1] w-full")}
                <span className="absolute bottom-2 left-2 max-w-[90%] truncate rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
                  {ogTitle}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {fmt(labels.from, { host })}
              </span>
            </figure>
            <figure className="flex flex-col gap-1.5">
              <figcaption className="text-xs font-medium text-muted-foreground">
                {labels.linkedinPreview}
              </figcaption>
              <div className="overflow-hidden rounded-lg border bg-card shadow-xs">
                {image("aspect-[1.91/1] w-full")}
                <div className="flex flex-col gap-0.5 p-3">
                  <span className="line-clamp-2 text-sm font-semibold">
                    {ogTitle}
                  </span>
                  <span className="text-xs text-muted-foreground">{host}</span>
                </div>
              </div>
            </figure>
          </div>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="schema" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-schema`}>{labels.schemaType}</Label>
              <NativeSelect
                id={`${id}-schema`}
                value={value.schemaType ?? "WebPage"}
                onChange={(e) =>
                  set({ schemaType: e.target.value as SeoValue["schemaType"] })
                }
              >
                {[
                  "WebPage",
                  "Article",
                  "Product",
                  "FAQPage",
                  "Organization",
                ].map((t) => (
                  <NativeSelectOption key={t} value={t}>
                    {t}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                navigator.clipboard
                  ?.writeText(
                    `<script type="application/ld+json">\n${ld}\n</script>`
                  )
                  .then(() => setCopied(true))
              }
            >
              {copied ? labels.copied : labels.copy}
            </Button>
          </div>
          <pre className="max-h-80 overflow-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs">
            {ld}
          </pre>
        </UnderlineTabsContent>
        <UnderlineTabsContent value="checklist">
          <ul className="flex flex-col gap-2">
            {(Object.keys(checks) as (keyof typeof checks)[]).map((key) => {
              const ok = checks[key]
              const soft = key === "canonical" || key === "image"
              const Icon = ok
                ? CheckCircle2Icon
                : soft
                  ? CircleAlertIcon
                  : CircleXIcon
              return (
                <li key={key} className="flex items-start gap-2 text-sm">
                  <Icon
                    aria-hidden
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      ok
                        ? "text-success"
                        : soft
                          ? "text-warning"
                          : "text-destructive"
                    )}
                  />
                  <span>
                    <span className="sr-only">{ok ? "✓ " : "✗ "}</span>
                    {labels.checks[key]}
                  </span>
                </li>
              )
            })}
          </ul>
        </UnderlineTabsContent>
      </UnderlineTabs>
    </div>
  )
}
