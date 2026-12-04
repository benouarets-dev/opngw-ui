import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { exampleFile, loadExample } from "@/lib/examples"
import { readSource } from "@/lib/registry"
import { cn } from "@/lib/utils"

import { CodeBlock } from "./code-block"

/**
 * A live example in a bordered frame, with its source in a second tab. `name` is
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
  const code = await readSource(path).catch(() => undefined)
  return (
    <Tabs defaultValue="preview" className={cn("gap-3", className)}>
      <TabsList variant="line" aria-label={title ? `${title}: view` : "View"}>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">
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
      </TabsContent>
      <TabsContent value="code">
        {code ? <CodeBlock code={code} title={codeTitle ?? path} /> : null}
      </TabsContent>
    </Tabs>
  )
}
