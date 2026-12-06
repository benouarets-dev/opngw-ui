"use client"

import { Suspense, use } from "react"

import { highlightCode } from "@/components/opngw/docs-highlight"
import { cn } from "@/lib/utils"

import { CopyButton } from "./copy-button"
import { useMounted } from "./use-mounted"

interface Source {
  code: string
  html: string
  failed?: boolean
}

// One request and one highlight per file and page view, shared by every block showing it.
const cache = new Map<string, Promise<Source>>()

function loadSource(path: string, lang: string): Promise<Source> {
  const key = `${lang}:${path}`
  let source = cache.get(key)
  if (!source) {
    source = fetch(sourceUrl(path))
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status}`)
        return response.text()
      })
      .then(async (code) => ({
        code,
        html: await highlightCode(code.replace(/\n$/, ""), { lang }),
      }))
      // Kept (a rejected or new promise would suspend again on every render); the message
      // links to the file instead.
      .catch(() => ({ code: "", html: "", failed: true }))
    cache.set(key, source)
  }
  return source
}

/** Where app/src serves a repository file as plain text. */
export function sourceUrl(path: string) {
  return `/src/${path}.txt`
}

function languageOf(path: string) {
  return path.endsWith(".ts") ? "ts" : path.endsWith(".css") ? "css" : "tsx"
}

/**
 * A repository file as a highlighted code block with a copy button. The source is fetched from
 * /src and highlighted in the browser once the block is shown (e.g. when its code tab opens),
 * so pages do not carry the highlighted source in their HTML and payloads.
 */
export function SourceBlock({
  path,
  title,
  lang = languageOf(path),
  className,
}: {
  path: string
  /** File name above the code; defaults to the path. */
  title?: string
  lang?: string
  className?: string
}) {
  // Nothing is fetched while the page is prerendered or hydrated.
  const mounted = useMounted()
  return (
    <figure
      data-slot="code-block"
      className={cn(
        "relative overflow-hidden rounded-xl border bg-muted/40 text-sm dark:bg-muted/20",
        className
      )}
    >
      <figcaption className="flex h-10 items-center border-b px-4 font-mono text-xs text-muted-foreground">
        {title ?? path}
      </figcaption>
      {mounted ? (
        <Suspense fallback={<Loading />}>
          <Highlighted path={path} lang={lang} />
        </Suspense>
      ) : (
        <Loading />
      )}
    </figure>
  )
}

function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex h-24 items-center px-4 font-mono text-xs text-muted-foreground"
    >
      Loading code…
    </div>
  )
}

function Highlighted({ path, lang }: { path: string; lang: string }) {
  const source = use(loadSource(path, lang))
  if (source.failed)
    return (
      <p className="px-4 py-3.5 text-sm text-muted-foreground">
        The code could not be loaded.{" "}
        <a
          href={sourceUrl(path)}
          className="font-medium underline underline-offset-4"
        >
          Open {path}
        </a>
      </p>
    )
  return (
    <>
      <CopyButton
        value={source.code}
        className="absolute top-1.5 right-2 z-10"
      />
      <div
        className="code max-h-[32rem] overflow-auto"
        // Shiki output of our own files: the code is escaped, so the HTML is only spans.
        dangerouslySetInnerHTML={{ __html: source.html }}
      />
    </>
  )
}
