import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { exampleFile, loadExample } from "@/lib/examples"
import { sourceFiles } from "@/lib/sources"
import { cn } from "@/lib/utils"

import { SourceBlock } from "./source-block"

/**
 * A live example in a bordered frame, with its source in a second tab (loaded when it opens). `name` is
 * `<item>/<example>` (examples/<item>/<example>.tsx); `file` shows another file in the code tab,
 * e.g. the registry source of the item.
 */
export async function ComponentPreview({
  name,
  file,
  codeTitle,
  title,
  align = "center",
  iframe = false,
  className,
}: {
  name: string
  file?: string
  /** File name above the code; defaults to the path. */
  codeTitle?: string
  title?: string
  align?: "center" | "start"
  /** Render in an iframe of /view/<name>, so a full page (a block) gets its own viewport. */
  iframe?: boolean
  className?: string
}) {
  const Example = await loadExample(name)
  const path = file ?? exampleFile(name)
  const hasCode = (await sourceFiles()).includes(path)
  return (
    <UnderlineTabs defaultValue="preview" className={cn("gap-3", className)}>
      <UnderlineTabsList aria-label={title ? `${title}: view` : "View"}>
        <UnderlineTabsTrigger value="preview">Preview</UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="code">Code</UnderlineTabsTrigger>
      </UnderlineTabsList>
      <UnderlineTabsContent value="preview">
        {iframe ? (
          <div className="overflow-hidden rounded-xl border bg-background">
            <iframe
              src={`/view/${name}`}
              title={title ? `${title} preview` : `${name} preview`}
              loading="lazy"
              className="h-[42rem] w-full"
            />
          </div>
        ) : (
          <div
            className={cn(
              "preview flex min-h-72 w-full min-w-0 justify-center overflow-x-auto rounded-xl border bg-background p-6 sm:p-10 [&>*]:min-w-0",
              align === "center" ? "items-center" : "items-start"
            )}
          >
            {Example ? (
              <Example />
            ) : (
              <p className="text-sm text-muted-foreground">
                Example <code className="font-mono">{name}</code> not found.
              </p>
            )}
          </div>
        )}
      </UnderlineTabsContent>
      <UnderlineTabsContent value="code">
        {hasCode ? <SourceBlock path={path} title={codeTitle} /> : null}
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}
