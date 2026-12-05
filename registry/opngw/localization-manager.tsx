"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleAlertIcon,
  CircleDashedIcon,
  CopyIcon,
  PlusIcon,
  StarIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import type { CmsLocale } from "@/components/opngw/cms-shared"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The state of a document in one locale. */
export type TranslationState = "missing" | "outdated" | "done"

/** A translatable field of a document with its value per locale. */
export interface TranslationField {
  name: string
  label: string
  multiline?: boolean
  values: Record<string, string>
}

/** A document (entry) with its translation state per locale. */
export interface TranslationDocument {
  id: string
  title: string
  type?: string
  /** State per locale code; the default locale is the source. */
  states: Record<string, TranslationState>
  fields: TranslationField[]
}

/** The texts of the localisation manager. */
export interface LocalizationManagerLabels {
  locales: string
  matrix: string
  translate: string
  code: string
  name: string
  default: string
  makeDefault: string
  fallback: string
  noFallback: string
  addFallback: string
  removeFallback: string
  moveEarlier: string
  moveLater: string
  addLocale: string
  removeLocale: string
  document: string
  filter: string
  all: string
  states: Record<TranslationState, string>
  progress: string
  source: string
  target: string
  copySource: string
  markDone: string
  markedDone: string
  open: string
  chain: string
  source1: string
}

