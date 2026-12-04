import { highlight } from "@/lib/highlight"
import { cn } from "@/lib/utils"

import { CopyButton } from "./copy-button"

/** Highlighted code (rendered at build time) with a copy button and an optional file name. */
export async function CodeBlock({
  code,
  lang = "tsx",
  title,
  className,
}: {
  code: string
  lang?: string
  title?: string
  className?: string
}) {
  const html = await highlight(code, lang)
  return (
    <figure
      data-slot="code-block"
      className={cn(
        "relative overflow-hidden rounded-xl border bg-muted/40 text-sm dark:bg-muted/20",
        className
      )}
    >
      {title && (
        <figcaption className="flex h-10 items-center border-b px-4 font-mono text-xs text-muted-foreground">
          {title}
        </figcaption>
      )}
      <CopyButton
        value={code}
        className={cn("absolute right-2 z-10", title ? "top-1.5" : "top-2")}
      />
      <div
        className="code max-h-[32rem] overflow-auto"
        // Shiki output of our own files, rendered at build time.
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  )
}