export const LOCALIZATION_MANAGER_LABELS: LocalizationManagerLabels = {
  locales: "Locales",
  matrix: "Status",
  translate: "Translate",
  code: "Code",
  name: "Name",
  default: "Default",
  makeDefault: "Make {locale} the default",
  fallback: "Fallback chain",
  noFallback: "No fallback: missing values stay empty.",
  addFallback: "Add fallback",
  removeFallback: "Remove {locale} from the chain",
  moveEarlier: "Try {locale} earlier",
  moveLater: "Try {locale} later",
  addLocale: "Add locale",
  removeLocale: "Remove {locale}",
  document: "Document",
  filter: "Show",
  all: "All",
  states: { missing: "Missing", outdated: "Outdated", done: "Done" },
  progress: "{n}% translated",
  source: "Source ({locale})",
  target: "Translation ({locale})",
  copySource: "Copy source",
  markDone: "Mark as done",
  markedDone: "Done",
  open: "Translate {title} into {locale}",
  chain: "{locale} → {chain}",
  source1: "Source",
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const STATE_STYLE: Record<TranslationState, [typeof CheckIcon, string]> = {
  done: [CheckIcon, "bg-success/15 text-success"],
  outdated: [CircleAlertIcon, "bg-warning/20 text-warning"],
  missing: [CircleDashedIcon, "bg-muted text-muted-foreground"],
}

/** The locale a value is read from: the locale itself, else its fallback chain. */
export function resolveLocale(
  locales: CmsLocale[],
  code: string,
  has: (code: string) => boolean
): string | undefined {
  const seen = new Set<string>()
  const walk = (c: string): string | undefined => {
    if (seen.has(c)) return undefined
    seen.add(c)
    if (has(c)) return c
    for (const f of locales.find((l) => l.code === c)?.fallback ?? []) {
      const found = walk(f)
      if (found) return found
    }
    return undefined
  }
  return walk(code)
}

/**
 * Localisation for a CMS (Strapi i18n / Payload localisation / Directus translations): the
 * locales with a default and fallback chains, a translation status matrix of documents against
 * locales (missing, outdated, done) with progress, and a side-by-side view that translates a
 * document field by field from the source locale.
 */
export function LocalizationManager({
  locales: localesProp,
  defaultLocales = [],
  onLocalesChange,
  documents: documentsProp,
  defaultDocuments = [],
  onDocumentsChange,
  labels: custom,
  className,
}: {
  locales?: CmsLocale[]
  defaultLocales?: CmsLocale[]
  onLocalesChange?: (locales: CmsLocale[]) => void
  documents?: TranslationDocument[]
  defaultDocuments?: TranslationDocument[]
  onDocumentsChange?: (documents: TranslationDocument[]) => void
  labels?: Partial<LocalizationManagerLabels>
  className?: string
}) {
  const labels = {
    ...LOCALIZATION_MANAGER_LABELS,
    ...custom,
    states: { ...LOCALIZATION_MANAGER_LABELS.states, ...custom?.states },
  }
  const [ownLocales, setOwnLocales] = React.useState(defaultLocales)
  const locales = localesProp ?? ownLocales
  const setLocales = (next: CmsLocale[]) => {
    if (localesProp === undefined) setOwnLocales(next)
    onLocalesChange?.(next)
  }
  const [ownDocs, setOwnDocs] = React.useState(defaultDocuments)
  const documents = documentsProp ?? ownDocs
  const setDocuments = (next: TranslationDocument[]) => {
    if (documentsProp === undefined) setOwnDocs(next)
    onDocumentsChange?.(next)
  }
  const source = locales.find((l) => l.default) ?? locales[0]
  const targets = locales.filter((l) => l.code !== source?.code)
  const [tab, setTab] = React.useState("matrix")
  const [filter, setFilter] = React.useState<TranslationState | "all">("all")
  const [docId, setDocId] = React.useState(documents[0]?.id ?? "")
  const [target, setTarget] = React.useState(targets[0]?.code ?? "")
  const [newCode, setNewCode] = React.useState("")
  const [newName, setNewName] = React.useState("")
  const id = React.useId()

  const patchLocale = (code: string, patch: Partial<CmsLocale>) =>
    setLocales(locales.map((l) => (l.code === code ? { ...l, ...patch } : l)))
  const doc = documents.find((d) => d.id === docId) ?? documents[0]
  const shown = documents.filter(
    (d) =>
      filter === "all" ||
      targets.some((t) => (d.states[t.code] ?? "missing") === filter)
  )

  return (
    <div
      className={cn(
        "@container flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <UnderlineTabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="gap-4"
      >
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="matrix">
            {labels.matrix}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="translate">
            {labels.translate}
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="locales">
            {labels.locales}
          </UnderlineTabsTrigger>
        </UnderlineTabsList>

        <UnderlineTabsContent value="locales" className="flex flex-col gap-3">
          <ul className="flex flex-col divide-y rounded-lg border">
            {locales.map((l) => {
              const chain = l.fallback ?? []
              const candidates = locales.filter(
                (o) => o.code !== l.code && !chain.includes(o.code)
              )
              return (
                <li key={l.code} className="flex flex-col gap-2 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      {l.code}
                    </Badge>
                    <span className="font-medium">{l.name}</span>
                    {l.default ? (
                      <Badge>
                        <StarIcon /> {labels.default}
                      </Badge>
                    ) : (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() =>
                          setLocales(
                            locales.map((o) => ({
                              ...o,
                              default: o.code === l.code,
                              fallback: o.code === l.code ? [] : o.fallback,
                            }))
                          )
                        }
                      >
                        {fmt(labels.makeDefault, { locale: l.code })}
                      </Button>
                    )}
                    <span className="flex-1" />
                    {!l.default ? (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label={fmt(labels.removeLocale, {
                          locale: l.name,
                        })}
                        onClick={() =>
                          setLocales(
                            locales
                              .filter((o) => o.code !== l.code)
                              .map((o) => ({
                                ...o,
                                fallback: o.fallback?.filter(
                                  (f) => f !== l.code
                                ),
                              }))
                          )
                        }
                      >
                        <XIcon />
                      </Button>
                    ) : null}
                  </div>
                  {!l.default ? (
                    <div className="flex flex-wrap items-center gap-1.5 text-sm">
                      <span className="text-muted-foreground">
                        {labels.fallback}:
                      </span>
                      {chain.length ? (
                        <ol
                          aria-label={`${labels.fallback} ${l.code}`}
                          className="flex flex-wrap items-center gap-1"
                        >
                          {chain.map((code, i) => (
                            <li key={code} className="flex items-center gap-1">
                              {i > 0 ? (
                                <ArrowRightIcon
                                  aria-hidden
                                  className="size-3 text-muted-foreground"
                                />
                              ) : null}
                              <span className="inline-flex items-center gap-0.5 rounded-full border bg-muted/40 py-0.5 pr-0.5 pl-2 font-mono text-xs">
                                {code}
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="size-5"
                                  disabled={i === 0}
                                  aria-label={fmt(labels.moveEarlier, {
                                    locale: code,
                                  })}
                                  onClick={() => {
                                    const next = chain.slice()
                                    next.splice(i, 1)
                                    next.splice(i - 1, 0, code)
                                    patchLocale(l.code, { fallback: next })
                                  }}
                                >
                                  <ArrowLeftIcon />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="size-5"
                                  disabled={i === chain.length - 1}
                                  aria-label={fmt(labels.moveLater, {
                                    locale: code,
                                  })}
                                  onClick={() => {
                                    const next = chain.slice()
                                    next.splice(i, 1)
                                    next.splice(i + 1, 0, code)
                                    patchLocale(l.code, { fallback: next })
                                  }}
                                >
                                  <ArrowRightIcon />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="size-5"
                                  aria-label={fmt(labels.removeFallback, {
                                    locale: code,
                                  })}
                                  onClick={() =>
                                    patchLocale(l.code, {
                                      fallback: chain.filter((c) => c !== code),
                                    })
                                  }
                                >
                                  <XIcon />
                                </Button>
                              </span>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {labels.noFallback}
                        </span>
                      )}
                      {candidates.length ? (
                        <NativeSelect
                          size="sm"
                          aria-label={`${labels.addFallback} (${l.code})`}
                          value=""
                          onChange={(e) =>
                            e.target.value &&
                            patchLocale(l.code, {
                              fallback: [...chain, e.target.value],
                            })
                          }
                        >
                          <NativeSelectOption value="">
                            {labels.addFallback}
                          </NativeSelectOption>
                          {candidates.map((c) => (
                            <NativeSelectOption key={c.code} value={c.code}>
                              {c.name} ({c.code})
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const code = newCode.trim()
              if (!code || locales.some((l) => l.code === code)) return
              setLocales([
                ...locales,
                {
                  code,
                  name: newName.trim() || code,
                  fallback: source ? [source.code] : [],
                },
              ])
              setNewCode("")
              setNewName("")
            }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-code`}>{labels.code}</Label>
              <Input
                id={`${id}-code`}
                value={newCode}
                placeholder="fr-CH"
                className="w-28 font-mono"
                onChange={(e) => setNewCode(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-name`}>{labels.name}</Label>
              <Input
                id={`${id}-name`}
                value={newName}
                className="w-48"
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <Button type="submit" variant="outline">
              <PlusIcon /> {labels.addLocale}
            </Button>
          </form>
        </UnderlineTabsContent>

        <UnderlineTabsContent value="matrix" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {targets.map((t) => {
              const done = documents.filter(
                (d) => d.states[t.code] === "done"
              ).length
              const pct = documents.length
                ? Math.round((done / documents.length) * 100)
                : 0
              return (
                <div
                  key={t.code}
                  className="flex min-w-40 flex-1 flex-col gap-1 rounded-lg border p-2"
                >
                  <span className="flex justify-between text-sm">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {fmt(labels.progress, { n: pct })}
                    </span>
                  </span>
                  <span
                    role="progressbar"
                    aria-label={`${t.name}: ${fmt(labels.progress, { n: pct })}`}
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                  >
                    <span
                      className="block h-full rounded-full bg-success"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                </div>
              )
            })}
            <label className="flex items-center gap-2 text-sm">
              {labels.filter}
              <NativeSelect
                size="sm"
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as TranslationState | "all")
                }
              >
                <NativeSelectOption value="all">
                  {labels.all}
                </NativeSelectOption>
                {(["missing", "outdated", "done"] as const).map((s) => (
                  <NativeSelectOption key={s} value={s}>
                    {labels.states[s]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium">
                    {labels.document}
                  </th>
                  {source ? (
                    <th
                      scope="col"
                      className="px-3 py-2 text-center font-medium"
                    >
                      {source.code}
                      <span className="block text-[10px] font-normal text-muted-foreground">
                        {labels.source1}
                      </span>
                    </th>
                  ) : null}
                  {targets.map((t) => (
                    <th
                      key={t.code}
                      scope="col"
                      className="px-3 py-2 text-center font-medium"
                    >
                      {t.code}
                      {t.fallback?.length ? (
                        <span className="block text-[10px] font-normal text-muted-foreground">
                          → {t.fallback.join(" → ")}
                        </span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {shown.map((d) => (
                  <tr key={d.id}>
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      <span className="block max-w-72 truncate font-medium">
                        {d.title}
                      </span>
                      {d.type ? (
                        <span className="text-xs text-muted-foreground">
                          {d.type}
                        </span>
                      ) : null}
                    </th>
                    {source ? (
                      <td className="px-3 py-2 text-center">
                        <CheckIcon
                          aria-label={labels.source1}
                          className="mx-auto size-4 text-muted-foreground"
                        />
                      </td>
                    ) : null}
                    {targets.map((t) => {
                      const state = d.states[t.code] ?? "missing"
                      const [Icon, style] = STATE_STYLE[state]
                      const resolved =
                        state === "missing"
                          ? resolveLocale(
                              locales,
                              t.code,
                              (c) =>
                                c === source?.code ||
                                (d.states[c] ?? "missing") !== "missing"
                            )
                          : undefined
                      return (
                        <td key={t.code} className="px-2 py-1.5 text-center">
                          <button
                            type="button"
                            aria-label={`${fmt(labels.open, { title: d.title, locale: t.code })}: ${labels.states[state]}`}
                            onClick={() => {
                              setDocId(d.id)
                              setTarget(t.code)
                              setTab("translate")
                            }}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium outline-none hover:ring-2 hover:ring-ring/40 focus-visible:ring-2 focus-visible:ring-ring",
                              style
                            )}
                          >
                            <Icon aria-hidden className="size-3" />
                            {labels.states[state]}
                          </button>
                          {resolved && resolved !== t.code ? (
                            <span className="block text-[10px] text-muted-foreground">
                              → {resolved}
                            </span>
                          ) : null}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </UnderlineTabsContent>

        <UnderlineTabsContent value="translate" className="flex flex-col gap-4">
          {doc && source ? (
            <>
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`${id}-doc`}>{labels.document}</Label>
                  <NativeSelect
                    id={`${id}-doc`}
                    value={doc.id}
                    onChange={(e) => setDocId(e.target.value)}
                  >
                    {documents.map((d) => (
                      <NativeSelectOption key={d.id} value={d.id}>
                        {d.title}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`${id}-target`}>
                    {fmt(labels.target, { locale: "" }).replace(" ()", "")}
                  </Label>
                  <NativeSelect
                    id={`${id}-target`}
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  >
                    {targets.map((t) => (
                      <NativeSelectOption key={t.code} value={t.code}>
                        {t.name}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <span className="flex-1" />
                {(() => {
                  const state = doc.states[target] ?? "missing"
                  const [Icon, style] = STATE_STYLE[state]
                  return (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                        style
                      )}
                    >
                      <Icon aria-hidden className="size-3" />
                      {labels.states[state]}
                    </span>
                  )
                })()}
                <Button
                  variant="outline"
                  onClick={() =>
                    setDocuments(
                      documents.map((d) =>
                        d.id === doc.id
                          ? {
                              ...d,
                              fields: d.fields.map((f) => ({
                                ...f,
                                values: {
                                  ...f.values,
                                  [target]:
                                    f.values[target] ||
                                    f.values[source.code] ||
                                    "",
                                },
                              })),
                            }
                          : d
                      )
                    )
                  }
                >
                  <CopyIcon /> {labels.copySource}
                </Button>
                <Button
                  onClick={() =>
                    setDocuments(
                      documents.map((d) =>
                        d.id === doc.id
                          ? { ...d, states: { ...d.states, [target]: "done" } }
                          : d
                      )
                    )
                  }
                >
                  <CheckIcon /> {labels.markDone}
                </Button>
              </div>
              <div className="grid gap-x-6 gap-y-4 @2xl:grid-cols-2">
                <h3 className="hidden text-sm font-semibold @2xl:block">
                  {fmt(labels.source, { locale: source.code })}
                </h3>
                <h3 className="hidden text-sm font-semibold @2xl:block">
                  {fmt(labels.target, { locale: target })}
                </h3>
                {doc.fields.map((f) => {
                  const src = f.values[source.code] ?? ""
                  const value = f.values[target] ?? ""
                  const fieldId = `${id}-${f.name}`
                  return (
                    <React.Fragment key={f.name}>
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-muted-foreground">
                          {f.label} · {source.code}
                        </span>
                        <p className="min-h-9 rounded-md border bg-muted/40 px-3 py-2 text-sm whitespace-pre-wrap">
                          {src}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={fieldId} className="text-xs">
                          {f.label} · {target}
                        </Label>
                        {f.multiline ? (
                          <Textarea
                            id={fieldId}
                            rows={4}
                            value={value}
                            placeholder={src}
                            onChange={(e) => edit(f.name, e.target.value)}
                          />
                        ) : (
                          <Input
                            id={fieldId}
                            value={value}
                            placeholder={src}
                            onChange={(e) => edit(f.name, e.target.value)}
                          />
                        )}
                      </div>
                    </React.Fragment>
                  )
                })}
              </div>
            </>
          ) : null}
        </UnderlineTabsContent>
      </UnderlineTabs>
    </div>
  )

  function edit(field: string, value: string) {
    if (!doc) return
    setDocuments(
      documents.map((d) =>
        d.id === doc.id
          ? {
              ...d,
              states: {
                ...d.states,
                [target]: d.states[target] === "done" ? "done" : "outdated",
              },
              fields: d.fields.map((f) =>
                f.name === field
                  ? { ...f, values: { ...f.values, [target]: value } }
                  : f
              ),
            }
          : d
      )
    )
  }
}
